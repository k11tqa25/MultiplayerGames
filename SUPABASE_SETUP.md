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

## Migration: Add Game Settings and Game States

Run this SQL to add support for game lobbies and game state management:

```sql
-- Add game_settings column to rooms table
alter table rooms add column if not exists game_settings jsonb default '{}'::jsonb;

-- Create game_states table for storing active game data
create table if not exists game_states (
  id uuid default gen_random_uuid() primary key,
  room_id uuid references rooms(id) on delete cascade not null,
  game_type text not null,
  state jsonb not null default '{}'::jsonb,
  updated_at timestamp with time zone default now() not null
);

-- Enable Row Level Security on game_states
alter table game_states enable row level security;

-- Allow anyone to view game states for active rooms
create policy "Anyone can view game states"
on game_states for select
using (true);

-- Allow authenticated users to insert game states
create policy "Authenticated users can create game states"
on game_states for insert
to authenticated
with check (true);

-- Allow anyone to update game states (for real-time game moves)
create policy "Anyone can update game states"
on game_states for update
to authenticated
using (true);

-- Only allow deletion by host (via room ownership)
create policy "Only host can delete game states"
on game_states for delete
to authenticated
using (
  exists (
    select 1 from rooms
    where rooms.id = game_states.room_id
    and rooms.host_id = auth.uid()
  )
);

-- Create index for faster lookups
create index if not exists game_states_room_id_idx on game_states(room_id);

-- Function to auto-update updated_at timestamp
create or replace function update_game_state_timestamp()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

-- Trigger to auto-update timestamp
drop trigger if exists update_game_state_timestamp on game_states;
create trigger update_game_state_timestamp
  before update on game_states
  for each row
  execute function update_game_state_timestamp();
```

**Note:** Also enable Realtime for the game_states table in addition to ooms.
