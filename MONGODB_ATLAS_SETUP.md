# SmartLib — MongoDB Atlas Setup & Seeding Guide

Follow these steps to provision a MongoDB Atlas cluster, connect the SmartLib backend, and seed the database with demo data.

## 1. Create a MongoDB Atlas Cluster

1. Sign in to [MongoDB Atlas](https://cloud.mongodb.com/).
2. Click **Create** (or **Build a Database**).
3. Choose **M0 Free** (or your preferred tier), select a cloud provider and region close to your deployment, name the cluster (e.g., `smartlib-cluster`), and click **Create Deployment**.

## 2. Configure Database Network Access

1. In the left sidebar under **Security**, click **Network Access**.
2. Click **Add IP Address**.
3. For local development, click **Add Current IP Address** (or `0.0.0.0/0` only for temporary testing—restrict IPs in production).
4. Click **Confirm**.

## 3. Create a Database User

1. In the left sidebar under **Security**, click **Database Access**.
2. Click **Add New Database User**.
3. Select **Password** authentication.
4. Enter a username (e.g., `smartlib_app`) and generate a strong password (save it securely).
5. Under **Database User Privileges**, select **Read and write to any database** (or scope `readWrite` to the `smartlib` database).
6. Click **Add User**.

## 4. Add the MongoDB URI to `backend/.env`

1. Copy `smartlib/backend/.env.example` to `smartlib/backend/.env`.
2. In MongoDB Atlas, click **Connect** on your cluster → **Drivers** → copy the Node.js connection string.
3. Update `smartlib/backend/.env`:
   ```env
   NODE_ENV=development
   PORT=5000
   MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/smartlib?retryWrites=true&w=majority
   JWT_SECRET=<your-long-random-jwt-secret>
   JWT_EXPIRES_IN=7d
   FRONTEND_URL=http://localhost:5173
   DAILY_FINE=5
   BORROWING_PERIOD_DAYS=14
   SEED_DEMO_PASSWORD=<your-chosen-demo-password-min-8-chars>
   ```
   > **Note:** Never commit `.env` to version control.

### Choosing the Target Database Name Safely

Mongoose uses the database name specified in the path of `MONGODB_URI`:
- `mongodb+srv://<user>:<password>@<cluster>.mongodb.net/smartlib?retryWrites=true&w=majority` → connects to the **`smartlib`** database.
- `mongodb+srv://<user>:<password>@<cluster>.mongodb.net/?retryWrites=true&w=majority` (no database name in path) → MongoDB defaults to the **`test`** database.

If you have existing data in `test` and want a clean, dedicated production database:
1. Set `/smartlib` (or `/smartlib_prod`) in your Render/production `MONGODB_URI`.
2. Run `npm run seed` once against that target URI if you want demo records, or let the application create indexes and `LibrarySettings` on first boot without seeding demo users.
3. Do not switch `MONGODB_URI` mid-flight without migrating existing documents if you need to preserve prior records.

## 5. Run the Seed Script

From `smartlib/backend`:

```bash
npm install
npm run seed
```

This populates:
- **1** `LibrarySettings` document (`borrowingPeriodDays: 14`, `dailyFine: 5`, `maximumBooksPerStudent: 5`, `reservationEnabled: true`)
- **2** active demo librarians (`librarian1@smartlib.example.edu`, `librarian2@smartlib.example.edu`), **1** demo admin (`admin@smartlib.example.edu`), and **1** pending librarian (`pending.librarian@smartlib.example.edu`)
- **10** demo students (`student001@smartlib.example.edu` – `student010@smartlib.example.edu`)
- **15** sample book titles with **28** QR-coded physical copies
- **6** sample transactions (`2 ISSUED`, `2 OVERDUE`, `2 RETURNED`)

All seeded accounts use the password you set in `SEED_DEMO_PASSWORD`.

## 6. Verify the Database Connection

1. Start the backend server:
   ```bash
   cd smartlib/backend
   npm run dev
   ```
2. Confirm the console prints:
   ```text
   MongoDB Atlas connected: <cluster-host>/smartlib
   SmartLib backend running in development mode on port 5000
   ```
3. Call the health endpoint:
   ```bash
   curl http://localhost:5000/api/v1/health
   ```
   Expected response:
   ```json
   {
     "success": true,
     "message": "SmartLib API v1 is healthy",
     "data": { "timestamp": "..." }
   }
   ```
