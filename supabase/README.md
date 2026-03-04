# Deploying to Supabase

Pulse & Plate is designed to run seamlessly with [Supabase](https://supabase.com/), giving you instant Postgres, Auth, and Realtime capabilities.

## 1. Create a Supabase Project
1. Log into your Supabase Dashboard.
2. Click **New Project**.
3. Choose your organization, give it a name like "Pulse & Plate", and generate a secure database password. Ensure you select the region closest to your users.

## 2. Connect Your App
Once your project is provisioned, go to **Project Settings -> Database** and copy your connections strings.

Update your `.env` file in the root of the project:
```env
# Connect to Supabase via connection pooling with Supavisor.
DATABASE_URL="postgres://[db-user]:[password]@[host]:6543/postgres?pgbouncer=true&connection_limit=1"

# Direct connection to the database. Used for migrations.
DIRECT_URL="postgres://[db-user]:[password]@[host]:5432/postgres"

# Your OpenAI key for the AI Kitchen
OPENAI_API_KEY="sk-..."
```

## 3. Push the Schema
Now that your `.env` is pointing to the real Supabase instance, push the Prisma schema to create all the tables (`User`, `FoodLog`, `Friendship`).

Run this command in your terminal:
```bash
npx prisma db push
```

## 4. Apply Zero-Knowledge Security (RLS)
The real magic of Pulse & Plate is the database-level security. We must apply our Row Level Security policies so users cannot snoop on each other's private data.

1. Go back to your Supabase Dashboard.
2. Navigate to the **SQL Editor** on the left menu.
3. Click **New Query**.
4. Copy the entire contents of the `supabase/migrations/20240101000000_rls_policies.sql` file you'll find in this repo.
5. Paste it into the query window and click **Run**.

That's it! Your backend is now secure and ready to serve real users!
