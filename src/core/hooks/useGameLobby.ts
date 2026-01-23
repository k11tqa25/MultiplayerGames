import { useEffect, useState, useCallback } from 'react';
import { supabase, type Room, type GameSettings } from '../lib/supabase';
import { useUser } from '../contexts/UserContext';
import { useNavigate } from 'react-router-dom';
import { getGameMetadata } from '../config/gameRegistry';

interface UseGameLobbyReturn {
    isReady: boolean;
    allPlayersReady: boolean;
    playerReadyStates: Record<string, boolean>;
    toggleReady: () => Promise<void>;
    startGame: (presencePlayers: any[]) => Promise<void>;
    leaveRoom: () => void;
    closeRoom: () => Promise<void>;
    returnToLobby: () => Promise<void>;
    canStart: boolean;
}

export function useGameLobby(room: Room | null, presencePlayerIds: string[]): UseGameLobbyReturn {
    const { user } = useUser();
    const navigate = useNavigate();
    const [playerReadyStates, setPlayerReadyStates] = useState<Record<string, boolean>>({});

    const isHost = room?.host_id === user?.id;
    const isReady = user ? (playerReadyStates[user.id] || false) : false;

    // Check if all NON-HOST players are ready (host doesn't need to ready up)
    const nonHostPlayerIds = presencePlayerIds.filter(id => id !== room?.host_id);
    const allPlayersReady = nonHostPlayerIds.length > 0 &&
        nonHostPlayerIds.every(playerId => playerReadyStates[playerId] === true);

    // Check if game can start (player count requirements)
    const canStart = (() => {
        if (!room || !isHost) return false;
        const gameMetadata = getGameMetadata(room.game_type);
        if (!gameMetadata) return false;

        const playerCount = presencePlayerIds.length;
        return playerCount >= gameMetadata.minPlayers &&
            playerCount <= gameMetadata.maxPlayers &&
            allPlayersReady;
    })();

    // Sync ready states from room.game_settings
    useEffect(() => {
        if (room?.game_settings?.playerReadyStates) {
            setPlayerReadyStates(room.game_settings.playerReadyStates);
        }
    }, [room?.game_settings]);

    // Toggle current user's ready state
    const toggleReady = useCallback(async () => {
        if (!room || !user || isHost) return;

        const newReadyState = !isReady;
        const updatedStates = {
            ...playerReadyStates,
            [user.id]: newReadyState
        };

        const updatedSettings: GameSettings = {
            ...room.game_settings,
            playerReadyStates: updatedStates
        };

        const { error } = await supabase
            .from('rooms')
            .update({ game_settings: updatedSettings })
            .eq('id', room.id);

        if (error) {
            console.error('Error updating ready state:', error);
        }
    }, [room, user, isReady, isHost, playerReadyStates]);

    // Start the game (host only)
    const startGame = useCallback(async (presencePlayers: any[]) => {
        if (!room || !user || !isHost || !canStart) return;

        // 1. Snapshot players into the rooms table to ensure consistent order/roles
        // 2. Update status to 'playing'
        const { error: roomError } = await supabase
            .from('rooms')
            .update({
                status: 'playing',
                players: presencePlayers.map(p => ({
                    id: p.id,
                    name: p.name,
                    isHost: p.id === room.host_id
                }))
            })
            .eq('id', room.id);

        if (roomError) {
            console.error('Error starting game (room update):', roomError);
            throw roomError;
        }

        // 3. Initialize game_states (Clean up any old state first to prevent duplicates)
        if (room.game_type === 'tictactoe') {
            await supabase.from('game_states').delete().eq('room_id', room.id);

            const player1 = presencePlayers[0];
            const player2 = presencePlayers[1];

            const initialState = {
                board: Array(9).fill(null),
                currentTurn: 'X',
                winner: null,
                players: {
                    X: { id: player1.id, name: player1.name, symbol: 'X', stats: { wins: 0, losses: 0, draws: 0 } },
                    O: { id: player2.id, name: player2.name, symbol: 'O', stats: { wins: 0, losses: 0, draws: 0 } }
                },
                gameNumber: 1
            };

            const { error: stateError } = await supabase
                .from('game_states')
                .insert({
                    room_id: room.id,
                    game_type: 'tictactoe',
                    state: initialState
                });

            if (stateError) {
                console.error('Error initializing game state:', stateError);
                // We don't throw here as the room status is already 'playing', 
                // and the game component might try to recover or notify.
            }
        }
    }, [room, user, isHost, canStart]);

    // Leave room (unsubscribe from presence)
    const leaveRoom = useCallback(() => {
        navigate('/');
    }, [navigate]);

    // Close room (host only - deletes room)
    const closeRoom = useCallback(async () => {
        if (!room || !user || !isHost) return;

        const { error } = await supabase
            .from('rooms')
            .delete()
            .eq('id', room.id);

        if (error) {
            console.error('Error closing room:', error);
            throw error;
        }

        navigate('/');
    }, [room, user, isHost, navigate]);

    // Return to lobby (resets status and ready states)
    const returnToLobby = useCallback(async () => {
        if (!room || !user) return;

        const updatedSettings: GameSettings = {
            ...room.game_settings,
            playerReadyStates: {}
        };

        // Clean up game state
        await supabase.from('game_states').delete().eq('room_id', room.id);

        const { error } = await supabase
            .from('rooms')
            .update({
                status: 'waiting',
                game_settings: updatedSettings
            })
            .eq('id', room.id);

        if (error) {
            console.error('Error returning to lobby:', error);
            throw error;
        }

        navigate(`/room/${room.code}`);
    }, [room, user, navigate]);

    return {
        isReady,
        allPlayersReady,
        playerReadyStates,
        toggleReady,
        startGame,
        leaveRoom,
        closeRoom,
        returnToLobby,
        canStart
    };
}
