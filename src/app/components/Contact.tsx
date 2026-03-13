import React, { useState, useEffect } from 'react'
import Searchbar from './Searchbar'
import { ContactType } from '../page';
import { db } from '../../firebase';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { useUser } from '../context/UserContext';

type FilterType = 'All' | 'Unread' | 'Favorites' | 'Groups'

interface ContactProps {
    selectedContact: ContactType | null;
    onSelectContact: (contact: ContactType) => void;
}

const ContactItem = ({ contact, selectedContact, onSelectContact, username }: { contact: ContactType, selectedContact: ContactType | null, onSelectContact: (c: ContactType) => void, username: string | null }) => {
    const [unreadCount, setUnreadCount] = useState(0);
    const [lastMsg, setLastMsg] = useState({ text: contact.message || 'Sohbete başlamak için tıklayın...', time: contact.time || '' });

    useEffect(() => {
        if (!username || !contact.name) return;
        const users = [username, contact.name].sort();
        const chatId = `${users[0]}_${users[1]}`;
        const messagesRef = collection(db, 'chats', chatId, 'messages');

        const unsubscribe = onSnapshot(messagesRef, (snapshot) => {
            let unread = 0;
            let latestMs = 0;
            let latestText = contact.message || 'Sohbete başlamak için tıklayın...';
            let latestTime = contact.time || '';

            snapshot.forEach(doc => {
                const data = doc.data();

                if (data.sender === contact.name && data.status !== 'read') {
                    unread++;
                }

                if (data.createdAt) {
                    const timeMs = data.createdAt.toMillis();
                    if (timeMs > latestMs) {
                        latestMs = timeMs;
                        latestText = data.text;
                        latestTime = new Date(timeMs).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
                    }
                }
            });

            setUnreadCount(unread);
            if (latestMs > 0) {
                setLastMsg({ text: latestText, time: latestTime });
            }
        });

        return () => unsubscribe();
    }, [username, contact.name]);

    return (
        <div
            onClick={() => onSelectContact(contact)}
            style={{ marginLeft: '0.75rem', marginRight: '0.75rem', marginTop: '0.250rem' }}
            className={`flex items-center px-3 py-2 cursor-pointer transition-colors rounded-xl ${selectedContact?.id === contact.id
                ? 'bg-[#f0f2f5]'
                : 'hover:bg-[#f5f6f6]'
                }`}
        >
            {/* Avatar */}
            <div className="relative mr-3 flex-shrink-0">
                {contact.avatar ? (
                    <img src={contact.avatar} alt={contact.name} className="w-12 h-12 rounded-full object-cover" />
                ) : (
                    <div className="w-12 h-12 rounded-full bg-[#dfe5e7] flex items-center justify-center">
                        <span className="text-[#8696a0] text-lg font-semibold uppercase">
                            {contact.name.charAt(0)}
                        </span>
                    </div>
                )}
                {contact.online && (
                    <span className="absolute bottom-0 right-0 w-3 h-3 bg-[#25d366] rounded-full border-2 border-white" />
                )}
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0  py-2 px-2">
                <div className="flex justify-between items-center mb-0.5">
                    <h3 className="font-semibold text-[#111b21] text-[15px] truncate">{contact.name}</h3>
                    <span className={`text-xs flex-shrink-0 ml-2 ${unreadCount > 0 ? 'text-[#25d366]' : 'text-[#8696a0]'}`}>
                        {lastMsg.time}
                    </span>
                </div>
                <div className="flex justify-between items-center gap-2">
                    <p className={`text-sm truncate pr-2 ${unreadCount > 0 ? 'text-[#111b21] font-medium' : 'text-[#8696a0]'}`}>
                        {lastMsg.text}
                    </p>
                    {unreadCount > 0 && (
                        <span className="flex-shrink-0 bg-[#25d366] text-white text-xs font-semibold rounded-full min-w-[20px] h-5 px-1.5 flex items-center justify-center">
                            {unreadCount}
                        </span>
                    )}
                </div>
            </div>
        </div>
    );
};

