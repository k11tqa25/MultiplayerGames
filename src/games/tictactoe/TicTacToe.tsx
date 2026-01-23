import { Button } from '../../core/components/ui/Button';
import { ArrowLeft, RotateCcw, Trophy, Award } from 'lucide-react';
import { useTicTacToe } from './useTicTacToe';
import { cn } from '../../core/lib/utils';

interface TicTacToeProps {
    roomId: string;
    roomCode: string;
    onReturnToLobby: () => void;
}

export function TicTacToe({ roomId, roomCode, onReturnToLobby }: TicTacToeProps) {
    const { gameState, isLoading, makeMove, resetGame, isMyTurn, mySymbol } = useTicTacToe(roomId, roomCode);

    if (isLoading || !gameState) {
        return (
            <div className="flex items-center justify-center p-12">
                <p className="text-muted-foreground animate-pulse">Loading game...</p>
            </div>
        );
    }

    const { board, currentTurn, winner, players: gamePlayers } = gameState;
    const currentPlayer = currentTurn === 'X' ? gamePlayers.X : gamePlayers.O;
    const isGameOver = winner !== null;

    const renderCell = (index: number) => {
        const value = board[index];

        return (
            <button
                key={index}
                onClick={() => makeMove(index)}
                disabled={isGameOver || !isMyTurn || value !== null}
                className={cn(
                    "aspect-square rounded-xl border-2 transition-all duration-200",
                    "flex items-center justify-center text-6xl font-bold",
                    value === null && !isGameOver && isMyTurn
                        ? "border-white/20 bg-white/5 hover:bg-white/10 hover:border-primary/50 cursor-pointer"
                        : "border-white/10 bg-white/5",
                    value === 'X' && "text-cyan-400",
                    value === 'O' && "text-pink-400",
                    isGameOver && "opacity-60"
                )}
            >
                {value}
            </button>
        );
    };

    const renderStats = () => {
        const playerX = gamePlayers.X;
        const playerO = gamePlayers.O;

        return (
            <div className="grid grid-cols-2 gap-4">
                <div className={cn(
                    "p-4 rounded-xl border-2 transition-all",
                    mySymbol === 'X' ? "border-cyan-500/50 bg-cyan-500/10" : "border-white/10 bg-white/5"
                )}>
                    <div className="flex items-center gap-2 mb-2">
                        <div className="w-8 h-8 rounded-full bg-cyan-500/20 flex items-center justify-center text-cyan-400 font-bold">
                            X
                        </div>
                        <span className="font-semibold">{playerX.name}</span>
                    </div>
                    <div className="text-xs text-muted-foreground space-y-1">
                        <div className="flex justify-between">
                            <span>Wins:</span>
                            <span className="text-green-500 font-bold">{playerX.stats.wins}</span>
                        </div>
                        <div className="flex justify-between">
                            <span>Losses:</span>
                            <span className="text-red-500 font-bold">{playerX.stats.losses}</span>
                        </div>
                        <div className="flex justify-between">
                            <span>Draws:</span>
                            <span className="text-yellow-500 font-bold">{playerX.stats.draws}</span>
                        </div>
                    </div>
                </div>

                <div className={cn(
                    "p-4 rounded-xl border-2 transition-all",
                    mySymbol === 'O' ? "border-pink-500/50 bg-pink-500/10" : "border-white/10 bg-white/5"
                )}>
                    <div className="flex items-center gap-2 mb-2">
                        <div className="w-8 h-8 rounded-full bg-pink-500/20 flex items-center justify-center text-pink-400 font-bold">
                            O
                        </div>
                        <span className="font-semibold">{playerO.name}</span>
                    </div>
                    <div className="text-xs text-muted-foreground space-y-1">
                        <div className="flex justify-between">
                            <span>Wins:</span>
                            <span className="text-green-500 font-bold">{playerO.stats.wins}</span>
                        </div>
                        <div className="flex justify-between">
                            <span>Losses:</span>
                            <span className="text-red-500 font-bold">{playerO.stats.losses}</span>
                        </div>
                        <div className="flex justify-between">
                            <span>Draws:</span>
                            <span className="text-yellow-500 font-bold">{playerO.stats.draws}</span>
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div className="w-full max-w-2xl mx-auto space-y-6 fade-in">
            {/* Header */}
            <div className="flex items-center justify-between">
                <Button variant="ghost" onClick={onReturnToLobby} size="icon">
                    <ArrowLeft className="w-6 h-6" />
                </Button>
                <h2 className="text-2xl font-black tracking-tight">TIC-TAC-TOE</h2>
                <div className="w-10" /> {/* Spacer */}
            </div>

            {/* Player Stats */}
            {renderStats()}

            {/* Turn Indicator */}
            {!isGameOver && (
                <div className="text-center p-4 bg-white/5 rounded-xl border border-white/10">
                    <p className="text-sm text-muted-foreground mb-1">Current Turn</p>
                    <p className="text-xl font-bold">
                        <span className={currentTurn === 'X' ? 'text-cyan-400' : 'text-pink-400'}>
                            {currentPlayer.name} ({currentTurn})
                        </span>
                    </p>
                    {isMyTurn && (
                        <p className="text-xs text-primary mt-1">It's your turn!</p>
                    )}
                </div>
            )}

            {/* Game Board */}
            <div className="grid grid-cols-3 gap-3 p-6 bg-white/5 rounded-2xl border border-white/10">
                {board.map((_, index) => renderCell(index))}
            </div>

            {/* Game Over Screen */}
            {isGameOver && (
                <div className="p-6 bg-gradient-to-br from-primary/20 to-purple-500/20 rounded-2xl border-2 border-primary/50 space-y-4">
                    <div className="text-center space-y-2">
                        {winner === 'draw' ? (
                            <>
                                <Award className="w-16 h-16 mx-auto text-yellow-500" />
                                <h3 className="text-3xl font-black">It's a Draw!</h3>
                                <p className="text-muted-foreground">Well played by both players!</p>
                            </>
                        ) : (
                            <>
                                <Trophy className="w-16 h-16 mx-auto text-yellow-500" />
                                <h3 className="text-3xl font-black">
                                    {winner === 'X' ? gamePlayers.X.name : gamePlayers.O.name} Wins!
                                </h3>
                                <p className="text-muted-foreground">
                                    Playing as <span className={winner === 'X' ? 'text-cyan-400' : 'text-pink-400'}>
                                        {winner}
                                    </span>
                                </p>
                            </>
                        )}
                    </div>

                    <div className="flex gap-3">
                        <Button
                            size="lg"
                            className="flex-1 gap-2"
                            onClick={resetGame}
                        >
                            <RotateCcw className="w-5 h-5" />
                            Play Again
                        </Button>
                        <Button
                            size="lg"
                            variant="outline"
                            className="flex-1 gap-2"
                            onClick={onReturnToLobby}
                        >
                            <ArrowLeft className="w-5 h-5" />
                            Return to Lobby
                        </Button>
                    </div>
                </div>
            )}

            {/* Game Number */}
            <div className="text-center text-xs text-muted-foreground">
                Game #{gameState.gameNumber}
            </div>
        </div>
    );
}
