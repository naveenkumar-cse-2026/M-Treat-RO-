# M TREAT RO SYSTEMS

Official website and e-commerce product catalogue for **M TREAT RO SYSTEMS** (Water Purification and Water Treatment Solutions, Edappadi, Salem, Tamil Nadu).

## Technology Stack

- **Frontend:** React 19, TypeScript, Vite
- **Styling:** Tailwind CSS v4, Inter Typography
- **Routing:** React Router v7
- **Icons:** Lucide React
- **Backend / Auth / Storage:** Supabase (PostgreSQL + Auth + Storage + Row Level Security)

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

## Environment Variables

Create a `.env` file in the project root (see `.env.example`):

```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

## Supabase Configuration

1. Create a new Supabase project.
2. Open the **SQL Editor** and run `supabase/schema.sql`. This creates:
   - `products`, `services`, and `testimonials` tables
   - Row Level Security (RLS) policies allowing public read access and admin-only writes via `app_metadata.role = 'admin'`
   - `product-images` public storage bucket with admin-only upload/update/delete policies
3. Create an administrator user in **Authentication -> Users**.
4. Assign the admin role in the SQL Editor:
   ```sql
   UPDATE auth.users
   SET raw_app_meta_data = raw_app_meta_data || '{"role": "admin"}'::jsonb
   WHERE email = 'servicemtreat@gmail.com';
   ```
5. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to `.env` and restart the server.
