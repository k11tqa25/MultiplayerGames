import { useEffect, useState, useCallback } from 'react';
import { supabase, type Room, type Player } from '../lib/supabase';
import { useUser } from '../contexts/UserContext';

export function useRoom(code: string | undefined) {
    const { user } = useUser();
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

        const channel = supabase.channel(`room:${code}`, {
            config: {
                presence: {
                    key: user.id,
                },
            },
        });

        channel
            .on('postgres_changes', {
                event: '*',
                schema: 'public',
                table: 'rooms',
                filter: `code=eq.${code}`
            }, (payload) => {
                setRoom(payload.new as Room);
            })
            .on('presence', { event: 'sync' }, () => {
                const newStateData = channel.presenceState();
                const players: Player[] = [];

                for (const key in newStateData) {
                    const presenceEntries = newStateData[key] as any;
                    if (presenceEntries.length > 0) {
                        players.push(presenceEntries[0]);
                    }
                }
                setPresencePlayers(players);
            })
            .subscribe(async (status) => {
                if (status === 'SUBSCRIBED') {
                    await channel.track({
                        id: user.id,
                        name: user.name,
                        joinedAt: new Date().toISOString(),
                    });
                }
            });

        // Re-track if name changes
        channel.track({
            id: user.id,
            name: user.name,
            joinedAt: new Date().toISOString(),
        });

        return () => {
            channel.unsubscribe();
        };
    }, [code, user?.id, user?.name, fetchRoom]);

    const startGame = async () => {
        if (!room || !user || room.host_id !== user.id) return;

        const { error } = await supabase
            .from('rooms')
            .update({
                status: 'playing',
                players: presencePlayers.map(p => ({
                    ...p,
                    isHost: p.id === room.host_id
                }))
            })
            .eq('id', room.id);

        if (error) {
            throw error;
        }
    };

    return {
        room,
        presencePlayers,
        isLoading,
        error,
        isHost: room?.host_id === user?.id,
        startGame,
        refreshRoom: fetchRoom
    };
}
