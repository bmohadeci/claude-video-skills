# Connect a page's Instagram account (once per page, about 15 minutes)

Walk the person through these steps one at a time, waiting for each. They do every login and click; you never handle their password or token. Meta renames buttons often: if a screen differs, ask for a screenshot.

1. **Professional account.** In Instagram: Settings, Account type and tools, switch to a professional account, Creator.
2. **Business portfolio.** At business.facebook.com, create a business portfolio (one per person is enough; name it after them or the page), then add the Instagram account under Accounts, Instagram accounts.
3. **App.** At developers.facebook.com: My Apps, Create app, use case **Manage messaging & content on Instagram**, connect it to the business portfolio. Leave it unpublished; it only needs to work for their own account.
4. **Configuration.** Use cases, Instagram API, Customize, **API setup with Unified login**. If step 1 there shows no configuration, create one: login variation General, system-user access token, never expires, business asset Instagram account.
5. **Tester.** App roles, Roles, Add People, **Instagram Tester**, their Instagram username, Add. Then they accept the invite in Instagram: Settings, Website permissions, Apps and websites, Tester invites (on the web: instagram.com, Settings, Apps and websites).
6. **Token.** Back in API setup with Unified login, step 2: Add account, log in to Instagram, check the permissions screen (Business: their portfolio; Instagram account: theirs), Save. Then **Generate token** on their account's row.
7. **Save it.** Create `%USERPROFILE%\.config\video-skills\instagram-<page id>.env` if it doesn't exist (one file per page), add the two empty lines below, and open it for them in Notepad (`notepad "<file>"`; on a Mac `open -e`). They paste the token and the account ID (the number under their username in step 2) and save. Never ask them to paste the token in chat.

```
INSTAGRAM_ACCESS_TOKEN=
INSTAGRAM_USER_ID=
```

8. **Test.** Run `ig.py --profile <page id> check` and show them the account name and today's posting limit.
