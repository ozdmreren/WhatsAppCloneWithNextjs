"use client";

import React, { createContext, useContext, useState, useEffect } from 'react';
import { db } from '../../firebase';
import { doc, setDoc, onSnapshot } from 'firebase/firestore';

interface UserContextType {
    username: string | null;
    setUsername: (name: string) => void;
    logout: () => Promise<void>;
    avatarUrl: string | null;
    uploadAvatar: (file: File) => Promise<void>;
    isLoaded: boolean;
}

const UserContext = createContext<UserContextType>({
    username: null,
    setUsername: () => { },
    logout: async () => { },
    avatarUrl: null,
    uploadAvatar: async () => { },
    isLoaded: false
});

export const UserProvider = ({ children }: { children: React.ReactNode }) => {
    const [username, setUsernameState] = useState<string | null>(null);
    const [avatarUrl, setAvatarUrlState] = useState<string | null>(null);
    const [isLoaded, setIsLoaded] = useState(false);

    useEffect(() => {
        const storedUsername = localStorage.getItem('wp_clone_username');
        if (storedUsername) setUsernameState(storedUsername);
        const cachedAvatar = localStorage.getItem('wp_clone_avatar');
        if (cachedAvatar) setAvatarUrlState(cachedAvatar);
        setIsLoaded(true);
    }, []);

    useEffect(() => {
        if (!username) return;
        const unsubscribe = onSnapshot(doc(db, 'users', username), (snap) => {
            const data = snap.data();
            if (data?.avatarUrl) {
                setAvatarUrlState(data.avatarUrl);
                localStorage.setItem('wp_clone_avatar', data.avatarUrl);
            }
        });
        return () => unsubscribe();
    }, [username]);

    const setUsername = (name: string) => {
        localStorage.setItem('wp_clone_username', name);
        setUsernameState(name);
    };
    
    const uploadAvatar = (file: File): Promise<void> => {
        return new Promise((resolve, reject) => {
            if (!username) { resolve(); return; }
            const img = new window.Image();
            const objectUrl = URL.createObjectURL(file);
            img.onload = async () => {
                URL.revokeObjectURL(objectUrl);
                const MAX = 256;
                const scale = Math.min(MAX / img.width, MAX / img.height, 1);
                const canvas = document.createElement('canvas');
                canvas.width = Math.round(img.width * scale);
                canvas.height = Math.round(img.height * scale);
                const ctx = canvas.getContext('2d');
                if (!ctx) { reject(new Error('Canvas not available')); return; }
                ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                const dataUrl = canvas.toDataURL('image/jpeg', 0.75);
                try {
                    await setDoc(doc(db, 'users', username!), { avatarUrl: dataUrl }, { merge: true });
                    setAvatarUrlState(dataUrl);
                    localStorage.setItem('wp_clone_avatar', dataUrl);
                    resolve();
                } catch (err) {
                    console.error('Avatar save failed:', err);
                    reject(err);
                }
            };
            img.onerror = () => reject(new Error('Image load failed'));
            img.src = objectUrl;
        });
    };

    const logout = async () => {
        if (username) {
            try {
                await setDoc(doc(db, "users", username), {
                    online: false,
                    lastSeen: new Date().toISOString()
                }, { merge: true });
            } catch (error) {
                console.error("Error updating offline status: ", error);
            }
        }
        localStorage.removeItem('wp_clone_username');
        localStorage.removeItem('wp_clone_avatar');
        setAvatarUrlState(null);
        setUsernameState(null);
    };

    return (
        <UserContext.Provider value={{ username, setUsername, logout, avatarUrl, uploadAvatar, isLoaded }}>
            {children}
        </UserContext.Provider>
    );
};

export const useUser = () => useContext(UserContext);
