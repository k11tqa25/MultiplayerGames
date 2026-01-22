import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button } from '../../core/components/ui/Button';
import { Loader2, Copy, Check, ArrowLeft } from 'lucide-react';
import { useRoom } from '../../core/hooks/useRoom';
import { PlayerList } from '../../core/components/PlayerList';
import { EditableName } from '../../core/components/EditableName';

export default function Lobby() {
    const { code } = useParams();
    const navigate = useNavigate();
    const { room, presencePlayers, isLoading, error, isHost, startGame } = useRoom(code);
    const [copied, setCopied] = useState(false);
    const [starting, setStarting] = useState(false);

    const copyCode = () => {
        if (!code) return;
        navigator.clipboard.writeText(code);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleStart = async () => {
        setStarting(true);
        try {
            await startGame();
        } catch (err) {
            alert('Failed to start game');
            setStarting(false);
        }
    };

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center p-12 space-y-4">
                <Loader2 className="w-12 h-12 animate-spin text-primary" />
                <p className="text-muted-foreground animate-pulse">Establishing connection...</p>
            </div>
        );
    }

    if (error || !room) {
        return (
            <div className="flex flex-col items-center justify-center p-12 space-y-6 text-center">
                <div className="space-y-2">
                    <h2 className="text-3xl font-bold">Room not found</h2>
                    <p className="text-muted-foreground">The room code may be invalid or the session has ended.</p>
                </div>
                <Button onClick={() => navigate('/')} variant="outline" className="gap-2">
                    <ArrowLeft className="w-4 h-4" /> Back to Home
                </Button>
            </div>
        );
    }

    const playerCount = presencePlayers.length;
    const canStart = isHost && playerCount >= 2;

    return (
        <div className="w-full max-w-2xl mx-auto space-y-8 fade-in">
            <div className="flex items-center justify-between">
                <Button variant="ghost" onClick={() => navigate('/')} size="icon">
                    <ArrowLeft className="w-6 h-6" />
                </Button>
                <EditableName />
            </div>

            <div className="text-center space-y-4">
                <h2 className="text-4xl font-black tracking-tight">GAME LOBBY</h2>
                <div className="inline-flex items-center gap-3 p-4 bg-white/5 rounded-2xl border border-white/10 shadow-2xl backdrop-blur-sm">
                    <span className="text-muted-foreground font-medium">Room Code:</span>
                    <span className="text-4xl font-mono font-bold tracking-[0.2em] text-primary">{code}</span>
                    <Button variant="ghost" size="icon" onClick={copyCode} className="ml-2 hover:bg-white/10">
                        {copied ? <Check className="w-5 h-5 text-green-500" /> : <Copy className="w-5 h-5" />}
                    </Button>
                </div>
                <p className="text-muted-foreground">Share this code to invite more players.</p>
            </div>

            <PlayerList
                players={room.status === 'playing' ? room.players : presencePlayers}
                hostId={room.host_id}
                status={room.status}
            />

            {isHost && room.status === 'waiting' && (
                <div className="flex flex-col items-center gap-4 pt-4">
                    <Button
                        size="lg"
                        className="w-full md:w-auto min-w-[240px] text-xl h-16 shadow-xl shadow-primary/20"
                        disabled={!canStart || starting}
                        onClick={handleStart}
                    >
                        {starting ? (
                            <><Loader2 className="w-5 h-5 animate-spin mr-2" /> Starting...</>
                        ) : playerCount < 2 ? (
                            'Waiting for Players...'
                        ) : (
                            'Start Game'
                        )}
                    </Button>
                    {playerCount < 2 && (
                        <p className="text-xs text-muted-foreground">At least 2 players are required to start</p>
                    )}
                </div>
            )}

            {room.status === 'playing' && (
                <div className="fixed inset-0 z-50 bg-background/95 backdrop-blur-2xl flex flex-col items-center justify-center p-6 text-center">
                    <div className="max-w-md space-y-8">
                        <div className="space-y-4">
                            <h1 className="text-5xl font-black tracking-tighter">GAME ON!</h1>
                            <p className="text-xl text-muted-foreground">
                                The host has started the session. Get ready for battle!
                            </p>
                        </div>
                        <div className="p-6 bg-white/5 rounded-2xl border border-white/10 space-y-4">
                            <p className="text-sm text-primary font-bold uppercase tracking-widest">Selected Game</p>
                            <h3 className="text-3xl font-bold capitalize">{room.game_type.replace(/-/g, ' ')}</h3>
                        </div>
                        <Button size="lg" variant="outline" onClick={() => window.location.reload()}>
                            Refresh to Connect
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
}
