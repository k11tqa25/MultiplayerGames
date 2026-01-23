import { useEffect, useState, useCallback } from 'react';
import { supabase, type GameState } from '../../core/lib/supabase';
import { useUser } from '../../core/contexts/UserContext';
import { type TicTacToeState, type CellValue } from './types';
import { checkWinner, checkDraw, isValidMove, createEmptyBoard } from './gameLogic';

export function useTicTacToe(roomId: string, roomCode: string) {
    const { user } = useUser();
    const [gameState, setGameState] = useState<TicTacToeState | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    // Initialize game state (wait for host to create it)
    useEffect(() => {
        let isMounted = true;
        const initializeGame = async () => {
            if (!roomId) return;

            // Poll for game state created by host
            let retryCount = 0;
            const maxRetries = 10;

            while (retryCount < maxRetries) {
                const { data: existing, error } = await supabase
                    .from('game_states')
                    .select('*')
                    .eq('room_id', roomId)
                    .single();

                if (existing && isMounted) {
                    setGameState(existing.state as TicTacToeState);
                    setIsLoading(false);
                    return;
                }

                if (error && error.code !== 'PGRST116') {
                    console.error('Error fetching game state:', error);
                }

                retryCount++;
                await new Promise(resolve => setTimeout(resolve, 1000));
            }

            if (isMounted) {
                console.group('Game Initialization Failed');
                console.error('Could not find game state after 10 retries');
                console.info('Room ID:', roomId);
                console.groupEnd();
                setIsLoading(false);
            }
        };

        initializeGame();
        return () => { isMounted = false; };
    }, [roomId]);

    // Subscribe to game state changes
    useEffect(() => {
        if (!roomId || !roomCode) return;

        const channel = supabase
            .channel(`game:${roomCode}`)
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'game_states',
                    filter: `room_id=eq.${roomId}`
                },
                (payload) => {
                    console.log('Realtime update received:', payload);
                    if (payload.new) {
                        setGameState((payload.new as GameState).state as TicTacToeState);
                    }
                }
            )
            .subscribe((status) => {
                console.log(`Realtime subscription status for room ${roomCode}:`, status);
                if (status === 'CHANNEL_ERROR') {
                    console.error('Realtime subscription failed. Ensure Realtime is enabled for game_states table.');
                }
            });

        return () => {
            console.log(`Unsubscribing from room ${roomCode}`);
            channel.unsubscribe();
        };
    }, [roomId, roomCode]);

    // Make a move
    const makeMove = useCallback(async (position: number) => {
        if (!gameState || !user) return;

        // Validate it's the current user's turn
        const currentPlayer = gameState.currentTurn === 'X' ? gameState.players.X : gameState.players.O;
        if (currentPlayer.id !== user.id) {
            console.log('Not your turn');
            return;
        }

        // Validate the move
        if (!isValidMove(gameState.board, position)) {
            console.log('Invalid move');
            return;
        }

        // Make the move
        const newBoard = [...gameState.board];
        newBoard[position] = gameState.currentTurn;

        // Check for winner or draw
        const winner = checkWinner(newBoard);
        const isDraw = !winner && checkDraw(newBoard);

        // Update stats if game is over
        let updatedPlayers = gameState.players;
        if (winner) {
            const winnerPlayer = winner === 'X' ? 'X' : 'O';
            const loserPlayer = winner === 'X' ? 'O' : 'X';

            updatedPlayers = {
                ...gameState.players,
                [winnerPlayer]: {
                    ...gameState.players[winnerPlayer],
                    stats: {
                        ...gameState.players[winnerPlayer].stats,
                        wins: gameState.players[winnerPlayer].stats.wins + 1
                    }
                },
                [loserPlayer]: {
                    ...gameState.players[loserPlayer],
                    stats: {
                        ...gameState.players[loserPlayer].stats,
                        losses: gameState.players[loserPlayer].stats.losses + 1
                    }
                }
            };
        } else if (isDraw) {
            updatedPlayers = {
                X: {
                    ...gameState.players.X,
                    stats: {
                        ...gameState.players.X.stats,
                        draws: gameState.players.X.stats.draws + 1
                    }
                },
                O: {
                    ...gameState.players.O,
                    stats: {
                        ...gameState.players.O.stats,
                        draws: gameState.players.O.stats.draws + 1
                    }
                }
            };
        }

        const newState: TicTacToeState = {
            ...gameState,
            board: newBoard,
            currentTurn: gameState.currentTurn === 'X' ? 'O' : 'X',
            winner: winner || (isDraw ? 'draw' : null),
            players: updatedPlayers
        };

        // Update in database
        const { error } = await supabase
            .from('game_states')
            .update({ state: newState })
            .eq('room_id', roomId);

        if (error) {
            console.error('Error updating game state:', error);
        }
    }, [gameState, user, roomId]);

    // Reset game (play again)
    const resetGame = useCallback(async () => {
        if (!gameState) return;

        const newState: TicTacToeState = {
            ...gameState,
            board: createEmptyBoard(),
            currentTurn: 'X',
            winner: null,
            gameNumber: gameState.gameNumber + 1
        };

        const { error } = await supabase
            .from('game_states')
            .update({ state: newState })
            .eq('room_id', roomId);

        if (error) {
            console.error('Error resetting game:', error);
        }
    }, [gameState, roomId]);

    return {
        gameState,
        isLoading,
        makeMove,
        resetGame,
        isMyTurn: gameState && user ?
            (gameState.currentTurn === 'X' ? gameState.players.X.id : gameState.players.O.id) === user.id :
            false,
        mySymbol: gameState && user ?
            (gameState.players.X.id === user.id ? 'X' : 'O') as CellValue :
            null
    };
}
