# User & Setup Guide - FarmERP

This guide walks through setting up the FarmERP monorepo application for development.

## Prerequisites

- **Node.js**: `v20.20.0+`
- **npm**: `v10.0.0+`
- **Docker**: For running the PostgreSQL database locally (optional if using Neon database).

## Quick Start Setup

### 1. Install Dependencies
Run the following command at the root of the workspace to install all packages across all applications and shared workspaces:
```bash
npm install
```

### 2. Configure Environment Variables
Copy the example environment template:
```bash
cp .env.example .env
```
Open `.env` and verify the values. 
- To use the **local Docker database**, keep the default values.
- To use a **Neon Serverless PostgreSQL database**, set `DATABASE_URL` to your pooled connection string and `DIRECT_URL` to your direct connection string.

### 3. Start Database (For Local Development)
Launch the PostgreSQL database using Docker Compose:
```bash
docker compose up -d
```
This starts PostgreSQL on port `5432` and pgAdmin interface at `http://localhost:5050` (Email: `admin@farmerp.com`, Password: `admin_password`).

### 4. Run Migrations & Seeds
Generate Prisma client, apply migrations, and populate the database with mock records:
```bash
# Push database changes and generate client
npx prisma db push --schema=apps/server/prisma/schema.prisma

# Seed initial operational data
npm run db:seed
```

### 5. Launch Development Servers
Run the development servers for both Next.js frontend and NestJS backend concurrently:
```bash
npm run dev
```

- **Frontend**: Accessible at `http://localhost:3000`
- **Backend API**: Accessible at `http://localhost:3001/api`

---

## Seed Accounts (Default Credentials)

You can sign in immediately using one of the pre-seeded users:

1. **Admin Account**:
   - **Email**: `admin@farmerp.com`
   - **Password**: `password123`
   
2. **Manager Account**:
   - **Email**: `manager@farmerp.com`
   - **Password**: `password123`
