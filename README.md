# Pixel Farm

A local 3D classroom garden. Each student has a farm, a points balance, crops and a harvest inventory.

## Run locally

Install Node.js and npm (tested with Node.js 26). In the project folder run:

```sh
npm ci
node server.js
```

Open http://127.0.0.1:5188/ in a WebGL-capable browser. On Windows, after installing dependencies, you can also double-click MoVuon.cmd.

## Classroom use

Choose New class, add a student and use Add points. Press Enter to confirm. Select a plot to plant, water or fertilize. Harvest at level 15 and open Rewards to exchange produce for seeds or prizes.

Edit CARE at the top of farm.js to set the cost and growth XP for watering and fertilizing. The 3D scene is in field.js, audio in sound.js and the interface in index.html and gifts.css.

## Data and teacher accounts

Production at https://pixel-farm-pi.vercel.app uses Farm point through a hostname-scoped public key. Without cloud configuration other hosts use the original pixelGarden3 browser storage. Export a backup from Farm settings on the original domain and profile before migration. Keep backups private.

### Enable cloud mode

1. Create a dedicated Supabase project. Run supabase/migrations/202612240001_farms.sql once in the Supabase SQL editor. The table is private per authenticated user. Do not grant anonymous access.
2. Enable email/password authentication and configure the production Vercel URL as the Supabase Auth Site URL. For an invite-only rollout, create teacher accounts in Supabase and disable public signups.
3. Set SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY (sb_publishable_...) in Vercel Production and redeploy. Only use a public publishable key. Never put a secret or service role key in this project.
4. Open the original production URL on the device that has the existing classes. Sign in as the teacher and choose Import existing browser farm. Wait for Synced before using another device. The original pixelGarden3 key stays intact. Sign in to the same account on other devices.
5. If the original data is on localhost or a different domain, export JSON there. On the new site use Farm settings > Import JSON as new classes. Check for duplicates before importing.

Cloud mode stores one revision-checked snapshot per account. Changes are saved after edits and polled every 8 seconds while visible. Resolve conflicts by downloading the pending version before opening the cloud version. Import only missing classes. Do not clear browser storage with pending edits. Use trusted browser profiles because legacy backups and unsynced edits stay locally. Each account has its own farm, with no shared student roles.

Run node build.js to generate dist. Local development via node server.js uses local mode. Run node testcloud.cjs after building to exercise a simulated Supabase API with Edge. The test does not check live database policies.
