'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, Role } from './types';
import { db } from './db';

type AuthContextType = {
    user: User | null;
    login: (role: Role, identifier: string, password?: string) => void;
    logout: () => void;
    isLoading: boolean;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        // Simple mock persistence
        const savedUserId = localStorage.getItem('mockUserId');
        if (savedUserId) {
            const foundUser = db.users.find(u => u.id === savedUserId);
            if (foundUser) setUser(foundUser);
        }
        setIsLoading(false);
    }, []);

    const login = (role: Role, identifier: string, password?: string) => {
        let foundUser;
        if (role === 'student') {
            foundUser = db.users.find(u => u.role === 'student' && u.enrollment_no?.toLowerCase() === identifier.toLowerCase());
        } else {
            foundUser = db.users.find(u => u.role === role && u.unique_id?.toLowerCase() === identifier.toLowerCase());
            // Fallback for legacy email auth just in case during mock transition
            if (!foundUser) foundUser = db.users.find(u => u.role === role && u.email?.toLowerCase() === identifier.toLowerCase());
        }

        if (foundUser) {
            if (password && foundUser.password && foundUser.password !== password) {
                throw new Error("Invalid password");
            }
            setUser(foundUser);
            localStorage.setItem('mockUserId', foundUser.id);
        } else {
            throw new Error(`User not found for role ${role} with identifier ${identifier}. Try dataset demo accounts like 1 (student), 11 (mentor).`);
        }
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem('mockUserId');
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, isLoading }}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) throw new Error('useAuth must be used within an AuthProvider');
    return context;
};
