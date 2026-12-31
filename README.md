# api

The backend for lichenic, a social media app.

## Setup

pnpm and nodejs are required.

1. Install dependencies:

```bash
pnpm i
```

2. To require a [Cap](https://trycap.dev) captcha on login and signup, set `CAP_ENDPOINT` to
your Cap server URL followed by the site key, and `CAP_SECRET` to the site key's secret. Leave
both empty to turn the captcha off.

3. Start the dev server:

```bash
pnpm dev
```

4. Check the health endpoint:

```bash
curl localhost:3011/health
```

It should return:

```json
{ "ok": true }
```
