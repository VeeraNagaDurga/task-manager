# Task Manager

Simple full-stack Task Management application using Node.js, Express, MongoDB (Atlas), and vanilla HTML/CSS/JS.

Features
- User registration and login (JWT, bcrypt)
- CRUD tasks (create, read, update, delete)
- Mark tasks completed
- Responsive, mobile-friendly frontend (no frameworks)

Getting started
1. Copy `.env.example` to `.env` and fill values (MongoDB Atlas URI, JWT secret, and CORS origins).
2. Install dependencies:

```bash
npm install
```

3. Generate frontend config for local development:

```bash
npm run build-config
```

4. Run in development:

```bash
npm run dev
```

Open http://localhost:5000 in your browser.

Deployment notes
- Backend: Render.com — create a new Web Service, connect repo, set `start`/`dev` as above, and add environment variables `MONGODB_URI`, `JWT_SECRET`, and `CORS_ORIGINS` in Render settings.
- Frontend: Netlify — deploy the `public` folder and set the environment variable `API_BASE` to your Render backend URL (for example `https://your-backend.onrender.com/api`). Netlify will run `npm run build-config` to generate `public/config.js` at deploy time.

MongoDB Atlas setup
1. Create an account at https://www.mongodb.com/cloud/atlas and create a new free project.
2. Build a new cluster (free tier is fine). When cluster creation finishes, create a database user (username/password) and whitelist your IP (or allow access from anywhere `0.0.0.0/0` for quick testing).
3. Click "Connect" → "Connect your application" and copy the connection string. It looks like:

```
mongodb+srv://<username>:<password>@cluster0.abcd1.mongodb.net/myFirstDatabase?retryWrites=true&w=majority
```

4. Update `.env` with:

```
MONGODB_URI=mongodb+srv://<username>:<password>@.../your_db_name
JWT_SECRET=some_long_random_string
PORT=5000
NODE_ENV=development
CORS_ORIGINS=http://localhost:3000,http://localhost:5000
```

5. Restart the server: `npm run build-config && npm run dev`.

Production deployment
- Set `NODE_ENV=production` and ensure `MONGODB_URI`, `JWT_SECRET`, and `CORS_ORIGINS` are configured. The dev in-memory mock will not run in production.
- Frontend deployment uses `API_BASE` environment variable in Netlify to point to your Render backend API URL.
- Backend deployment uses `CORS_ORIGINS` to whitelist allowed frontend origins.

Deployment guide

1. GitHub upload steps
   - Create a GitHub repository and push your project files to it.
   - Include `README.md`, `package.json`, `.env.example`, `server.js`, `public/`, `routes/`, `models/`, `middleware/`, and the new `scripts/` folder.
   - Keep actual secrets out of GitHub; use `.env.example` only.

2. Render backend deployment steps
   - Sign in to Render and create a new Web Service.
   - Connect your GitHub repo and select the repo branch.
   - Set the service type to `Node` and the root directory to the repo root.
   - Build command: `npm install`
   - Start command: `npm run start`
   - Add environment variables in Render:
     - `MONGODB_URI` = your Atlas connection string
     - `JWT_SECRET` = a strong secret string
     - `CORS_ORIGINS` = `https://your-frontend.netlify.app`
   - Deploy and verify the backend URL, e.g. `https://your-backend.onrender.com`.

3. Netlify frontend deployment steps
   - Sign in to Netlify and create a new site from Git.
   - Select the same GitHub repo and branch.
   - Set the publish directory to `public`.
   - Set the build command to `npm run build-config`.
   - Add environment variable:
     - `API_BASE` = `https://your-backend.onrender.com/api`
   - Deploy the site and verify the published URL.

4. Environment variable setup
   - Local `.env` file:
     - `MONGODB_URI`
     - `JWT_SECRET`
     - `PORT=5000`
     - `NODE_ENV=development`
     - `CORS_ORIGINS=http://localhost:3000,http://localhost:5000`
   - Render env vars:
     - `MONGODB_URI`
     - `JWT_SECRET`
     - `CORS_ORIGINS=https://your-frontend.netlify.app`
   - Netlify env var:
     - `API_BASE=https://your-backend.onrender.com/api`

5. Connect frontend with backend URL
   - Netlify builds `public/config.js` from `API_BASE`.
   - The frontend reads `window.APP_CONFIG.API_BASE` and uses it for all API fetches.
   - This keeps localhost support intact because `API_BASE` defaults to `/api` in development.

6. Common deployment errors and fixes
   - `CORS` errors: add the frontend origin to `CORS_ORIGINS` on Render.
   - `JWT_SECRET missing`: make sure the backend env var is set on Render.
   - `MongoDB connection failed`: verify Atlas user/whitelist and correct `MONGODB_URI`.
   - `404 on app.js`: confirm Netlify publish directory is `public` and `config.js` exists.

7. Final production testing steps
   - Visit your Netlify frontend URL.
   - Register a new user and log in.
   - Create, update, delete, and complete tasks.
   - Confirm requests are forwarded to your Render backend by checking the browser network tab.
   - If the app works on the deployed frontend, deployment is successful.

Files
- `server.js` — Express server and static file serving
- `models/` — `User.js`, `Task.js`
- `routes/` — `auth.js`, `tasks.js`
- `middleware/` — `auth.js`, `errorHandler.js`
- `public/` — frontend HTML/CSS/JS

Notes
- For production, use a strong `JWT_SECRET` and enable HTTPS. Keep `.env` out of source control.
