import { useNavigate } from 'react-router-dom';
import { Button } from '../../core/components/ui/Button';
import { Gamepad2, Users } from 'lucide-react';
import { EditableName } from '../../core/components/EditableName';

export default function Home() {
    const navigate = useNavigate();

    return (
        <div className="flex flex-col items-center gap-12 text-center fade-in">
            <div className="w-full flex justify-end">
                <EditableName />
            </div>
            <div className="space-y-4">
                <h1 className="text-6xl font-extrabold tracking-tight lg:text-8xl drop-shadow-2xl bg-gradient-to-r from-white to-white/60 bg-clip-text text-transparent">
                    GAME ARCADE
                </h1>
                <p className="text-xl text-muted-foreground max-w-lg mx-auto">
                    Create a room to play with friends or join an existing session.
                </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-6 w-full max-w-md">
                <Button
                    onClick={() => navigate('/create')}
                    size="lg"
                    className="flex-1 gap-2 text-xl"
                >
                    <Gamepad2 className="w-6 h-6" />
                    Create Room
                </Button>
                <Button
                    onClick={() => navigate('/join')}
                    size="lg"
                    variant="secondary"
                    className="flex-1 gap-2 text-xl glass"
                >
                    <Users className="w-6 h-6" />
                    Join Room
                </Button>
            </div>
        </div>
    );
}
