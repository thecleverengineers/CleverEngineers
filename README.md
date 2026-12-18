# CleverEngineers Portfolio

A full-stack portfolio for Mostafa Mehbubur Rahman. The Express API and MongoDB database manage published projects, site content, accounts and saved projects.

## Features

- Public portfolio with project filters and detail dialogs
- User registration, sign-in, saved projects, profile and password changes
- Admin dashboard for projects, artwork, site copy and technical expertise
- Owner-only role management
- Secure cookie sessions, salted scrypt passwords, request throttling and origin checks
- Render hosting for the API and complete site
- Vercel hosting for the frontend with a same-origin API gateway

## Local development

Use Node.js 22 or newer and a MongoDB instance.

```sh
npm ci
cp .env.example .env
# Set MONGODB_URI and a unique ADMIN_BOOTSTRAP_PASSWORD in .env.
npm run dev
```

Open http://localhost:3000. The initial owner account is created from ADMIN_EMAIL and ADMIN_BOOTSTRAP_PASSWORD on the first database startup. The owner must change the password at first sign-in. Existing passwords are never overwritten by a restart.

```sh
npm test
npm run build
npm start
```

## Render

Create a Node web service from this repository with build command `npm ci && npm run build` and start command `npm start`. The included render.yaml describes a free web service.

Set these environment variables in the service settings.

| Variable | Value |
| --- | --- |
| NODE_ENV | production |
| MONGODB_URI | Atlas connection string for a dedicated, least-privilege database user |
| MONGODB_DB | cleverengineers_portfolio |
| ADMIN_EMAIL | Owner's sign-in email |
| ADMIN_BOOTSTRAP_PASSWORD | Unique initial password of at least 12 characters |
| FRONTEND_ORIGINS | Comma-separated HTTPS origins of the Vercel frontend and any custom domain |

Render supplies PORT and RENDER_EXTERNAL_URL. The API health endpoint is /api/health. After the owner changes their password, remove ADMIN_BOOTSTRAP_PASSWORD from the service environment.

## Vercel

Import this repository as a Vercel project. The included vercel.json builds the static frontend in dist. Set API_ORIGIN to the HTTPS Render service origin, for example `https://your-service.onrender.com`, and deploy. The serverless gateway forwards only API requests to that fixed origin. Add the stable Vercel production origin to FRONTEND_ORIGINS on Render and redeploy the API.

## Data and security

The first startup seeds the original project cards and site content once. Subsequent changes are stored in MongoDB. The admin dashboard supports PNG, JPEG and WebP artwork up to 2 MB. Registration creates ordinary users. Only the owner can change other users' roles.

The app has no email delivery provider. Users can change their password while signed in. Account recovery and email verification require an additional email service. Keep connection strings and bootstrap passwords out of source control.

Project illustrations are included in assets. The original content is in src/data.js and src/site-defaults.js for initial seeding only.
