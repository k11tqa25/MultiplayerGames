import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Player = {
    id: string;
    name: string;
    isHost: boolean;
    joinedAt?: string;
};

export type PlayerReadyState = {
    [userId: string]: boolean;
};

export type GameSettings = {
    playerReadyStates?: PlayerReadyState;
    customSettings?: Record<string, any>;
};

export type Room = {
    id: string;
    created_at: string;
    code: string;
    host_id: string;
    game_type: string;
    status: 'waiting' | 'playing' | 'finished';
    players: Player[];
    game_settings?: GameSettings;
};

export type GameState<T = any> = {
    id: string;
    room_id: string;
    game_type: string;
    state: T;
    updated_at: string;
};
