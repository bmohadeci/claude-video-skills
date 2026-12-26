// Dev server for frame capture: live reload OFF. A reload in the middle of a capture restarts the scene's clock and puts a
// visible jump in the shot, so never capture from the normal `npm run dev` server while scene files are being edited.
import { defineConfig } from 'vite';
export default defineConfig({ server: { hmr: false, watch: null, host: '127.0.0.1' }, logLevel: 'warn' });
