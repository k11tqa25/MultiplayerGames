import { CellValue } from './types';

/**
 * Check if there's a winner on the board
 * Returns 'X', 'O', or null
 */
export function checkWinner(board: CellValue[]): 'X' | 'O' | null {
    // Winning combinations (indices)
    const winPatterns = [
        [0, 1, 2], // Top row
        [3, 4, 5], // Middle row
        [6, 7, 8], // Bottom row
        [0, 3, 6], // Left column
        [1, 4, 7], // Middle column
        [2, 5, 8], // Right column
        [0, 4, 8], // Diagonal top-left to bottom-right
        [2, 4, 6], // Diagonal top-right to bottom-left
    ];

    for (const pattern of winPatterns) {
        const [a, b, c] = pattern;
        if (board[a] && board[a] === board[b] && board[a] === board[c]) {
            return board[a] as 'X' | 'O';
        }
    }

    return null;
}

/**
 * Check if the game is a draw (board full with no winner)
 */
export function checkDraw(board: CellValue[]): boolean {
    return board.every(cell => cell !== null) && checkWinner(board) === null;
}

/**
 * Check if a move is valid
 */
export function isValidMove(board: CellValue[], position: number): boolean {
    return position >= 0 && position <= 8 && board[position] === null;
}

/**
 * Create an empty board
 */
export function createEmptyBoard(): CellValue[] {
    return Array(9).fill(null);
}
