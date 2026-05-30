# NS PrintXpress

A full-stack document printing and delivery platform built with Next.js 14, Supabase, and Tailwind CSS.

## Features

- **Customer**: Upload documents, select print options, pay via QR/COD, track orders
- **Admin**: Manage orders, pricing, QR codes, delivery staff, app settings
- **Delivery**: View assigned orders, update status, contact customers

## Tech Stack

- **Frontend**: Next.js 14 App Router, TypeScript, Tailwind CSS, Shadcn UI
- **Backend**: Supabase (PostgreSQL + Storage + Auth)
- **Deployment**: Vercel

---

## Setup Instructions

### 1. Create Supabase Project

1. Go to [supabase.com](https://supabase.com) and create a new project
2. Go to **SQL Editor** and run the contents of `supabase/schema.sql`
3. Copy your **Project URL** and **Anon Key** from Settings → API

### 2. Configure Environment Variables

Copy `.env.example` to `.env.local` and fill in:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
NEXT_PUBLIC_WHATSAPP_NUMBER=919876543210
```

### 3. Create Admin User

In Supabase Dashboard → Authentication → Users → Add User:
- Email: `admin@nsprintxpress.com`
- Password: (your choice)

### 4. Create Delivery Users

In Supabase Dashboard → Authentication → Users → Add User for each delivery person.
Then add their details in Admin Panel → Delivery Staff.

### 5. Install & Run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Deploy to Vercel

### Option A: Vercel CLI

```bash
npm i -g vercel
vercel
```

### Option B: GitHub + Vercel

1. Push to GitHub
2. Go to [vercel.com](https://vercel.com) → New Project → Import repo
3. Add environment variables in Vercel dashboard
4. Deploy

---

## Routes

| Route | Description |
|-------|-------------|
| `/` | Home page |
| `/order` | Place order (no login) |
| `/track` | Track order (no login) |
| `/contact` | Contact support |
| `/admin/login` | Admin login |
| `/admin/dashboard` | Admin dashboard |
| `/admin/orders` | Order management |
| `/admin/pricing` | Pricing settings |
| `/admin/qr` | QR code management |
| `/admin/delivery-users` | Delivery staff management |
| `/admin/settings` | App settings |
| `/delivery/login` | Delivery login |
| `/delivery/dashboard` | Delivery dashboard |

---

## Storage Buckets

The schema creates 3 buckets:
- `documents` — Customer uploaded documents (private)
- `payment-screenshots` — Payment proof images (private)
- `qr-codes` — Payment QR code (public)

---

## WhatsApp Integration

Uses `wa.me` links for:
- Order confirmation message
- Customer contact from delivery dashboard
- Support chat from contact page

Set `NEXT_PUBLIC_WHATSAPP_NUMBER` to your WhatsApp number with country code (e.g., `919876543210` for India).
