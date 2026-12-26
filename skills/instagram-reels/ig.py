#!/usr/bin/env python3
"""Instagram Reels for one of the person's pages: check, upload, publish, insights, comments.

usage: python ig.py --profile <page id> <command> ...
Reads INSTAGRAM_ACCESS_TOKEN and INSTAGRAM_USER_ID from the environment or ~/.config/video-skills/instagram-<page id>.env
(one file per page, so each page posts to its own account). The token is never printed.
"""
import argparse, json, os, sys, time, urllib.parse, urllib.request, urllib.error
from datetime import datetime, timedelta, timezone

API = 'https://graph.facebook.com/v27.0'
PROFILE = os.environ.get('IG_PROFILE')
if '--profile' in sys.argv:
    _i = sys.argv.index('--profile'); PROFILE = sys.argv[_i + 1]; del sys.argv[_i:_i + 2]
CREDS = os.path.expanduser(f'~/.config/video-skills/instagram-{PROFILE}.env' if PROFILE else '~/.config/video-skills/instagram.env')


def creds():
    env = {}
    if os.path.exists(CREDS):
        for line in open(CREDS, encoding='utf-8-sig'):
            if '=' in line and not line.lstrip().startswith('#'):
                k, v = line.strip().split('=', 1)
                env[k] = v.strip().strip('"\'')
    tok = os.environ.get('INSTAGRAM_ACCESS_TOKEN') or env.get('INSTAGRAM_ACCESS_TOKEN')
    uid = os.environ.get('INSTAGRAM_USER_ID') or env.get('INSTAGRAM_USER_ID')
    if not tok or not uid:
        sys.exit('Missing INSTAGRAM_ACCESS_TOKEN or INSTAGRAM_USER_ID in ' + CREDS)
    return tok, uid


TOKEN, UID = creds()


def call(path, method='GET', **params):
    params['access_token'] = TOKEN
    url = path if path.startswith('http') else f'{API}/{path}'
    data = None
    if method == 'GET':
        url += '?' + urllib.parse.urlencode(params)
    else:
        data = urllib.parse.urlencode(params).encode()
    try:
        with urllib.request.urlopen(urllib.request.Request(url, data=data, method=method), timeout=120) as r:
            return json.load(r)
    except urllib.error.HTTPError as e:
        body = e.read().decode(errors='ignore').replace(TOKEN, '[token]')
        sys.exit(f'API error {e.code}: {body[:500]}')


def check(a):
    acc = call(UID, fields='username,name,followers_count,media_count')
    q = call(f'{UID}/content_publishing_limit', fields='quota_usage,config')['data'][0]
    print(json.dumps({'account': acc, 'posts_today': q['quota_usage'], 'daily_limit': q['config']['quota_total']}, indent=2))


def upload(a):
    size = os.path.getsize(a.video)
    caption = open(a.caption_file, encoding='utf-8').read().strip() if a.caption_file else (a.caption or '')
    p = dict(media_type='REELS', upload_type='resumable', caption=caption, share_to_feed='true')
    if a.thumb_offset is not None:
        p['thumb_offset'] = str(a.thumb_offset)
    c = call(f'{UID}/media', 'POST', **p)
    cid, uri = c['id'], c['uri']
    req = urllib.request.Request(uri, data=open(a.video, 'rb').read(), method='POST',
                                 headers={'Authorization': 'OAuth ' + TOKEN, 'offset': '0', 'file_size': str(size)})
    try:
        with urllib.request.urlopen(req, timeout=600) as r:
            r.read()
    except urllib.error.HTTPError as e:
        sys.exit(f'Upload failed {e.code}: {e.read().decode(errors="ignore")[:300]}')
    for _ in range(60):
        s = call(cid, fields='status_code,status')
        if s.get('status_code') in ('FINISHED', 'ERROR', 'EXPIRED'):
            break
        time.sleep(5)
    print(json.dumps({'container': cid, 'status': s.get('status_code'), 'detail': s.get('status'),
                      'note': 'Not public yet. Publish with: ig.py publish ' + cid + ' (container expires in 24 h)'}, indent=2))


def publish(a):
    s = call(a.container, fields='status_code')
    if s.get('status_code') != 'FINISHED':
        sys.exit(f'Container not ready: {s}')
    r = call(f'{UID}/media_publish', 'POST', creation_id=a.container)
    m = call(r['id'], fields='permalink,timestamp')
    print(json.dumps({'media_id': r['id'], **m}, indent=2))


REEL_METRICS = 'views,reach,likes,comments,shares,saved,total_interactions,ig_reels_avg_watch_time'


def insights(a):
    since = datetime.now(timezone.utc) - timedelta(days=a.days)
    media = call(f'{UID}/media', fields='id,caption,media_product_type,timestamp,permalink', limit=50)['data']
    rows = []
    for m in media:
        ts = datetime.strptime(m['timestamp'], '%Y-%m-%dT%H:%M:%S%z')
        if ts < since:
            continue
        metrics = REEL_METRICS if m.get('media_product_type') == 'REELS' else 'views,reach,likes,comments,shares,saved'
        d = call(f"{m['id']}/insights", metric=metrics)
        v = {x['name']: x['values'][0]['value'] for x in d.get('data', [])}
        if 'ig_reels_avg_watch_time' in v:
            v['avg_watch_s'] = round(v.pop('ig_reels_avg_watch_time') / 1000, 1)
        rows.append({'date': m['timestamp'][:10], 'caption': (m.get('caption') or '').split('\n')[0][:60],
                     'permalink': m['permalink'], **v})
    total = {k: sum(r.get(k, 0) for r in rows) for k in ('views', 'reach', 'likes', 'comments', 'shares', 'saved')}
    print(json.dumps({'days': a.days, 'reels': len(rows), 'total': total, 'per_reel': rows}, indent=2))


def comments(a):
    ids = [a.media] if a.media else [m['id'] for m in call(f'{UID}/media', fields='id', limit=a.last)['data']]
    out = []
    for mid in ids:
        for c in call(f'{mid}/comments', fields='id,text,username,timestamp,replies{text,username}').get('data', []):
            out.append({'media': mid, **c})
    print(json.dumps(out, indent=2))


def reply(a):
    print(json.dumps(call(f'{a.comment}/replies', 'POST', message=a.text), indent=2))


ap = argparse.ArgumentParser()
sp = ap.add_subparsers(dest='cmd', required=True)
sp.add_parser('check').set_defaults(f=check)
u = sp.add_parser('upload'); u.add_argument('video'); u.add_argument('--caption'); u.add_argument('--caption-file')
u.add_argument('--thumb-offset', type=int, help='cover frame, ms from start'); u.set_defaults(f=upload)
p = sp.add_parser('publish'); p.add_argument('container'); p.set_defaults(f=publish)
i = sp.add_parser('insights'); i.add_argument('--days', type=int, default=7); i.set_defaults(f=insights)
c = sp.add_parser('comments'); c.add_argument('--media'); c.add_argument('--last', type=int, default=5); c.set_defaults(f=comments)
r = sp.add_parser('reply'); r.add_argument('comment'); r.add_argument('text'); r.set_defaults(f=reply)
a = ap.parse_args()
a.f(a)
