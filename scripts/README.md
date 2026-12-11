# Scripts

## test-revalidate.ts

Sends a signed test payload to `/api/revalidate`, the endpoint the Sanity webhook calls, and prints the response.

```bash
npm run test:revalidate                                   # http://localhost:3000
npm run test:revalidate -- https://nackamoderaterna.se    # any deployment
```

It reads `SANITY_REVALIDATE_SECRET` from `.env.local`, which must match the secret of the deployment you test.

One-off content migrations used to live here. They have all run against production and were removed; git history has them if one is ever needed again.
