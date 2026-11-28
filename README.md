# CyberDesk – Cyber Cafe Management System (with backend)

Node.js + Express backend for your CyberDesk website. Customers, service requests,
services and payments are now stored in a database file on the server instead of
the browser, so the data survives clearing the browser and is shared by every
window/PC that opens the site.

## Run it

1. Install Node.js 18 or newer from https://nodejs.org (check with `node -v`).
2. Open this folder in VS Code, then open the terminal (**Terminal → New Terminal**).
3. Run:

   ```bash
   npm start
   ```

   (`node_modules` is already included. If you ever need to reinstall, run `npm install` first.)

4. Open **http://localhost:3000** in your browser.

> Open the site through `http://localhost:3000`, not by double-clicking `index.html`
> and not with VS Code "Live Server" – otherwise the backend is not connected.

Stop the server with `Ctrl + C`.

## Folder structure

```
server.js              starts the server
public/                your website – index.html, style.css, script.js (not modified)
src/store.js           database (data/db.json), saving, ids
src/api.js             REST API routes
src/validate.js        input validation
src/page.js            adds the backend connection to the page when it is served
src/bridge.client.js   the small script that connects script.js to the API
data/db.json           your data (created on first run)
test/smoke.test.js     automatic API tests – run with: npm test
```

## How it works with an unchanged frontend

Your `script.js` saves everything with `localStorage`. Instead of editing it, the server
adds a tiny bridge script to `index.html` **in memory while serving it** (the files in
`public/` stay exactly as you wrote them). The bridge answers `localStorage` reads from the
database and sends every change to the server (`PUT /api/state`). The server validates it
and writes `data/db.json`.

If the same site is open in two windows, the second window to save is told the data
changed and reloads, so one window can never silently overwrite the other.

## Settings (optional)

| Setting | Default | Example |
|---|---|---|
| `PORT` | `3000` | Windows PowerShell: `$env:PORT=4000; npm start` · Mac/Linux: `PORT=4000 npm start` |
| `HOST` | `127.0.0.1` (this PC only) | `HOST=0.0.0.0` lets other PCs on your network open `http://<this-pc-ip>:3000` |
| `DB_FILE` | `data/db.json` | any path |

There is no login – only use `HOST=0.0.0.0` on a network you trust.

**Backup:** copy `data/db.json`. **Reset everything:** stop the server and delete `data/db.json`.

## REST API

All responses are JSON. Errors look like `{ "error": "message" }`.

| Method | URL | What it does |
|---|---|---|
| GET | `/api/dashboard` | totals, pending count, revenue (paid only), 5 latest requests |
| GET | `/api/customers?search=` | list / search customers |
| POST | `/api/customers` | `{ name, phone, email? }` |
| DELETE | `/api/customers/:id` | delete a customer |
| GET | `/api/services` | list services |
| POST | `/api/services` | `{ name, price, icon? }` |
| GET | `/api/requests` | list service requests |
| POST | `/api/requests` | `{ customerId, serviceId, amount?, status? }` |
| PATCH | `/api/requests/:id` | `{ status }` – `Pending`, `In Progress` or `Completed` |
| GET | `/api/payments` | list payments |
| POST | `/api/payments/:id/pay` | mark a request as Paid |
| GET / PUT | `/api/state` | whole data set (used by the website) |
| GET | `/api/health` | server check |

Example:

```bash
curl -X POST http://localhost:3000/api/customers \
  -H "Content-Type: application/json" \
  -d '{"name":"Asha Verma","phone":"9876543210"}'
```
