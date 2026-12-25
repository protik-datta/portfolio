# Portfolio

## Local development

Use Node.js 22.18 or later and a running MongoDB instance.

1. Copy `server/.env.example` to `server/.env`. Set the MongoDB URI and initial admin email and password. Set `CLOUDINARY_URL` to enable uploads.
2. In `server`, run `npm install`, `npm run seed`, then `npm run dev`. The seed preserves existing content and credentials.
3. Copy `client/.env.example` to `client/.env.local`. In `client`, run `npm install` and `npm run dev`.
4. Copy `admin/.env.example` to `admin/.env.local`. In the root `admin/` directory, run `npm install` and `npm run dev`. The standalone admin runs on port 3001 with its own Next.js and TanStack Query dependencies.
5. Open `http://localhost:3000/admin` through the public frontend and sign in with the seeded credentials. The overview shows the published revision, visible sections, and unread messages. Select **Publish changes** in an editor to make edits live. The contact inbox lets you mark submissions read or unread.

The public site redirects `/admin` to `http://localhost:3001/admin` by default. Set the server's `ADMIN_ORIGIN` to the standalone admin origin.

The sections editor controls visibility and order and supports custom sections. Use the navigation editor to add links to custom section IDs. Theme fields for the light and dark palettes take HSL channels such as `224 23% 13%`. Theme colors used by browser metadata take hex values.

## Deployment

Deploy `client` and `admin` as separate Vercel projects with `npm run build`. Enable source files outside the root for Admin so its install command can install both apps' dependencies. Set `PORTFOLIO_API_URL` to the Render HTTPS origin in both frontends. Set `PORTFOLIO_ADMIN_URL` in `client` to the standalone admin HTTPS origin for the `/admin` redirect.

Run one Render Node web service from the repository root with `npm ci --prefix server` and `npm start --prefix server`. Set `NODE_ENV=production`, `HOST=0.0.0.0`, `SITE_ORIGIN` and `ADMIN_ORIGIN` to the two HTTPS origins, and use the Render-provided `PORT`. Set `TRUST_PROXY_HOPS=1` for Render's managed ingress and verify rate limits across separate client networks. Set `NEXT_PUBLIC_SITE_URL` in `client` and `NEXT_PUBLIC_PORTFOLIO_URL` in `admin` to the public site origin.

Use `GET /health` to check the API. The public site uses its original content if the API is unavailable. Contact messages require the API and MongoDB. Cloudinary stores uploaded images and the dashboard returns a URL ready to publish.
