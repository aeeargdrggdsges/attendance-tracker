# Attendance Tracker v2.0
Mobile-friendly attendance app with Supabase backend, real-time sync, and password protection.

---

## Quick Start

### 1. Configure Supabase
Open `src/supabase.js` and replace the placeholder values:
```js
const SUPABASE_URL = 'https://YOUR_PROJECT_ID.supabase.co';
const SUPABASE_ANON_KEY = 'YOUR_ANON_KEY_HERE';
```
Find these in your Supabase dashboard → Project Settings → API.

### 2. Run the SQL schema
In your Supabase dashboard → SQL Editor, paste and run the contents of `supabase-schema.sql`.
This creates the tables and sets the default password.

### 3. Install and run
```bash
npm install
npm start
```

---

## Default Password
The default app password is: **admin123**

To change it, go to the app → Columns tab → Security → Change App Password.

To set a custom hash directly in Supabase:
1. Go to https://emn178.github.io/online-tools/sha256.html
2. Hash your password
3. Update the `password_hash` row in the `app_settings` table

---

## Password / Lockout Rules
- Each device gets **2 attempts** before being locked out permanently
- The lock is stored in `localStorage` on the device
- The session stays unlocked until the browser tab is closed
- Admins can reset a device lock by clearing `att_lock` from the browser's localStorage

---

## Features
- **Real-time sync** — all changes appear instantly on all devices
- **Shared dataset** — one Supabase database, everyone sees the same data
- **Password protected** — SHA-256 hashed, stored in Supabase
- **Per-device lockout** — 2 wrong attempts locks that device permanently
- **Custom columns** — Attendance (✓/✗/½) or free-text note columns
- **People management** — add, edit (tap name), delete
- **Date selector** — track any date, switch freely
- **Live stats** — present/absent counts in header and People tab
- **Change password** — from Columns → Security section
- **Reset all data** — from Columns → Danger Zone

---

## Deploy (make it accessible to everyone)

### Netlify (easiest)
```bash
npm run build
# Drag the build/ folder to netlify.com/drop
```
You'll get a public URL like `https://yourapp.netlify.app`

### Vercel
```bash
npm install -g vercel
vercel
```

### Environment variables (recommended for production)
Instead of hardcoding keys in `src/supabase.js`, create a `.env` file:
```
REACT_APP_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
REACT_APP_SUPABASE_ANON_KEY=YOUR_ANON_KEY_HERE
```
Then update `src/supabase.js`:
```js
const SUPABASE_URL = process.env.REACT_APP_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.REACT_APP_SUPABASE_ANON_KEY;
```

---

## Project Structure
```
src/
  App.js                  — Main app, tabs, header, auth gate
  supabase.js             — Supabase client (put your keys here)
  useAttendance.js        — All state logic + Supabase CRUD + real-time
  auth.js                 — Password hashing, device lockout, session
  constants.js            — Colors, status values
  components/
    LockScreen.js         — Password entry + lockout UI
    GridView.js           — Attendance grid for selected date
    PeopleView.js         — Add/edit/delete people
    ColumnsView.js        — Manage columns, change password, reset data
public/
  index.html
supabase-schema.sql       — Run this in Supabase SQL Editor first
package.json
```
