# ServerPulse - Server Health Monitoring Dashboard

A production-ready MVP for tracking server uptime and availability using Node.js, Express, Next.js 14, and Shadcn UI.

## 🚀 Tech Stack

### Frontend
- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: TailwindCSS
- **Components**: shadcn/ui
- **Icons**: Lucide React

### Backend
- **Runtime**: Node.js (Express)
- **Language**: TypeScript
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Validation**: Zod
- **Authentication**: JWT (HttpOnly cookies planned, currently Bearer token for MVP simplicity in API client)
- **Background Jobs**: node-cron (Health Checks)

## 🛠️ Prerequisites

- Node.js (v18+)
- PostgreSQL (Local installation)

## 📦 Installation & Setup

### 1. Clone the repository
```bash
git clone <repository-url>
cd server_health_tracker
```

### 2. Install Dependencies
Install dependencies for both client and server:
```bash
# Root (concurrently)
npm install

# Server
cd server
npm install
cd ..

# Client
cd client
npm install
cd ..
```

### 3. Environment Setup

**Server (`/server/.env`)**
Create a `.env` file in the `server` directory:
```env
PORT=4000
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/serverpulse?schema=public"
JWT_SECRET="super-secret-key-change-me"
NODE_ENV=development
```
*Note: Update `DATABASE_URL` with your local PostgreSQL credentials.*

**Client (`/client/.env.local`)**
Create a `.env.local` file in the `client` directory:
```env
NEXT_PUBLIC_API_URL=http://localhost:4000/api
```

### 4. Database Setup

Initialize the database and seed the admin user:
```bash
cd server

# Run migrations
npx prisma migrate dev --name init

# Seed database (Admin user + Example server)
npx ts-node prisma/seed.ts
```

### 5. Run the Application

Start both Backend and Frontend concurrently from the root directory:
```bash
npm run dev
```
- **Frontend**: http://localhost:3000
- **Backend**: http://localhost:4000

## 🔑 Default Credentials

- **Username**: `admin`
- **Password**: `admin123`

## 🏃 Features

1. **Dashboard**: Live overview of total servers, UP/DOWN status, and recent failures.
2. **Server Inventory**: Add, Edit, Delete servers with environment tagging (Prod/Staging/Dev).
3. **Automated Monitoring**: Background cron job checks server health every 5 minutes.
4. **Health History**: Detailed logs of response times and status changes.
5. **Secure Login**: Admin authentication to protect dashboard access.
