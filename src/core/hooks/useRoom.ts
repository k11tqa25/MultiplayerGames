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
                setPresencePlayers(Array.from(playersMap.values()));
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
    }, [code, user?.id, user?.name, fetchRoom]);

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

    return {
        room,
        presencePlayers,
        isLoading,
        error,
        isHost: room?.host_id === user?.id,
        startGame,
        returnToLobby,
        refreshRoom: fetchRoom
    };
}
