# Deploying to Vercel

The easiest way to deploy your React + Vite app is using Vercel.

## Option 1: Vercel Dashboard (Recommended)

1.  Push your code to a Git repository (GitHub, GitLab, or Bitbucket).
2.  Go to [Vercel Dashboard](https://vercel.com/dashboard) and click "Add New Project".
3.  Import your repository.
4.  Vercel will detect it's a Vite project and automatically configure the settings.
    *   **Build Command**: `vite build` (or `npm run build`)
    *   **Output Directory**: `dist`
    *   **Install Command**: `npm install`
5.  **Environment Variables**:
    *   You **MUST** add your Supabase credentials in the Vercel dashboard under "Settings" -> "Environment Variables".
    *   `VITE_SUPABASE_URL`: `https://bkvevtzqtnwbzrtafozc.supabase.co`
    *   `VITE_SUPABASE_ANON_KEY`: `sb_publishable_mJQrk4P0PcHCVa1pZ2qCaA_dC5JHr3D`
6.  Click **Deploy**.

## Option 2: Vercel CLI

1.  Install Vercel CLI:
    ```bash
    npm i -g vercel
    ```
2.  Run the deploy command in your project folder:
    ```bash
    vercel
    ```
3.  Follow the prompts. When asked "Want to modify these settings?", answer "N" (defaults are usually correct for Vite).
4.  Don't forget to add the environment variables in the project settings on Vercel's website after the first deployment, or add them during the CLI setup if prompted.

## Important Note

I have included a `vercel.json` file in the project root. This file contains a rewrite rule that ensures your app works correctly as a Single Page Application (SPA). It redirects all requests to `index.html` so that `react-router-dom` can handle the routing.
