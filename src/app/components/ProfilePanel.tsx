"use client";

import React, { useRef, useState } from 'react';
import { useUser } from '../context/UserContext';

interface ProfilePanelProps {
    isOpen: boolean;
    onClose: () => void;
}

const ProfilePanel = ({ isOpen, onClose }: ProfilePanelProps) => {
    const { username, avatarUrl, uploadAvatar } = useUser();
    const [isEditingName, setIsEditingName] = useState(false);
    const [displayName, setDisplayName] = useState(username || '');
    const [copied, setCopied] = useState(false);
    const [uploading, setUploading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const phone = '+90 --- --- -- --';

    const handleCopyPhone = () => {
        navigator.clipboard.writeText(phone);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
    };

    const handleAvatarClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setUploading(true);
        await uploadAvatar(file);
        setUploading(false);
        e.target.value = '';
    };

    const avatarClass = (size: 'lg' | 'xl') =>
        size === 'xl'
            ? 'w-40 h-40 rounded-full object-cover shadow-md'
            : 'w-32 h-32 rounded-full object-cover shadow-md';

    const AvatarDisplay = ({ size }: { size: 'lg' | 'xl' }) =>
        avatarUrl ? (
            <img src={avatarUrl} alt="avatar" className={avatarClass(size)} />
        ) : (
            <div className={`${size === 'xl' ? 'w-40 h-40 text-7xl' : 'w-32 h-32 text-6xl'} rounded-full bg-[#dfe5e7] flex items-center justify-center text-[#8696a0] font-light uppercase shadow-md`}>
                {(displayName || username || '?').charAt(0)}
            </div>
        );

    return (
        <>
            <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
            {isOpen && <div className="fixed inset-0 z-20" onClick={onClose} />}
            <div className={`absolute top-0 left-[64px] h-full z-30 flex transition-all duration-300 ease-in-out ${isOpen ? 'right-0' : 'right-full'}`} style={isOpen ? {} : { width: 0, overflow: 'hidden' }}>

                {/* Left Info Panel */}
                <div className="w-[350px] bg-[#f0f2f5] h-full flex flex-col flex-shrink-0 overflow-hidden border-r border-[#e9edef]">
                    <div className="flex items-end px-5 py-4 text-black flex-shrink-0">
                        <h1 className="text-2xl pb-0.5">Profile</h1>
                    </div>

                    <div className="flex-1 overflow-y-auto">
                        {/* Clickable Avatar */}
                        <div className="flex justify-center py-8">
                            <div onClick={handleAvatarClick} className="cursor-pointer relative group" title="Fotoğraf değiştir">
                                <AvatarDisplay size="lg" />
                                <div className="absolute inset-0 bg-black bg-opacity-40 rounded-full hidden group-hover:flex flex-col items-center justify-center gap-1">
                                    {uploading ? (
                                        <svg className="animate-spin" viewBox="0 0 24 24" height="32" width="32" fill="white">
                                            <path d="M12 4V2A10 10 0 0 0 2 12h2a8 8 0 0 1 8-8z" />
                                        </svg>
                                    ) : (
                                        <>
                                            <svg viewBox="0 0 24 24" height="28" width="28" fill="white">
                                                <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z" />
                                            </svg>
                                            <span className="text-white text-[10px] font-medium tracking-wide">FOTOĞRAF</span>
                                            <span className="text-white text-[10px] tracking-wide">DEĞİŞTİR</span>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Name */}
                        <div className="px-5 py-4 mb-2">
                            <p className="text-xs text-[#008069] mb-1">İsminiz</p>
                            {isEditingName ? (
                                <div className="flex items-center gap-2 border-b-2 border-[#008069] pb-1">
                                    <input
                                        autoFocus
                                        value={displayName}
                                        onChange={(e) => setDisplayName(e.target.value)}
                                        onBlur={() => setIsEditingName(false)}
                                        onKeyDown={(e) => e.key === 'Enter' && setIsEditingName(false)}
                                        className="flex-1 outline-none text-[#111b21] text-[17px] bg-transparent"
                                    />
                                </div>
                            ) : (
                                <div className="flex items-center justify-between">
                                    <span className="text-[#111b21] text-[17px]">{displayName || username}</span>
                                    <button onClick={() => setIsEditingName(true)} className="text-[#54656f] hover:text-[#111b21] transition-colors p-1">
                                        <svg viewBox="0 0 24 24" height="20" width="20" fill="currentColor">
                                            <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" />
                                        </svg>
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* Phone */}
                        <div className="px-5 py-4">
                            <p className="text-xs text-[#008069] mb-1">Telefon</p>
                            <div className="flex items-center gap-3">
                                <svg viewBox="0 0 24 24" height="18" width="18" fill="#54656f">
                                    <path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z" />
                                </svg>
                                <span className="flex-1 text-[#111b21] text-[15px]">{phone}</span>
                                <button onClick={handleCopyPhone} title="Kopyala" className="text-[#54656f] hover:text-[#111b21] transition-colors p-1">
                                    {copied ? (
                                        <svg viewBox="0 0 24 24" height="18" width="18" fill="#25d366">
                                            <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
                                        </svg>
                                    ) : (
                                        <svg viewBox="0 0 24 24" height="18" width="18" fill="currentColor">
                                            <path d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z" />
                                        </svg>
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Preview Panel */}
                <div className="flex-1 bg-[#f0f2f5] flex flex-col items-center justify-center">
                    <div className="flex flex-col items-center gap-5">
                        <AvatarDisplay size="xl" />
                        <span className="text-[#54656f] text-lg font-light tracking-wider">Profile</span>
                    </div>
                </div>
            </div>
        </>
    );
};

export default ProfilePanel;
