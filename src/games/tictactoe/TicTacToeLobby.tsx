import { Button } from '../../core/components/ui/Button';
import { useGameLobby } from '../../core/hooks/useGameLobby';
import { type Room, type Player } from '../../core/lib/supabase';
import { CheckCircle2, Circle, LogOut, XCircle, UserMinus } from 'lucide-react';
import { useUser } from '../../core/contexts/UserContext';

interface TicTacToeLobbyProps {
    room: Room;
    presencePlayers: Player[];
    onLeaveRoom: () => void;
    onKickPlayer: (playerId: string) => void;
}

export function TicTacToeLobby({
    room,
    presencePlayers,
    onLeaveRoom,
    onKickPlayer
}: TicTacToeLobbyProps) {
    const { user } = useUser();
    const presencePlayerIds = presencePlayers.map(p => p.id);

    const {
        isReady,
        allPlayersReady,
        playerReadyStates,
        toggleReady,
        startGame: startTicTacToeGame,
        canStart,
        closeRoom
    } = useGameLobby(room, presencePlayerIds);

    const isHost = room.host_id === user?.id;
    const playerCount = presencePlayers.length;
    const needsMorePlayers = playerCount < 2;
    const tooManyPlayers = playerCount > 2;

    const handleStartGame = async () => {
        try {
            await startTicTacToeGame(presencePlayers);
        } catch (error) {
            console.error('Failed to start game:', error);
            alert('Failed to start game: ' + (error instanceof Error ? error.message : String(error)));
        }
    };

    const handleCloseRoom = async () => {
        if (confirm('Are you sure you want to close this room? All players will be disconnected.')) {
            try {
                await closeRoom();
            } catch (error) {
                console.error('Failed to close room:', error);
            }
        }
    };

    const handleKick = (playerId: string, playerName: string) => {
        if (confirm(`Are you sure you want to kick ${playerName}?`)) {
            onKickPlayer(playerId);
        }
    };

    return (
        <div className="space-y-6">
            {/* Player List with Ready States */}
            <div className="glass-card p-6 md:p-8">
                <h3 className="text-xl font-semibold mb-6 flex items-center justify-between">
                    Players ({playerCount}/2)
                    <span className="text-xs px-2 py-1 rounded-full border bg-yellow-500/10 border-yellow-500/20 text-yellow-500">
                        WAITING
                    </span>
                </h3>

                <div className="space-y-3">
                    {presencePlayers.map((player) => {
                        const playerIsReady = playerReadyStates[player.id] || false;
                        const playerIsHost = player.id === room.host_id;

                        return (
                            <div
                                key={player.id}
                                className="flex items-center gap-4 p-3 rounded-lg bg-background/50 border border-white/5 transition-all hover:border-primary/20 group"
                            >
                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center font-bold text-lg text-white shadow-lg shadow-primary/20">
                                    {player.name ? player.name[0].toUpperCase() : '?'}
                                </div>
                                <div className="flex-1">
                                    <p className="font-medium flex items-center gap-2">
                                        {player.name || 'Unknown Player'}
                                        {playerIsHost && (
                                            <span className="text-[10px] bg-primary/20 text-primary px-1.5 py-0.5 rounded border border-primary/20 font-bold uppercase tracking-wider">
                                                HOST
                                            </span>
                                        )}
                                        {player.id === user?.id && (
                                            <span className="text-xs text-muted-foreground font-normal">(You)</span>
                                        )}
                                    </p>
                                </div>
                                {!playerIsHost && (
                                    <div className="flex items-center gap-2">
                                        {isHost && (
                                            <Button
                                                size="sm"
                                                variant="ghost"
                                                className="h-8 w-8 p-0 text-red-500 hover:text-red-600 hover:bg-red-500/10 opacity-0 group-hover:opacity-100 transition-opacity"
                                                title="Kick Player"
                                                onClick={() => handleKick(player.id, player.name)}
                                            >
                                                <UserMinus className="w-4 h-4" />
                                            </Button>
                                        )}
                                        {playerIsReady ? (
                                            <CheckCircle2 className="w-5 h-5 text-green-500" />
                                        ) : (
                                            <Circle className="w-5 h-5 text-muted-foreground/30" />
                                        )}
                                        <span className="text-xs text-muted-foreground">
                                            {playerIsReady ? 'Ready' : 'Not Ready'}
                                        </span>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Player Count Warnings */}
            {needsMorePlayers && (
                <div className="p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-lg text-center">
                    <p className="text-sm text-yellow-500">
                        Waiting for more players... (Need 2 players to start)
                    </p>
                </div>
            )}

            {tooManyPlayers && (
                <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-lg text-center">
                    <p className="text-sm text-red-500">
                        Too many players! Tic-Tac-Toe requires exactly 2 players.
                    </p>
                </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-col gap-3">
                {/* Ready/Start Button */}
                {isHost ? (
                    <Button
                        size="lg"
                        className="w-full text-xl h-16 shadow-xl shadow-primary/20"
                        disabled={!canStart}
                        onClick={handleStartGame}
                    >
                        {needsMorePlayers
                            ? 'Waiting for Players...'
                            : !allPlayersReady
                                ? 'Waiting for Players to Ready Up...'
                                : tooManyPlayers
                                    ? 'Too Many Players'
                                    : 'Start Game'}
                    </Button>
                ) : (
                    <Button
                        size="lg"
                        variant={isReady ? 'secondary' : 'default'}
                        className="w-full text-xl h-16"
                        onClick={toggleReady}
                    >
                        {isReady ? (
                            <>
                                <CheckCircle2 className="w-5 h-5 mr-2" />
                                Ready! (Click to Unready)
                            </>
                        ) : (
                            <>
                                <Circle className="w-5 h-5 mr-2" />
                                Click to Ready Up
                            </>
                        )}
                    </Button>
                )}

                {/* Leave/Close Room Buttons */}
                <div className="flex gap-3">
                    <Button
                        variant="outline"
                        className="flex-1 gap-2"
                        onClick={onLeaveRoom}
                    >
                        <LogOut className="w-4 h-4" />
                        Leave Room
                    </Button>
                    {isHost && (
                        <Button
                            variant="outline"
                            className="flex-1 gap-2 text-red-500 border-red-500/20 hover:bg-red-500/10"
                            onClick={handleCloseRoom}
                        >
                            <XCircle className="w-4 h-4" />
                            Close Room
                        </Button>
                    )}
                </div>
            </div>
        </div>
    );
}
