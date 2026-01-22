import { type Player } from '../lib/supabase';
import { cn } from '../lib/utils';
import { useUser } from '../contexts/UserContext';

interface PlayerListProps {
    players: Player[];
    hostId?: string;
    status: 'waiting' | 'playing' | 'finished';
}

export function PlayerList({ players, hostId, status }: PlayerListProps) {
    const { user: currentUser } = useUser();

    return (
        <div className="glass-card p-6 md:p-8">
            <h3 className="text-xl font-semibold mb-6 flex items-center justify-between">
                Players ({players.length})
                <span className={cn(
                    "text-xs px-2 py-1 rounded-full border",
                    status === 'waiting' ? "bg-yellow-500/10 border-yellow-500/20 text-yellow-500" :
                        status === 'playing' ? "bg-green-500/10 border-green-500/20 text-green-500" :
                            "bg-blue-500/10 border-blue-500/20 text-blue-500"
                )}>
                    {status.toUpperCase()}
                </span>
            </h3>

            <div className="space-y-3">
                {players.map((player) => (
                    <div key={player.id} className="flex items-center gap-4 p-3 rounded-lg bg-background/50 border border-white/5 transition-all hover:border-primary/20">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center font-bold text-lg text-white shadow-lg shadow-primary/20">
                            {player.name ? player.name[0].toUpperCase() : '?'}
                        </div>
                        <div className="flex-1">
                            <p className="font-medium flex items-center gap-2">
                                {player.name}
                                {(player.isHost || player.id === hostId) && (
                                    <span className="text-[10px] bg-primary/20 text-primary px-1.5 py-0.5 rounded border border-primary/20 font-bold uppercase tracking-wider">HOST</span>
                                )}
                                {player.id === currentUser?.id && <span className="text-xs text-muted-foreground font-normal">(You)</span>}
                            </p>
                        </div>
                        {player.joinedAt && (
                            <span className="text-[10px] text-muted-foreground/40 font-mono">
                                {new Date(player.joinedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                        )}
                    </div>
                ))}

                {players.length === 0 && (
                    <div className="text-center py-12 space-y-2">
                        <div className="animate-pulse w-8 h-8 bg-primary/20 rounded-full mx-auto" />
                        <p className="text-muted-foreground">Waiting for players to join...</p>
                    </div>
                )}
            </div>
        </div>
    );
}
