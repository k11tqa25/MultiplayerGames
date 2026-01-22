import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { supabase, type Room } from '../lib/supabase';
import { Button } from '../components/ui/Button';
import { Loader2, Copy, Check } from 'lucide-react';
import { cn } from '../lib/utils';

export default function Lobby() {
    const { code } = useParams();
    const navigate = useNavigate();
    const [room, setRoom] = useState<Room | null>(null);
    const [copied, setCopied] = useState(false);
    const [currentUserId, setCurrentUserId] = useState<string | null>(null);

    useEffect(() => {
        const userId = sessionStorage.getItem('userId');
        if (!userId) {
            navigate('/'); // If no user session, go home
            return;
        }
        setCurrentUserId(userId);

        if (!code) return;

        // Initial fetch
        supabase
            .from('rooms')
            .select('*')
            .eq('code', code)
            .single()
            .then(({ data, error }) => {
                if (error) {
                    console.error(error);
                    navigate('/');
                } else {
                    setRoom(data);
                }
            });

        // Subscribe to realtime updates
        const subscription = supabase
            .channel(`room:${code}`)
            .on('postgres_changes', {
                event: '*',
                schema: 'public',
                table: 'rooms',
                filter: `code=eq.${code}`
            }, (payload) => {
                console.log('Change received!', payload);
                setRoom(payload.new as Room);
            })
            .subscribe();

        return () => {
            subscription.unsubscribe();
        };
    }, [code, navigate]);

    const copyCode = () => {
        navigator.clipboard.writeText(code!);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const startGame = async () => {
        // Logic to start game would go here
        // For now we just update status
        if (!room) return;
        await supabase
            .from('rooms')
            .update({ status: 'playing' })
            .eq('id', room.id);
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
    const playerCount = room.players?.length || 0;
    const canStart = isHost && playerCount >= 2; // Requires at least 2 players for most games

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
                    {room.players?.map((player: any) => (
                        <div key={player.id} className="flex items-center gap-4 p-3 rounded-lg bg-background/50 border border-white/5">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center font-bold text-lg">
                                {player.name[0]}
                            </div>
                            <div className="flex-1">
                                <p className="font-medium flex items-center gap-2">
                                    {player.name}
                                    {player.isHost && <span className="text-xs bg-primary/20 text-primary px-1.5 py-0.5 rounded">HOST</span>}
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

            {/* Placeholder for Game Board if status is playing */}
            {room.status === 'playing' && (
                <div className="fixed inset-0 z-50 bg-background/90 backdrop-blur-xl flex flex-col items-center justify-center p-4">
                    <h1 className="text-4xl font-bold mb-4">Game Started!</h1>
                    <p className="text-xl text-muted-foreground mb-8">This is where the game board would render.</p>
                    <Button variant="outline" onClick={() => window.location.reload()}>Leave Game</Button>
                </div>
            )}
        </div>
    );
}
