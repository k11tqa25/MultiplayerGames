import { Outlet, useParams, useNavigate } from 'react-router-dom';
import { useRoom } from '../../core/hooks/useRoom';
import { Loader2, ArrowLeft } from 'lucide-react';
import { Button } from '../../core/components/ui/Button';

export default function RoomLayout() {
    const { code } = useParams();
    const navigate = useNavigate();
    const roomData = useRoom(code);
    const { isLoading, error, room } = roomData;

    // Handle Loading State globally for the room
    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-4">
                <Loader2 className="w-12 h-12 animate-spin text-primary" />
                <p className="text-muted-foreground animate-pulse">Connecting to room...</p>
            </div>
        );
    }

    // Handle Error/Not Found State globally
    if (error || !room) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-6 text-center">
                <div className="space-y-2">
                    <h2 className="text-3xl font-bold">Room not found</h2>
                    <p className="text-muted-foreground">The room code may be invalid or the session has ended.</p>
                </div>
                <Button onClick={() => navigate('/')} variant="outline" className="gap-2">
                    <ArrowLeft className="w-4 h-4" /> Back to Home
                </Button>
            </div>
        );
    }

    // Render child routes with room data context
    // We add a key to ensure components remount if the room changes entirely
    return <Outlet key={room.id} context={roomData} />;
}
