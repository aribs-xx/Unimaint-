# UniMaint — Setup Guide

## First time setup (do this ONCE)

1. Extract this zip into your Documents folder
2. Open the `UniMaint` folder in VS Code
3. Open PowerShell terminal in VS Code (Ctrl + `)
4. Run:
   ```
   .\INSTALL.ps1
   ```
   This installs all packages for backend and frontend.

---

## Running the app (do this every time)

You need TWO terminals open at the same time.

### Terminal 1 — Backend
```powershell
cd backend
npm run dev
```
You should see: ✅ Backend running → http://localhost:5000

### Terminal 2 — Frontend
Click the + button in the terminal panel, then:
```powershell
cd frontend
npm run dev
```
You should see: ➜ Local: http://localhost:5173

### Open in browser
Go to: http://localhost:5173

---

## Test it

1. Click "Get started" on the landing page
2. Register an account (choose Student role)
3. Log in — you'll land on the student portal
4. Submit a maintenance report
5. Register another account as Porter
6. Log in as porter — you'll see the student's report in your inbox
7. Approve it — it moves to Head Porter inbox

---

## Adding MongoDB (optional — for persistent data)

1. Create a free account at mongodb.com/atlas
2. Create a cluster and get your connection string
3. Create a `.env` file in the `backend/` folder:
   ```
   MONGO_URI=your_connection_string_here
   JWT_SECRET=unimaint_secret_key_2025
   PORT=5000
   ```
4. Restart the backend

Without MongoDB, the app runs in mock mode — data resets when you restart the backend. This is fine for development and demos.
