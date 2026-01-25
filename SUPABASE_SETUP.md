# Supabase Setup Instructions

Please run the following SQL query in your Supabase project's SQL Editor to set up the necessary tables and policies.

**Note:** This script includes hardened security policies to protect your application. The previous version had overly permissive rules; this version restricts actions to appropriate users (e.g., only room hosts can delete rooms, and only players in a room can modify its game state).

```sql
-- Create a table for game rooms
create table rooms (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  code text unique not null,
  host_id uuid not null,
  game_type text not null,
  status text not null default 'waiting', -- 'waiting', 'playing', 'finished'
  players jsonb default '[]'::jsonb,
  game_settings jsonb default '{}'::jsonb
);

-- Enable Row Level Security (RLS)
alter table rooms enable row level security;

-- Drop old policies if they exist to avoid conflicts
DROP POLICY IF EXISTS "Anyone can view active rooms" ON rooms;
DROP POLICY IF EXISTS "Authenticated users can create rooms" ON rooms;
DROP POLICY IF EXISTS "Rooms are updatable by host and players" ON rooms;
DROP POLICY IF EXISTS "Only the host can modify room settings" ON rooms;
DROP POLICY IF EXISTS "Only host can delete their room" ON rooms;

-- Policies for rooms table

-- 1. Allow anyone to VIEW rooms that are not finished
create policy "Anyone can view active rooms"
on rooms for select
using (status = 'waiting' or status = 'playing');

-- 2. Allow any authenticated user to CREATE a room
create policy "Authenticated users can create rooms"
on rooms for insert
to authenticated
with check (auth.uid() = host_id);

-- 3. Only the HOST can update the room settings
create policy "Only the host can modify room settings"
on rooms for update
to authenticated
using (auth.uid() = host_id)
with check (auth.uid() = host_id);

-- 4. Only the HOST can delete a room
create policy "Only host can delete their room"
on rooms for delete
to authenticated
using (auth.uid() = host_id);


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

-- Drop all old game_states policies to ensure a clean slate
DROP POLICY IF EXISTS "Everyone can view game states" ON game_states;
DROP POLICY IF EXISTS "Authenticated users can create game states" ON game_states;
DROP POLICY IF EXISTS "Anyone can update game states" ON game_states;
DROP POLICY IF EXISTS "Only host can delete game states" ON game_states;
DROP POLICY IF EXISTS "Everyone can create game states" ON game_states;
DROP POLICY IF EXISTS "Everyone can update game states" ON game_states;
DROP POLICY IF EXISTS "Everyone can delete game states" ON game_states;
DROP POLICY IF EXISTS "Players can view game states" ON game_states;
DROP POLICY IF EXISTS "Host can create game state" ON game_states;
DROP POLICY IF EXISTS "Players can update game state" ON game_states;
DROP POLICY IF EXISTS "Host can delete game state" ON game_states;

-- Helper function to check if a user is the host of a room
CREATE OR REPLACE FUNCTION is_host(room_id_to_check uuid, user_id_to_check uuid)
RETURNS boolean AS $$
SELECT EXISTS (
    SELECT 1
    FROM rooms
    WHERE rooms.id = room_id_to_check AND rooms.host_id = user_id_to_check
);
$$ LANGUAGE sql STABLE SECURITY DEFINER;

-- Helper function to check if a user is a player in a room
-- The player 'id' in the JSONB array is assumed to be of type text/string.
CREATE OR REPLACE FUNCTION is_player(room_id_to_check uuid, user_id_to_check uuid)
RETURNS boolean AS $$
SELECT EXISTS (
    SELECT 1
    FROM rooms,
         jsonb_array_elements(players) AS player
    WHERE rooms.id = room_id_to_check AND (player->>'id') = user_id_to_check::text
);
$$ LANGUAGE sql STABLE SECURITY DEFINER;


-- Secure Policies for game_states table

-- Allow players in the room (including host) to view the game state
CREATE POLICY "Players can view game states"
ON game_states FOR SELECT
TO authenticated
USING ( is_host(room_id, auth.uid()) OR is_player(room_id, auth.uid()) );

-- Allow only the host to create the initial game state
CREATE POLICY "Host can create game state"
ON game_states FOR INSERT
TO authenticated
WITH CHECK ( is_host(room_id, auth.uid()) );

-- Allow players in the room (including host) to update the game state
CREATE POLICY "Players can update game state"
ON game_states FOR UPDATE
TO authenticated
USING ( is_host(room_id, auth.uid()) OR is_player(room_id, auth.uid()) );

-- Allow only the host to delete the game state
CREATE POLICY "Host can delete game state"
ON game_states FOR DELETE
TO authenticated
USING ( is_host(room_id, auth.uid()) );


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
