import { LucideIcon, Dices, Swords, Puzzle, Target } from 'lucide-react';

/**
 * User role types for future role-based game visibility
 */
export type UserRole = 'guest' | 'user' | 'admin';

/**
 * Game metadata configuration
 */
export interface GameMetadata {
    id: string;
    name: string;
    description: string;
    icon: LucideIcon;
    color: string; // Tailwind gradient classes
    border: string; // Tailwind border classes
    minPlayers: number;
    maxPlayers: number;
    suggestedPlayers?: string; // e.g., "2-4 players"
    disabled?: boolean;
    visibleToRoles?: UserRole[]; // Future: control visibility by role
}

/**
 * Game registry containing all available games
 */
export const GAME_REGISTRY: Record<string, GameMetadata> = {
    tictactoe: {
        id: 'tictactoe',
        name: 'Tic Tac Toe',
        description: 'Classic 3x3 strategy game',
        icon: Dices,
        color: 'from-blue-500/20 to-cyan-500/20',
        border: 'border-cyan-500/50',
        minPlayers: 2,
        maxPlayers: 2,
        suggestedPlayers: '2 players',
        disabled: false,
        visibleToRoles: ['guest', 'user', 'admin']
    },
    battle: {
        id: 'battle',
        name: 'Battle Arena',
        description: 'Turn-based combat (Coming Soon)',
        icon: Swords,
        color: 'from-red-500/20 to-orange-500/20',
        border: 'border-orange-500/50',
        minPlayers: 2,
        maxPlayers: 4,
        suggestedPlayers: '2-4 players',
        disabled: true,
        visibleToRoles: ['user', 'admin']
    },
    puzzle: {
        id: 'puzzle',
        name: 'Puzzle Challenge',
        description: 'Collaborative puzzle solving (Coming Soon)',
        icon: Puzzle,
        color: 'from-green-500/20 to-emerald-500/20',
        border: 'border-emerald-500/50',
        minPlayers: 2,
        maxPlayers: 6,
        suggestedPlayers: '2-6 players',
        disabled: true,
        visibleToRoles: ['user', 'admin']
    },
    target: {
        id: 'target',
        name: 'Target Practice',
        description: 'Competitive aiming game (Coming Soon)',
        icon: Target,
        color: 'from-purple-500/20 to-pink-500/20',
        border: 'border-pink-500/50',
        minPlayers: 2,
        maxPlayers: 8,
        suggestedPlayers: '2-8 players',
        disabled: true,
        visibleToRoles: ['admin']
    }
};

/**
 * Get game metadata by ID
 */
export function getGameMetadata(gameId: string): GameMetadata | undefined {
    return GAME_REGISTRY[gameId];
}

/**
 * Get all available games (optionally filtered by role)
 */
export function getAvailableGames(userRole: UserRole = 'guest'): GameMetadata[] {
    return Object.values(GAME_REGISTRY).filter(game =>
        game.visibleToRoles?.includes(userRole)
    );
}

/**
 * Get only enabled games
 */
export function getEnabledGames(userRole: UserRole = 'guest'): GameMetadata[] {
    return getAvailableGames(userRole).filter(game => !game.disabled);
}

/**
 * Validate if a game can be started with given player count
 */
export function canStartGame(gameId: string, playerCount: number): boolean {
    const game = getGameMetadata(gameId);
    if (!game) return false;
    return playerCount >= game.minPlayers && playerCount <= game.maxPlayers;
}
