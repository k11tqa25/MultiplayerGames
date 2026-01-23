import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../../core/contexts/UserContext';
import { Button } from '../../core/components/ui/Button';
import { ArrowLeft } from 'lucide-react';
import { supabase } from '../../core/lib/supabase';
import { cn } from '../../core/lib/utils';
import { getAvailableGames } from '../../core/config/gameRegistry';

export default function CreateRoom() {
    const navigate = useNavigate();
    const { user: currentUser } = useUser();
    const [selectedGame, setSelectedGame] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    // Get available games from registry (defaults to 'guest' role)
    const availableGames = getAvailableGames('guest');

    const handleCreate = async () => {
        if (!selectedGame) return;
        setLoading(true);

        try {
            if (!currentUser) throw new Error('User not loaded');

            const hostId = currentUser.id;
            const code = Math.floor(100000 + Math.random() * 900000).toString();

            const { error } = await supabase
                .from('rooms')
                .insert({
                    code,
                    host_id: hostId,
                    game_type: selectedGame,
                    status: 'waiting',
                    players: [{ id: hostId, name: currentUser.name, isHost: true }]
                })
                .select()
                .single();

            if (error) throw error;

            navigate(`/room/${code}`);
        } catch (error: any) {
            console.error('Error creating room:', error);
            alert(error.message || 'Failed to create room. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="w-full max-w-4xl space-y-8 fade-in">
            <div className="flex items-center gap-4">
                <Button variant="ghost" onClick={() => navigate('/')} size="icon">
                    <ArrowLeft className="w-6 h-6" />
                </Button>
                <h2 className="text-3xl font-bold">Select a Game</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {availableGames.map((game) => (
                    <button
                        key={game.id}
                        disabled={game.disabled}
                        onClick={() => setSelectedGame(game.id)}
                        className={cn(
                            "relative flex flex-col items-start p-6 rounded-xl border-2 transition-all duration-200 text-left",
                            "hover:scale-[1.02] active:scale-[0.98]",
                            selectedGame === game.id
                                ? `${game.color} ${game.border} bg-gradient-to-br shadow-lg shadow-primary/20`
                                : "border-white/10 bg-white/5 hover:border-white/20",
                            game.disabled && "opacity-50 cursor-not-allowed hover:scale-100"
                        )}
                    >
                        <div className="p-3 rounded-lg bg-background/50 mb-4">
                            <game.icon className="w-8 h-8" />
                        </div>
                        <h3 className="text-xl font-bold mb-1">{game.name}</h3>
                        <p className="text-sm text-muted-foreground mb-2">{game.description}</p>
                        {game.suggestedPlayers && (
                            <p className="text-xs text-primary/80 font-medium">
                                {game.suggestedPlayers}
                            </p>
                        )}
                    </button>
                ))}
            </div>

            <div className="flex justify-end pt-8">
                <Button
                    size="lg"
                    disabled={!selectedGame || loading}
                    onClick={handleCreate}
                    className="w-full md:w-auto min-w-[200px]"
                >
                    {loading ? 'Creating Room...' : 'Create Room'}
                </Button>
            </div>
        </div>
    );
}
