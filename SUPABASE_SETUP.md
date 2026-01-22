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

-- 1. Allow anyone to VIEW rooms (so they can join)
-- In a real app, you might only show rooms with status 'waiting'
create policy "Anyone can view active rooms"
on rooms for select
using (status = 'waiting' or status = 'playing');

-- 2. Allow any logged-in user to CREATE a room
-- This automatically makes them the host by linking their UID
create policy "Authenticated users can create rooms"
on rooms for insert
to authenticated
with check (auth.uid() = host_id);

-- 3. Only the HOST can update the room settings
-- This prevents a random player from forcing the game to start or changing the map
create policy "Only the host can modify room settings"
on rooms for update
to authenticated
using (auth.uid() = host_id)
with check (auth.uid() = host_id);

-- 4. Prevent anyone from deleting rooms (or only the host)
create policy "Only host can delete their room"
on rooms for delete
to authenticated
using (auth.uid() = host_id);
```

## Realtime
Ensure "Realtime" is enabled for the `rooms` table.
1. Go to the "Database" -> "Replication" settings in Supabase dashboard.
2. Ensure the `rooms` table is listed and "Source" is enabled.