const Contact = ({ selectedContact, onSelectContact }: ContactProps) => {
    const [activeFilter, setActiveFilter] = useState<FilterType>('All')
    const [contacts, setContacts] = useState<ContactType[]>([])
    const [searchQuery, setSearchQuery] = useState('')
    const { username } = useUser()

    useEffect(() => {
        if (!username) return;

        const q = query(collection(db, 'users'), where('name', '!=', username));

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const usersData: ContactType[] = [];
            snapshot.forEach((doc) => {
                const data = doc.data();
                usersData.push({
                    id: doc.id,
                    name: data.name,
                    online: data.online || false,
                    lastSeen: data.lastSeen,
                    time: data.lastSeen ? new Date(data.lastSeen).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }) : '',
                    unread: 0,
                    message: 'Sohbete başlamak için tıklayın...',
                    avatar: data.avatarUrl || undefined
                });
            });
            setContacts(usersData);
        });

        return () => unsubscribe();
    }, [username]);

    const filters: FilterType[] = ['All', 'Unread', 'Favorites', 'Groups']
    const filterLabels: Record<FilterType, string> = {
        All: 'Tümü',
        Unread: 'Okunmamış',
        Favorites: 'Favoriler',
        Groups: 'Gruplar'
    }

    return (
        <div className="w-[400px] bg-white border-r border-[#e9edef] flex flex-col h-screen flex-shrink-0">
            {/* Header */}
            <header className="flex justify-between items-center px-4 py-3 bg-[#f0f2f5]">
                <div className="flex items-center justify-center cursor-pointer">
                    <svg viewBox="0 0 104 28" height="28" width="104" preserveAspectRatio="xMidYMid meet" fill="none"><title>wa-wordmark-refreshed</title><path d="m13.07 21.343-2.681-10.767h-.045L7.708 21.343H4.186L0 5.523h2.981L5.84 17.621h.05L8.973 5.523h2.828l2.997 12.098h.019L17.86 5.523h2.915l-4.252 15.82h-3.456zm21.602-9.771q.486-.732 1.24-1.173a5.4 5.4 0 0 1 1.696-.632c.626-.125 1.079-.188 1.713-.188q.863 0 1.749.122c.59.081.965.24 1.453.476q.729.356 1.194.987.466.63.466 1.672v5.96q0 .778.09 1.484.086.71.31 1.063H41.56a4 4 0 0 1-.144-.543 5 5 0 0 1-.078-.565 4.1 4.1 0 0 1-1.773 1.088 7.1 7.1 0 0 1-2.08.309c-.547 0-.891-.066-1.364-.2a3.5 3.5 0 0 1-1.24-.622 2.9 2.9 0 0 1-.83-1.064q-.3-.642-.3-1.529 0-.975.342-1.606.344-.632.886-1.01.544-.377 1.241-.563c.465-.126.769-.225 1.241-.3q.71-.108 1.395-.178c.458-.043 1.03-.109 1.384-.198q.532-.132.84-.389.31-.254.288-.742 0-.507-.167-.808-.165-.3-.443-.466c-.185-.11-.565-.183-.808-.221a5 5 0 0 0-.786-.055c-.622 0-1.246.132-1.6.398q-.532.4-.622 1.33h-2.827q.066-1.107.553-1.839zm6.034 4.442a5 5 0 0 1-.643.167q-.342.065-.72.111t-.752.11c-.236.045-.635.105-.863.178a2.1 2.1 0 0 0-.598.299q-.256.19-.41.476-.154.287-.155.732c0 .296.053.515.155.707a1.2 1.2 0 0 0 .422.455q.264.166.62.23.355.069.73.069c.621 0 1.43-.104 1.77-.311q.508-.31.753-.742.244-.43.3-.876.056-.44.056-.709v-1.173c-.134.119-.465.21-.663.276zm32.818-.899L71.26 8.523h-.076l-2.337 6.587 4.679.005zm-.816-9.592 5.913 15.82h-2.955l-1.43-4.215h-6.098l-1.482 4.215h-2.909l5.98-15.82zM86.179 18.97q.522-.308.842-.807.32-.498.455-1.164.13-.665.13-1.35.001-.686-.143-1.353a3.6 3.6 0 0 0-.476-1.185 2.64 2.64 0 0 0-.853-.841q-.52-.323-1.275-.323c-.502 0-.948.11-1.293.323q-.523.32-.843.83a3.5 3.5 0 0 0-.455 1.174q-.133.664-.132 1.374c0 .474.046.907.144 1.35q.144.664.464 1.163.323.5.853.808.532.31 1.284.311c.502 0 .949-.104 1.294-.31zm-4.074-9.082v1.463h.044q.575-.93 1.461-1.352c.59-.281 1.075-.42 1.784-.42.9 0 1.508.169 2.16.509q.975.509 1.616 1.352t.953 1.96q.309 1.12.31 2.338-.001 1.152-.31 2.217a5.7 5.7 0 0 1-.942 1.882 4.65 4.65 0 0 1-1.573 1.307c-.628.324-1.197.488-2.038.488-.709 0-1.198-.146-1.794-.433a3.7 3.7 0 0 1-1.475-1.273h-.043v5.43h-2.827V9.89h2.67zm16.278 9.082a2.5 2.5 0 0 0 .843-.807q.32-.498.454-1.164.131-.665.131-1.35a6.3 6.3 0 0 0-.144-1.353 3.6 3.6 0 0 0-.475-1.185 2.64 2.64 0 0 0-.853-.841q-.52-.323-1.275-.323c-.502 0-.948.11-1.293.323q-.524.32-.844.83a3.5 3.5 0 0 0-.454 1.174q-.133.664-.132 1.374c0 .474.046.907.144 1.35q.144.664.464 1.163.323.5.853.808.531.31 1.284.311c.502 0 .948-.104 1.294-.31zM94.31 9.889v1.463h.044q.575-.93 1.461-1.352c.59-.281 1.074-.42 1.783-.42.901 0 1.509.169 2.16.509q.976.509 1.616 1.352.642.843.954 1.96.308 1.12.309 2.338 0 1.152-.309 2.217a5.7 5.7 0 0 1-.942 1.882 4.64 4.64 0 0 1-1.573 1.307c-.628.324-1.197.488-2.038.488-.709 0-1.198-.146-1.795-.433a3.7 3.7 0 0 1-1.474-1.273h-.043v5.43h-2.828V9.89h2.671zm-38.355 8.705q.21.367.544.598.33.233.765.344c.287.074.874.11 1.185.11.221 0 .495-.026.74-.077.243-.051.587-.132.788-.243q.3-.165.498-.443c.133-.185.198-.444.198-.725 0-.428-.436-.898-1.064-1.134q-.94-.356-2.626-.709a15 15 0 0 1-1.339-.367 4.5 4.5 0 0 1-1.163-.553 2.7 2.7 0 0 1-.819-.865q-.31-.52-.31-1.274 0-1.107.433-1.816a3.2 3.2 0 0 1 1.142-1.119 5 5 0 0 1 1.595-.577 8.2 8.2 0 0 1 1.65-.165c.622 0 1.055.058 1.639.177a4.8 4.8 0 0 1 1.561.598q.687.421 1.14 1.117.456.699.542 1.762h-2.659c-.043-.605-.272-1.08-.686-1.292-.414-.215-1.046-.344-1.608-.344-.176 0-.664.04-.862.068s-.43.086-.6.158q-.255.112-.433.322c-.119.141-.177.392-.177.629q-.001.42.31.685.309.268.807.433.499.166 1.142.3c.428.089 1.167.295 1.608.4.458.104.739.227 1.175.375q.652.223 1.164.588.509.367.82.909.309.541.309 1.34 0 1.13-.453 1.896-.455.765-1.185 1.23c-.488.31-.88.39-1.508.515a10 10 0 0 1-1.917.188 8 8 0 0 1-1.781-.2 5.2 5.2 0 0 1-1.696-.664q-.742-.465-1.218-1.23c-.319-.509-.49-1.148-.522-1.917h2.66c0 .34.07.73.21.974zm-3.751-8.698v1.939H49.9v6.002q0 .799.264 1.064.266.266 1.064.267.266-.001.51-.023t.465-.067v2.273a7 7 0 0 1-.885.089q-.488.02-.954.021c-.486 0-.95-.033-1.383-.099a2.07 2.07 0 0 1-.998-.396 1.9 1.9 0 0 1-.635-.82 3.5 3.5 0 0 1-.274-1.396v-6.923H45.17V9.888h1.904V6.454l2.828.008v3.434zM24.65 5.523v5.902h.065c.398-.664 1.03-1.17 1.65-1.472.621-.305 1.27-.376 1.86-.376.841 0 1.202.114 1.74.342q.81.344 1.273.954.466.61.654 1.484.189.877.189 1.939v7.045h-2.815v-6.47q.001-1.419-.442-2.116c-.296-.466-.822-.81-1.572-.864-.967-.07-1.643.324-2.026.833-.385.51-.577 1.444-.577 2.611v6.004h-2.828V5.523z" fill="currentColor" className="fill-green-500"></path></svg>
                </div>
                <div className="flex items-center gap-1">
                    <button className="p-2 rounded-full hover:bg-[#d9dbdb] transition-colors">
                        <svg viewBox="0 0 24 24" height="20" width="20" fill="none">
                            <path d="M9.53277 12.9911H11.5086V14.9671C11.5086 15.3999 11.7634 15.8175 12.1762 15.9488C12.8608 16.1661 13.4909 15.6613 13.4909 15.009V12.9911H15.4672C15.9005 12.9911 16.3181 12.7358 16.449 12.3226C16.6659 11.6381 16.1606 11.0089 15.5086 11.0089H13.4909V9.03332C13.4909 8.60007 13.2361 8.18252 12.8233 8.05119C12.1391 7.83391 11.5086 8.33872 11.5086 8.991V11.0089H9.49088C8.83941 11.0089 8.33411 11.6381 8.55097 12.3226C8.68144 12.7358 9.09947 12.9911 9.53277 12.9911Z" fill="#54656f" />
                            <path fillRule="evenodd" clipRule="evenodd" d="M0.944298 5.52617L2.99998 8.84848V17.3333C2.99998 18.8061 4.19389 20 5.66665 20H19.3333C20.8061 20 22 18.8061 22 17.3333V6.66667C22 5.19391 20.8061 4 19.3333 4H1.79468C1.01126 4 0.532088 4.85997 0.944298 5.52617ZM4.99998 8.27977V17.3333C4.99998 17.7015 5.29845 18 5.66665 18H19.3333C19.7015 18 20 17.7015 20 17.3333V6.66667C20 6.29848 19.7015 6 19.3333 6H3.58937L4.99998 8.27977Z" fill="#54656f" />
                        </svg>
                    </button>
                    <button className="p-2 rounded-full hover:bg-[#d9dbdb] transition-colors">
                        <svg viewBox="0 0 24 24" height="20" width="20">
                            <path d="M12 20C11.45 20 10.9792 19.8042 10.5875 19.4125C10.1958 19.0208 10 18.55 10 18C10 17.45 10.1958 16.9792 10.5875 16.5875C10.9792 16.1958 11.45 16 12 16C12.55 16 13.0208 16.1958 13.4125 16.5875C13.8042 16.9792 14 17.45 14 18C14 18.55 13.8042 19.0208 13.4125 19.4125C13.0208 19.8042 12.55 20 12 20ZM12 14C11.45 14 10.9792 13.8042 10.5875 13.4125C10.1958 13.0208 10 12.55 10 12C10 11.45 10.1958 10.9792 10.5875 10.5875C10.9792 10.1958 11.45 10 12 10C12.55 10 13.0208 10.1958 13.4125 10.5875C13.8042 10.9792 14 11.45 14 12C14 12.55 13.8042 13.0208 13.4125 13.4125C13.0208 13.8042 12.55 14 12 14ZM12 8C11.45 8 10.9792 7.80417 10.5875 7.4125C10.1958 7.02083 10 6.55 10 6C10 5.45 10.1958 4.97917 10.5875 4.5875C10.9792 4.19583 11.45 4 12 4C12.55 4 13.0208 4.19583 13.4125 4.5875C13.8042 4.97917 14 5.45 14 6C14 6.55 13.8042 7.02083 13.4125 7.4125C13.0208 7.80417 12.55 8 12 8Z" fill="#54656f" />
                        </svg>
                    </button>
                </div>
            </header>

            {/* Searchbar */}
            <Searchbar onSearch={setSearchQuery} />

            {/* Filter Tabs */}
            <div className="flex gap-2 px-3 pb-2 overflow-x-auto">
                {filters.map((filter) => (
                    <button
                        key={filter}
                        onClick={() => setActiveFilter(filter)}
                        className={`flex-shrink-0 px-4 py-1.5 rounded-full text-sm font-medium transition-all ${activeFilter === filter
                            ? 'bg-[#d9fdd3] text-[#008069]'
                            : 'bg-[#f0f2f5] text-[#54656f] hover:bg-[#e9edef]'
                            }`}
                    >
                        {filterLabels[filter]}
                    </button>
                ))}
            </div>

            {/* Contact List */}
            <div className="flex-1 overflow-y-auto">
                {searchQuery && (
                    <div className="px-4 py-1.5 text-xs text-[#8696a0]">
                        &quot;{searchQuery}&quot; için sonuçlar
                    </div>
                )}
                {(() => {
                    const filtered = searchQuery
                        ? contacts.filter(c => c.name.toLowerCase().includes(searchQuery.toLowerCase()))
                        : contacts;
                    if (filtered.length === 0) return (
                        <div className="text-center py-6 text-[#8696a0] text-sm">
                            {searchQuery ? `"${searchQuery}" bulunamadı.` : 'Henüz başka bir kullanıcı bulunamadı.'}
                        </div>
                    );
                    return filtered.map((contact) => (
                        <ContactItem
                            key={contact.id}
                            contact={contact}
                            selectedContact={selectedContact}
                            onSelectContact={onSelectContact}
                            username={username}
                        />
                    ));
                })()}
            </div>
        </div>
    )
}

export default Contact