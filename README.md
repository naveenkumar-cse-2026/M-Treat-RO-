# M TREAT RO SYSTEMS

Official website and e-commerce platform for **M TREAT RO SYSTEMS** (Edappadi, Salem, Tamil Nadu).

## Technology Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, Framer Motion
- **Routing:** React Router v7
- **Icons:** Lucide React
- **Backend / Auth / Storage / Realtime:** Supabase (`VITE_SUPABASE_URL` + Publishable Key `VITE_SUPABASE_ANON_KEY`)

## Local Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
npm run preview
```

## Environment Variables (Local `.env` & Vercel)

```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=sb_publishable_your-publishable-key
```

## Supabase Admin Setup

1. Run `supabase/admin_setup.sql` in **Supabase → SQL Editor → New Query → Run** (non-destructive; adds `admin_profiles` and RLS policies using `admin_profiles`).
2. Create your admin user in **Supabase → Authentication → Users → Add User**:
   - Email: `naveenkumar2k08@gmail.com`
   - Password: *(your chosen password)*
   - Check **Auto Confirm User** so email verification is not required.
3. Re-run the bottom `INSERT INTO public.admin_profiles ...` statement in `supabase/admin_setup.sql` to link `naveenkumar2k08@gmail.com` as an active administrator.
