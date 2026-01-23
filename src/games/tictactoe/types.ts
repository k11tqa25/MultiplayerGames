// Tic-Tac-Toe Game Types

export type CellValue = 'X' | 'O' | null;
export type BoardPosition = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export interface PlayerStats {
    wins: number;
    losses: number;
    draws: number;
}

export interface TicTacToePlayer {
    id: string;
    name: string;
    symbol: 'X' | 'O';
    stats: PlayerStats;
}

export interface TicTacToeState {
    board: CellValue[];
    currentTurn: 'X' | 'O';
    winner: 'X' | 'O' | 'draw' | null;
    players: {
        X: TicTacToePlayer;
        O: TicTacToePlayer;
    };
    gameNumber: number;
}

export const INITIAL_STATS: PlayerStats = {
    wins: 0,
    losses: 0,
    draws: 0
};
