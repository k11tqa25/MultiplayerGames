import { useState } from 'react';
import { useUser } from '../contexts/UserContext';
import { Edit2, Check, X } from 'lucide-react';
import { Button } from './ui/Button';

export function EditableName() {
    const { user, updateName } = useUser();
    const [isEditing, setIsEditing] = useState(false);
    const [tempName, setTempName] = useState(user?.name || '');

    const handleSave = () => {
        updateName(tempName);
        setIsEditing(false);
    };

    const handleCancel = () => {
        setTempName(user?.name || '');
        setIsEditing(false);
    };

    if (!user) return null;

    if (isEditing) {
        return (
            <div className="flex items-center gap-2 p-2 bg-white/5 rounded-lg border border-white/10">
                <input
                    autoFocus
                    value={tempName}
                    onChange={(e) => setTempName(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSave()}
                    className="bg-transparent border-none outline-none text-lg font-medium w-full"
                />
                <Button variant="ghost" size="icon" onClick={handleSave} className="h-8 w-8 text-green-500">
                    <Check className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="icon" onClick={handleCancel} className="h-8 w-8 text-red-500">
                    <X className="w-4 h-4" />
                </Button>
            </div>
        );
    }

    return (
        <div className="flex items-center gap-3 group px-4 py-2 hover:bg-white/5 rounded-xl transition-colors cursor-pointer" onClick={() => setIsEditing(true)}>
            <div className="flex flex-col">
                <span className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Your Identity</span>
                <span className="text-xl font-bold flex items-center gap-2">
                    {user.name}
                    <Edit2 className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity text-primary" />
                </span>
            </div>
        </div>
    );
}
