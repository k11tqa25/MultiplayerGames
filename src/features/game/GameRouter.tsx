import { useParams, useNavigate, useOutletContext } from 'react-router-dom';
import { useRoom } from '../../core/hooks/useRoom';
import { TicTacToe } from '../../games/tictactoe/TicTacToe';
import { ArrowLeft } from 'lucide-react';
import { Button } from '../../core/components/ui/Button';

export default function GameRouter() {
    const { code } = useParams();
    const navigate = useNavigate();
    const { room, returnToLobby } = useOutletContext<ReturnType<typeof useRoom>>();

    if (!room) return null;

    if (room.status !== 'playing') {
        return (
            <div className="flex flex-col items-center justify-center p-12 space-y-6 text-center">
                <div className="space-y-2">
                    <h2 className="text-3xl font-bold">Game not started</h2>
                    <p className="text-muted-foreground">Please wait in the lobby for the host to start the game.</p>
                </div>
                <Button onClick={() => navigate(`/room/${code}`)} variant="outline" className="gap-2">
                    <ArrowLeft className="w-4 h-4" /> Back to Lobby
                </Button>
            </div>
        );
    }

    // Render game based on game_type
    const renderGame = () => {
        switch (room.game_type) {
            case 'tictactoe':
                return <TicTacToe roomId={room.id} roomCode={code!} onReturnToLobby={returnToLobby} />;
            default:
                return (
                    <div className="flex flex-col items-center justify-center p-12 space-y-6 text-center">
                        <div className="space-y-2">
                            <h2 className="text-3xl font-bold">Unknown Game</h2>
                            <p className="text-muted-foreground">
                                Game type "{room.game_type}" is not supported.
                            </p>
                        </div>
                        <Button onClick={() => navigate('/')} variant="outline" className="gap-2">
                            <ArrowLeft className="w-4 h-4" /> Back to Home
                        </Button>
                    </div>
                );
        }
    };

    return (
        <div className="w-full max-w-4xl mx-auto p-4">
            {renderGame()}
        </div>
    );
}
