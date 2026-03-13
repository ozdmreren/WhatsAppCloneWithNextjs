"use client";

import React, { useState } from 'react';
import { useUser } from '../context/UserContext';
import { db } from '../../firebase';
import { doc, setDoc } from 'firebase/firestore';

const UsernameModal = () => {
    const { username, setUsername, isLoaded } = useUser();
    const [inputValue, setInputValue] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    if (!isLoaded || username) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const trimmedName = inputValue.trim();
        if (trimmedName) {
            setIsLoading(true);
            try {
                const savePromise = setDoc(doc(db, "users", trimmedName), {
                    name: trimmedName,
                    online: true,
                    lastSeen: new Date().toISOString()
                }, { merge: true });

                const timeoutPromise = new Promise((_, reject) =>
                    setTimeout(() => reject(new Error('Kayıt işlemi çok uzun sürdü, yerel olarak devam ediliyor.')), 3000)
                );

                await Promise.race([savePromise, timeoutPromise]);

            } catch (error) {
                console.warn("Veritabanı kayıt hatası (reklam engelleyici veya internet sorunu olabilir), yine de giriş yapılıyor: ", error);
            } finally {
                setIsLoading(false);
                setUsername(trimmedName);
            }
        }
    };

    return (
        <div className="fixed inset-0 bg-[#f0f2f5] z-50 flex flex-col items-center justify-center p-4">
            <div className="bg-white rounded-lg shadow-lg max-w-md w-full p-8 flex flex-col items-center text-center">
                {/* WhatsApp logo */}
                <div className="w-16 h-16 rounded-full bg-[#25d366] flex items-center justify-center mb-6">
                    <svg viewBox="0 0 24 24" height="32" width="32" fill="white">
                        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />
                        <path d="M12 0C5.373 0 0 5.373 0 12c0 2.127.558 4.122 1.532 5.854L.054 23.5l5.823-1.528A11.94 11.94 0 0 0 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.818a9.818 9.818 0 0 1-5.006-1.368l-.359-.213-3.724.977.995-3.634-.234-.373A9.818 9.818 0 1 1 12 21.818z" />
                    </svg>
                </div>

                <h2 className="text-[#41525d] text-2xl font-light mb-2">WhatsApp Web'e Hoş Geldiniz</h2>
                <p className="text-[#8696a0] text-sm mb-6">Devam etmek için lütfen bir kullanıcı adı girin.</p>

                <form onSubmit={handleSubmit} className="w-full">
                    <input
                        type="text"
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        placeholder="Kullanıcı adınız"
                        className="w-full px-4 py-3 rounded-lg border border-[#e9edef] focus:outline-none focus:border-[#00a884] focus:ring-1 focus:ring-[#00a884] mb-4 text-[#111b21]"
                        autoFocus
                    />
                    <button
                        type="submit"
                        disabled={!inputValue.trim() || isLoading}
                        className="w-full bg-[#00a884] hover:bg-[#008069] text-white font-medium py-3 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isLoading ? 'Kaydediliyor...' : 'Devam Et'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default UsernameModal;
