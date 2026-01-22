import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { ArrowLeft } from 'lucide-react';
import { supabase } from '../lib/supabase';

export default function JoinRoom() {
    const navigate = useNavigate();
    const [code, setCode] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleJoin = async (e: React.FormEvent) => {
        e.preventDefault();
        if (code.length !== 6) return;
        setLoading(true);
        setError('');

        try {
            // Ensure we are authenticated (Anonymous sign-in)
            let { data: authData } = await supabase.auth.getSession();
            let user = authData.session?.user;

            if (!user) {
                const { data: signInData, error: signInError } = await supabase.auth.signInAnonymously();
                if (signInError) throw signInError;
                user = signInData.user!;
            }

            // Check if room exists
            const { data: room, error: fetchError } = await supabase
                .from('rooms')
                .select('*')
                .eq('code', code)
                .single();

            if (fetchError || !room) {
                throw new Error('Room not found');
            }

            if (room.status !== 'waiting') {
                throw new Error('Game already started');
            }

            const currentPlayers = room.players || [];
            if (currentPlayers.length >= 2) {
                throw new Error('Room is full');
            }

            // Save user info for the UI
            // Simple random name for now
            const playerName = `Player ${Math.floor(Math.random() * 1000)}`;
            sessionStorage.setItem('userId', user.id);
            sessionStorage.setItem('userName', playerName);

            navigate(`/room/${code}`);

        } catch (err: any) {
            console.error(err);
            setError(err.message || 'Failed to join room');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="w-full max-w-md space-y-8 fade-in">
            <div className="flex items-center gap-4">
                <Button variant="ghost" onClick={() => navigate('/')} size="icon">
                    <ArrowLeft className="w-6 h-6" />
                </Button>
                <h2 className="text-3xl font-bold">Join Room</h2>
            </div>

            <form onSubmit={handleJoin} className="glass-card p-8 rounded-2xl space-y-6">
                <div className="space-y-2">
                    <label className="text-sm font-medium text-muted-foreground p-1">
                        Enter 6-Digit Code
                    </label>
                    <input
                        type="text"
                        maxLength={6}
                        value={code}
                        onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                        className="flex h-14 w-full rounded-md border border-input bg-background/50 px-3 py-2 text-3xl text-center tracking-[1em] ring-offset-background placeholder:text-muted-foreground/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 uppercase font-mono"
                        placeholder="000000"
                    />
                </div>

                {error && (
                    <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-md text-red-500 text-sm text-center">
                        {error}
                    </div>
                )}

                <Button
                    type="submit"
                    size="lg"
                    className="w-full text-lg"
                    disabled={code.length !== 6 || loading}
                >
                    {loading ? 'Joining...' : 'Join Room'}
                </Button>
            </form>
        </div>
    );
}
