# Multiplayer Game Platform

A simple, modern platform for creating and joining multiplayer game rooms, powered by React, Vite, and Supabase.

## Prerequisites

- Node.js (v18 or later)
- npm (usually comes with Node.js)

## Setup

1.  **Install Dependencies**
    ```bash
    npm install
    ```

2.  **Supabase Setup**
    - You must set up your Supabase database.
    - View `SUPABASE_SETUP.md` for the SQL query to run in your Supabase SQL Editor.
    - This creates the `rooms` table and enables Realtime.

3.  **Environment Variables**
    - The `.env` file is already pre-configured with your provided Supabase credentials.
    - `VITE_SUPABASE_URL`
    - `VITE_SUPABASE_ANON_KEY`

## Running the App

Start the development server:

```bash
npm run dev
```

Open your browser to the URL shown (usually `http://localhost:5173`).

## Features

- **Create Room**: Select a game (currently "Tic Tac Toe") to generate a unique 6-digit code.
- **Join Room**: Enter a code to join an existing lobby.
- **Realtime Lobby**: Updates instantly when players join using Supabase Realtime.
- **Responsive Design**: Works on desktop and mobile, with a dark, glassmorphism UI.
