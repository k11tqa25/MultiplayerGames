# Supabase Setup Instructions

Please run the following SQL query in your Supabase project's SQL Editor to set up the necessary tables and policies.

```sql
-- Create a table for game rooms
create table rooms (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  code text unique not null,
  host_id uuid not null, -- Ideally this would reference auth.users if auth is enabled, but for anonymity we might use client-generated IDs or just text
  game_type text not null,
  status text not null default 'waiting', -- 'waiting', 'playing', 'finished'
  players jsonb default '[]'::jsonb -- Store simple player info: { id: string, name: string }
);

-- Enable Row Level Security (RLS)
alter table rooms enable row level security;

-- Create policies (For this MVP, we'll allow public access to simplify)
-- In a real app, you'd want stricter policies based on user auth
create policy "Enable read access for all users"
on rooms for select
using (true);

create policy "Enable insert for all users"
on rooms for insert
with check (true);

create policy "Enable update for all users"
on rooms for update
using (true);
```

## Realtime
Ensure "Realtime" is enabled for the `rooms` table.
1. Go to the "Database" -> "Replication" settings in Supabase dashboard.
2. Ensure the `rooms` table is listed and "Source" is enabled.
