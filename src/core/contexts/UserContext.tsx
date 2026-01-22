import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

interface User {
    id: string;
    name: string;
}

interface UserContextType {
    user: User | null;
    updateName: (name: string) => void;
    isLoading: boolean;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

import { generateRandomName } from '../utils/nameGenerator';

export const UserProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        async function initUser() {
            try {
                let { data: { session } } = await supabase.auth.getSession();
                let authUser = session?.user;

                if (!authUser) {
                    const { data, error } = await supabase.auth.signInAnonymously();
                    if (error) throw error;
                    authUser = data.user!;
                }

                const storedName = localStorage.getItem('game_user_name');
                const finalName = storedName || generateRandomName();

                if (!storedName) {
                    localStorage.setItem('game_user_name', finalName);
                }

                setUser({ id: authUser.id, name: finalName });
            } catch (err) {
                console.error('Failed to initialize user:', err);
            } finally {
                setIsLoading(false);
            }
        }

        initUser();
    }, []);

    const updateName = (newName: string) => {
        const trimmed = newName.trim();
        if (!trimmed) return;
        localStorage.setItem('game_user_name', trimmed);
        setUser(prev => prev ? { ...prev, name: trimmed } : null);
    };

    return (
        <UserContext.Provider value={{ user, updateName, isLoading }}>
            {children}
        </UserContext.Provider>
    );
};

export const useUser = () => {
    const context = useContext(UserContext);
    if (context === undefined) {
        throw new Error('useUser must be used within a UserProvider');
    }
    return context;
};
