import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase, type Room, type Player } from '../lib/supabase';
import { useUser } from '../contexts/UserContext';

export function useRoom(code: string | undefined) {
    const { user } = useUser();
    const navigate = useNavigate();
    const [room, setRoom] = useState<Room | null>(null);
    const [presencePlayers, setPresencePlayers] = useState<Player[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [kickError, setKickError] = useState<string | null>(null);

    const GAME_CAPACITIES: Record<string, number> = {
        'tictactoe': 2,
    };

    const getMaxPlayers = (gameType: string) => GAME_CAPACITIES[gameType] || 4;

    const fetchRoom = useCallback(async () => {
        if (!code) return;
        const { data, error } = await supabase
            .from('rooms')
            .select('*')
            .eq('code', code)
            .single();

        if (error) {
            console.error('Error fetching room:', error);
            setError('Room not found');
        } else {
            setRoom(data);
        }
        setIsLoading(false);
    }, [code]);

    useEffect(() => {
        if (!code || !user) return;

        fetchRoom();

        const channel = supabase.channel(`room:${code}`);

        channel
            .on('postgres_changes', {
                event: '*',
                schema: 'public',
                table: 'rooms',
                filter: `code=eq.${code}`
            }, (payload) => {
                if (payload.eventType === 'DELETE') {
                    console.log('Room deleted, navigating to home');
                    setRoom(null);
                    navigate('/');
                } else {
                    setRoom(payload.new as Room);
                }
            })
            .on('broadcast', { event: 'kick' }, (payload) => {
                if (payload.payload.userId === user.id) {
                    console.log('You have been kicked from the room');
                    setKickError('You have been kicked by the host.');
                    navigate('/');
                }
            })
            .on('presence', { event: 'sync' }, () => {
                const newStateData = channel.presenceState();
                console.log('Presence sync debug:', {
                    rawData: newStateData,
                    count: Object.keys(newStateData).length,
                    user: user?.id
                });

                const playersMap = new Map<string, Player>();
                for (const key in newStateData) {
                    const presenceEntries = newStateData[key] as any[];
                    presenceEntries.forEach(entry => {
                        if (entry.id) {
                            playersMap.set(entry.id, {
                                ...entry,
                                name: entry.name || 'Unknown'
                            });
                        }
                    });
                }
                const players = Array.from(playersMap.values());

                // Sort by join time to deterministically handle race conditions
                // Older players (joined earlier) get priority
                players.sort((a, b) => {
                    const timeA = new Date(a.joinedAt || 0).getTime();
                    const timeB = new Date(b.joinedAt || 0).getTime();
                    if (timeA !== timeB) return timeA - timeB;
                    // Secondary sort by ID for strict determinism if times are identical
                    return a.id.localeCompare(b.id);
                });

                setPresencePlayers(players);
            })
            .subscribe(async (status) => {
                console.log(`Subscription status for room ${code}: ${status}`);
                if (status === 'SUBSCRIBED') {
                    const trackStatus = await channel.track({
                        id: user.id,
                        name: user.name,
                        joinedAt: new Date().toISOString(),
                    });
                    console.log(`Track status for room ${code}:`, trackStatus);
                }
            });

        return () => {
            console.log(`Unsubscribing from room ${code}`);
            channel.unsubscribe();
        };
    }, [code, user?.id, user?.name, fetchRoom, navigate]);

    // Effect to enforce max players
    useEffect(() => {
        if (!room || presencePlayers.length === 0 || !user) return;

        const maxPlayers = getMaxPlayers(room.game_type);

        // Find my index in the sorted list
        const myIndex = presencePlayers.findIndex(p => p.id === user.id);

        if (myIndex !== -1 && myIndex >= maxPlayers) {
            // Use a timeout to allow UI to settle before kicking/redirecting
            // This prevents a flash if the list is still stabilizing
            const timer = setTimeout(() => {
                console.warn(`Room full (Limit: ${maxPlayers}). You are player #${myIndex + 1}. Disconnecting.`);
                setError('Room is full');
                // We don't navigate immediately here to allow the Error UI to show? 
                // Actually the Error UI in RoomLayout has a "Back to Home" button.
                // But we should unsub functionality perhaps?
                // The cleanup function of the main effect handles unsub via navigate/unmount.
            }, 500);
            return () => clearTimeout(timer);
        }
    }, [presencePlayers, room, user]);

    // Separate effect to listen for DELETES by ID, as the code-based filter may fail for DELETES
    useEffect(() => {
        if (!room?.id) return;

        const deleteChannel = supabase.channel(`room_delete:${room.id}`)
            .on('postgres_changes', {
                event: 'DELETE',
                schema: 'public',
                table: 'rooms',
                filter: `id=eq.${room.id}`
            }, () => {
                console.log('Room deleted (ID match), navigating to home');
                setRoom(null);
                navigate('/');
            })
            .subscribe();

        return () => {
            deleteChannel.unsubscribe();
        };
    }, [room?.id, navigate]);

    const startGame = async (playersToSnapshot?: Player[]) => {
        if (!room || !user || room.host_id !== user.id) return;

        const players = playersToSnapshot || presencePlayers;

        const { error } = await supabase
            .from('rooms')
            .update({
                status: 'playing',
                players: players.map(p => ({
                    id: p.id,
                    name: p.name,
                    isHost: p.id === room.host_id
                }))
            })
            .eq('id', room.id);

        if (error) {
            throw error;
        }
    };

    const returnToLobby = async () => {
        if (!room || !user) return;

        // Clean up game state
        await supabase.from('game_states').delete().eq('room_id', room.id);

        const { error } = await supabase
            .from('rooms')
            .update({
                status: 'waiting',
                game_settings: {
                    ...room.game_settings,
                    playerReadyStates: {}
                }
            })
            .eq('id', room.id);

        if (error) {
            throw error;
        }

        navigate(`/room/${code}`);
    };

    const kickPlayer = async (playerId: string) => {
        if (!code) return;
        const channel = supabase.channel(`room:${code}`);
        await channel.send({
            type: 'broadcast',
            event: 'kick',
            payload: { userId: playerId }
        });
    };

    return {
        room,
        presencePlayers,
        isLoading,
        error: error || kickError, // Prioritize errors
        isHost: room?.host_id === user?.id,
        startGame,
        returnToLobby,
        refreshRoom: fetchRoom,
        kickPlayer
    };
}
