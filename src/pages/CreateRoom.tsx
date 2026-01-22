import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { ArrowLeft, Dices, Swords } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { cn } from '../lib/utils';

const AVAILABLE_GAMES = [
    {
        id: 'tictactoe',
        name: 'Tic Tac Toe',
        description: 'Classic 3x3 strategy game',
        icon: Dices,
        color: 'from-blue-500/20 to-cyan-500/20',
        border: 'border-cyan-500/50'
    },
    {
        id: 'battle',
        name: 'Battle Arena',
        description: 'Turn-based combat (Coming Soon)',
        icon: Swords,
        color: 'from-red-500/20 to-orange-500/20',
        border: 'border-orange-500/50',
        disabled: true
    }
];

export default function CreateRoom() {
    const navigate = useNavigate();
    const [selectedGame, setSelectedGame] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    const handleCreate = async () => {
        if (!selectedGame) return;
        setLoading(true);

        try {
            // Ensure we are authenticated (Anonymous sign-in)
            let { data: authData } = await supabase.auth.getSession();
            let user = authData.session?.user;

            if (!user) {
                const { data: signInData, error: signInError } = await supabase.auth.signInAnonymously();
                if (signInError) throw signInError;
                user = signInData.user!;
            }

            const hostId = user.id;
            const code = Math.floor(100000 + Math.random() * 900000).toString();

            const { data, error } = await supabase
                .from('rooms')
                .insert({
                    code,
                    host_id: hostId,
                    game_type: selectedGame,
                    status: 'waiting',
                    players: [{ id: hostId, name: 'Host', isHost: true }]
                })
                .select()
                .single();

            if (error) throw error;

            // Save user info for the UI
            sessionStorage.setItem('userId', hostId);
            sessionStorage.setItem('userName', 'Host');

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
                {AVAILABLE_GAMES.map((game) => (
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
                        <p className="text-sm text-muted-foreground">{game.description}</p>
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
