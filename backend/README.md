# SSFA backend + admin dashboard

Folder layout: `SSFA/frontend` (your site) and `SSFA/backend` (this folder).

## Run
```
cd SSFA/backend
npm install
npm start
```
- Website: http://localhost:3000
- Dashboard: http://localhost:3000/admin/login.html
- First login: `admin` / `ChangeMe123!` (you are sent to Account to change it)
- Set your own with env vars: `ADMIN_USER`, `ADMIN_PASSWORD`, `JWT_SECRET`, `PORT`

## Frontend connection
The backend serves the frontend at `http://localhost:3000`; use **View website** in the dashboard or open that address. The pages load dashboard site details, programs, festivals/events, and gallery items from the API. After saving a dashboard change, refresh the website page to see it. Existing page content stays visible when a collection is empty or the backend cannot be reached.

The contact form posts to `/api/contact`; submissions appear in the dashboard under Messages and include the player's age.

If you serve `frontend/` through a separate development server such as VS Code Live Server, add `data-api-base="http://localhost:3000"` to each `<script src="js/cms.js">` tag and set the same base on the contact form in `frontend/contact.html`.

Blog stories and other page copy that do not have matching fields in the dashboard remain static.

## Data & backups
Everything is in `backend/data/db.json` and `backend/uploads/`. Copy those two to back up.

## Deploying
Needs a Node host (Render, Railway, a VPS). Set `JWT_SECRET` and `ADMIN_PASSWORD`, serve over HTTPS, and keep `data/` and `uploads/` on persistent storage.
