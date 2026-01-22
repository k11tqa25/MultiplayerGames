import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { supabase, type Room, type Player } from '../lib/supabase';
import { Button } from '../components/ui/Button';
import { Loader2, Copy, Check } from 'lucide-react';
import { cn } from '../lib/utils';

export default function Lobby() {
    const { code } = useParams();
    const navigate = useNavigate();
    const [room, setRoom] = useState<Room | null>(null);
    const [presencePlayers, setPresencePlayers] = useState<Player[]>([]);
    const [copied, setCopied] = useState(false);
    const [currentUserId, setCurrentUserId] = useState<string | null>(null);

    useEffect(() => {
        const userId = sessionStorage.getItem('userId');
        const userName = sessionStorage.getItem('userName') || 'Anonymous';
        if (!userId) {
            navigate('/');
            return;
        }
        setCurrentUserId(userId);

        if (!code) return;

        // Initial fetch
        const fetchRoom = async () => {
            const { data, error } = await supabase
                .from('rooms')
                .select('*')
                .eq('code', code)
                .single();

            if (error) {
                console.error(error);
                navigate('/');
            } else {
                setRoom(data);
            }
        };

        fetchRoom();

        // Subscribe to realtime updates and Presence
        const channel = supabase.channel(`room:${code}`, {
            config: {
                presence: {
                    key: userId,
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
                    // Check if we are the host from the room data
                    // We need to wait for room data to be fetched if possible
                    // But we can just track our presence now
                    await channel.track({
                        id: userId,
                        name: userName,
                        isHost: false, // We'll determine this in the UI
                        joinedAt: new Date().toISOString(),
                    });
                }
            });

        return () => {
            channel.unsubscribe();
        };
    }, [code, navigate]);

    const copyCode = () => {
        navigator.clipboard.writeText(code!);
        setCopied(false); // Reset first for animation
        setTimeout(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }, 10);
    };

    const startGame = async () => {
        if (!room || !isHost) return;

        // Host updates the room status AND the final player list
        // This is where we persist the players who were present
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
            console.error('Error starting game:', error);
            alert('Failed to start game: ' + error.message);
        }
    };

    if (!room) {
        return (
            <div className="flex flex-col items-center justify-center p-12">
                <Loader2 className="w-12 h-12 animate-spin text-primary" />
                <p className="mt-4 text-muted-foreground">Loading room...</p>
            </div>
        );
    }

    const isHost = room.host_id === currentUserId;

    // Use players from room if game started, otherwise use Presence
    const displayPlayers = room.status === 'playing' ? room.players : presencePlayers;
    const playerCount = displayPlayers.length;
    const canStart = isHost && playerCount >= 2;

    return (
        <div className="w-full max-w-2xl mx-auto space-y-8 fade-in">
            <div className="text-center space-y-4">
                <h2 className="text-3xl font-bold">Lobby</h2>
                <div className="inline-flex items-center gap-2 p-4 bg-white/5 rounded-xl border border-white/10">
                    <span className="text-muted-foreground">Room Code:</span>
                    <span className="text-3xl font-mono font-bold tracking-widest text-primary">{code}</span>
                    <Button variant="ghost" size="icon" onClick={copyCode} className="ml-2">
                        {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                    </Button>
                </div>
                <p className="text-muted-foreground">Share this code with your friends to play.</p>
            </div>

            <div className="glass-card p-6 md:p-8">
                <h3 className="text-xl font-semibold mb-6 flex items-center justify-between">
                    Players ({playerCount})
                    <span className={cn(
                        "text-xs px-2 py-1 rounded-full border",
                        room.status === 'waiting' ? "bg-yellow-500/10 border-yellow-500/20 text-yellow-500" :
                            "bg-green-500/10 border-green-500/20 text-green-500"
                    )}>
                        {room.status.toUpperCase()}
                    </span>
                </h3>

                <div className="space-y-3">
                    {displayPlayers.map((player: Player) => (
                        <div key={player.id} className="flex items-center gap-4 p-3 rounded-lg bg-background/50 border border-white/5">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center font-bold text-lg">
                                {player.name ? player.name[0] : '?'}
                            </div>
                            <div className="flex-1">
                                <p className="font-medium flex items-center gap-2">
                                    {player.name}
                                    {(player.isHost || player.id === room.host_id) && (
                                        <span className="text-xs bg-primary/20 text-primary px-1.5 py-0.5 rounded">HOST</span>
                                    )}
                                    {player.id === currentUserId && <span className="text-xs text-muted-foreground">(You)</span>}
                                </p>
                            </div>
                        </div>
                    ))}

                    {playerCount === 0 && (
                        <p className="text-center text-muted-foreground py-8">Waiting for players...</p>
                    )}
                </div>
            </div>

            {isHost && (
                <div className="flex justify-center pt-4">
                    <Button
                        size="lg"
                        className="w-full md:w-auto min-w-[200px] text-lg"
                        disabled={!canStart}
                        onClick={startGame}
                    >
                        {playerCount < 2 ? 'Waiting for players...' : 'Start Game'}
                    </Button>
                </div>
            )}

            {room.status === 'playing' && (
                <div className="fixed inset-0 z-50 bg-background/90 backdrop-blur-xl flex flex-col items-center justify-center p-4">
                    <div className="max-w-md text-center">
                        <h1 className="text-4xl font-bold mb-4">Game Started!</h1>
                        <p className="text-xl text-muted-foreground mb-8">
                            Only the Host was able to update the room settings.
                            All players are now synchronized.
                        </p>
                        <Button variant="outline" onClick={() => window.location.reload()}>Back to Lobby</Button>
                    </div>
                </div>
            )}
        </div>
    );
}
