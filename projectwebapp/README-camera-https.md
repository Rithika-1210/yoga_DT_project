## Mobile camera over LAN (HTTPS required)

Most mobile browsers block `getUserMedia` (camera) on insecure origins. It will only work on:

- https:// (secure) OR
- http://localhost (loopback)

### Fast options

1) vite-plugin-basic-ssl (self-signed cert)

Install and enable:

```ts
// vite.config.ts
import mkcert from 'vite-plugin-mkcert'
export default defineConfig({
  server: { https: true, host: true },
  plugins: [react(), mkcert()]
})
```

Then open the HTTPS URL on your phone (accept the cert warning the first time).

2) Use ngrok (public HTTPS tunnel)

```
ngrok http 5173
```

Open the https URL ngrok prints on your mobile.

3) USB remote debugging (Android Chrome)

Open http://localhost:5173 in desktop Chrome, then use `chrome://inspect` to open the same page on your phone via USB; it will be treated as secure.
