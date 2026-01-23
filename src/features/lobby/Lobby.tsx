import { useNavigate, useParams, useOutletContext } from 'react-router-dom';
import { Button } from '../../core/components/ui/Button';
import { Copy, Check, ArrowLeft } from 'lucide-react';
import { useRoom } from '../../core/hooks/useRoom';
import { EditableName } from '../../core/components/EditableName';
import { TicTacToeLobby } from '../../games/tictactoe/TicTacToeLobby';
import { useEffect, useState } from 'react';

export default function Lobby() {
    const { code } = useParams();
    const navigate = useNavigate();
    const { room, presencePlayers, kickPlayer } = useOutletContext<ReturnType<typeof useRoom>>();
    const [copied, setCopied] = useState(false);

    const copyCode = () => {
        if (!code) return;
        navigator.clipboard.writeText(code);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleLeaveRoom = () => {
        navigate('/');
    };

    // Navigate to game when status changes to 'playing'
    useEffect(() => {
        if (room?.status === 'playing') {
            navigate(`/room/${code}/game`);
        }
    }, [room?.status, code, navigate]);

    // Render game-specific lobby based on game_type
    const renderGameLobby = () => {
        if (!room) return null;
        switch (room.game_type) {
            case 'tictactoe':
                return (
                    <TicTacToeLobby
                        room={room}
                        presencePlayers={presencePlayers}
                        onLeaveRoom={handleLeaveRoom}
                        onKickPlayer={kickPlayer}
                    />
                );
            default:
                // Fallback for unknown game types
                return (
                    <div className="p-6 bg-red-500/10 border border-red-500/20 rounded-lg text-center">
                        <p className="text-red-500">Unknown game type: {room.game_type}</p>
                    </div>
                );
        }
    };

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

            {renderGameLobby()}
        </div>
    );
}
