"use client";

import React, { useState, useRef, useEffect } from 'react';
import { ContactType } from '../page';
import { useUser } from '../context/UserContext';
import { db } from '../../firebase';
import { collection, addDoc, query, orderBy, onSnapshot, serverTimestamp, doc, updateDoc } from 'firebase/firestore';

interface Message {
  id: string;
  text: string;
  sender: string;
  time: string;
  status: 'sent' | 'delivered' | 'read';
  createdAt: any;
}

interface MessageAreaProps {
  selectedContact: ContactType | null;
}

const MessageArea: React.FC<MessageAreaProps> = ({ selectedContact }) => {
  const { username } = useUser();
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [currentContact, setCurrentContact] = useState<ContactType | null>(selectedContact);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    setCurrentContact(selectedContact);
  }, [selectedContact]);

  useEffect(() => {
    if (!selectedContact?.id) return;

    const unsubscribe = onSnapshot(doc(db, 'users', selectedContact.id), (snap) => {
      const data = snap.data();
      if (data) {
        setCurrentContact({
          ...selectedContact,
          avatar: data.avatarUrl || undefined,
          online: data.online || false,
          lastSeen: data.lastSeen,
        });
      }
    });

    return () => unsubscribe();
  }, [selectedContact?.id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (!selectedContact || !username) {
      setMessages([]);
      return;
    }

    const users = [username, selectedContact.name].sort();
    const chatId = `${users[0]}_${users[1]}`;
    const messagesRef = collection(db, 'chats', chatId, 'messages');
    const q = query(messagesRef, orderBy('createdAt', 'asc'));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetchedMessages: Message[] = [];

      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        fetchedMessages.push({
          id: docSnap.id,
          text: data.text,
          sender: data.sender,
          time: data.createdAt ? new Date(data.createdAt.toDate()).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }) : new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }),
          status: data.status || 'delivered',
          createdAt: data.createdAt
        });

        // Eğer mesaj bana geldiyse ve henüz okundu değilse, okundu olarak işaretle
        if (data.sender === selectedContact.name && data.status !== 'read') {
          updateDoc(doc(db, 'chats', chatId, 'messages', docSnap.id), {
            status: 'read'
          }).catch(err => console.error("Error updating read status: ", err));
        }
      });

      setMessages(fetchedMessages);
    });

    return () => unsubscribe();
  }, [selectedContact, username]);

  const handleSend = async () => {
    if (!newMessage.trim() || !selectedContact || !username) return;

    const messageText = newMessage.trim();
    setNewMessage('');

    const users = [username, selectedContact.name].sort();
    const chatId = `${users[0]}_${users[1]}`;
    const messagesRef = collection(db, 'chats', chatId, 'messages');

    try {
      await addDoc(messagesRef, {
        text: messageText,
        sender: username,
        status: 'delivered',
        createdAt: serverTimestamp()
      });
    } catch (error) {
      console.error("Mesaj gönderilirken hata oluştu:", error);
    }
  };

  if (!selectedContact) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-[#f0f2f5]">
        <div className="flex flex-col items-center gap-4 text-center max-w-sm">
          {/* WhatsApp logo */}
          <div className="w-20 h-20 rounded-full bg-[#25d366] flex items-center justify-center mb-2">
            <svg viewBox="0 0 24 24" height="44" width="44" fill="white">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />
              <path d="M12 0C5.373 0 0 5.373 0 12c0 2.127.558 4.122 1.532 5.854L.054 23.5l5.823-1.528A11.94 11.94 0 0 0 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.818a9.818 9.818 0 0 1-5.006-1.368l-.359-.213-3.724.977.995-3.634-.234-.373A9.818 9.818 0 1 1 12 21.818z" />
            </svg>
          </div>
          <h2 className="text-[#41525d] text-2xl font-light">Hoş Geldin,{username}</h2>
          <p className="text-[#8696a0] text-sm leading-relaxed">
            Soldan bir sohbet seçerek mesajlaşmaya başlayabilirsin.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-[#efeae2] bg-[url('/images/wp-default-light-background.png')] bg-cover">
      {/* Chat Header */}
      <div className="px-4 py-2.5 bg-[#f0f2f5] border-b border-[#e9edef] flex items-center gap-3">
        <div className="relative flex-shrink-0">
          {currentContact?.avatar ? (
            <img
              src={currentContact.avatar}
              alt={currentContact.name}
              className="w-10 h-10 rounded-full object-cover"
            />
          ) : (
            <div className="w-10 h-10 rounded-full bg-[#dfe5e7] flex items-center justify-center">
              <span className="text-[#8696a0] font-semibold uppercase">
                {currentContact?.name?.charAt(0) || '?'}
              </span>
            </div>
          )}
          {currentContact?.online && (
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-[#25d366] rounded-full border-2 border-[#f0f2f5]" />
          )}
        </div>
        <div className="flex-1">
          <h2 className="text-[#111b21] font-semibold text-[15px]">{currentContact?.name}</h2>
          <p className="text-xs text-[#8696a0]">
            {currentContact?.online ? 'çevrimiçi' : (currentContact?.lastSeen ? `son görülme ${currentContact?.time || ''}` : 'çevrimdışı')}
          </p>
        </div>
        <div className="flex items-center gap-1">
          <button className="p-2 rounded-full hover:bg-[#d9dbdb] transition-colors">
            <svg viewBox="0 0 24 24" height="20" width="20" fill="none"><path d="M15.9 14.3H15l-.3-.3c1-1.1 1.6-2.7 1.6-4.3 0-3.7-3-6.7-6.7-6.7S3 6 3 9.7s3 6.7 6.7 6.7c1.6 0 3.2-.6 4.3-1.6l.3.3v.8l5.1 5.1 1.5-1.5-5-5.2zm-6.2 0C7.1 14.3 5 12.2 5 9.7s2.1-4.6 4.7-4.6 4.7 2.1 4.7 4.6-2.2 4.6-4.7 4.6z" fill="#54656f" /></svg>
          </button>
          <button className="p-2 rounded-full hover:bg-[#d9dbdb] transition-colors">
            <svg viewBox="0 0 24 24" height="20" width="20"><path d="M12 20C11.45 20 10.9792 19.8042 10.5875 19.4125C10.1958 19.0208 10 18.55 10 18C10 17.45 10.1958 16.9792 10.5875 16.5875C10.9792 16.1958 11.45 16 12 16C12.55 16 13.0208 16.1958 13.4125 16.5875C13.8042 16.9792 14 17.45 14 18C14 18.55 13.8042 19.0208 13.4125 19.4125C13.0208 19.8042 12.55 20 12 20ZM12 14C11.45 14 10.9792 13.8042 10.5875 13.4125C10.1958 13.0208 10 12.55 10 12C10 11.45 10.1958 10.9792 10.5875 10.5875C10.9792 10.1958 11.45 10 12 10C12.55 10 13.0208 10.1958 13.4125 10.5875C13.8042 10.9792 14 11.45 14 12C14 12.55 13.8042 13.0208 13.4125 13.4125C13.0208 13.8042 12.55 14 12 14ZM12 8C11.45 8 10.9792 7.80417 10.5875 7.4125C10.1958 7.02083 10 6.55 10 6C10 5.45 10.1958 4.97917 10.5875 4.5875C10.9792 4.19583 11.45 4 12 4C12.55 4 13.0208 4.19583 13.4125 4.5875C13.8042 4.97917 14 5.45 14 6C14 6.55 13.8042 7.02083 13.4125 7.4125C13.0208 7.80417 12.55 8 12 8Z" fill="#54656f" /></svg>
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-16 py-4 flex flex-col gap-1">
        {messages.map((message) => {
          const isMe = message.sender === username;
          const isRead = message.status === 'read';

          return (
            <div
              key={message.id}
              className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`relative max-w-[65%] px-3 py-2 rounded-lg shadow-sm ${isMe
                  ? 'bg-[#d9fdd3] rounded-tr-none'
                  : 'bg-white rounded-tl-none'
                  }`}
              >
                <p className="text-[#111b21] text-sm leading-relaxed pr-16 break-words">{message.text}</p>
                <span className="absolute bottom-1.5 right-2 text-[10px] text-[#8696a0] flex items-center gap-1">
                  {message.time}
                  {isMe && (
                    <span className={`inline-block ml-0.5 ${isRead ? 'text-[#53bdeb]' : 'text-[#8696a0]'}`}>
                      <svg viewBox="0 0 16 15" width="16" height="15" fill="currentColor">
                        <path d="M15.01 3.316l-.478-.372a.365.365 0 0 0-.51.063L8.666 9.88a.32.32 0 0 1-.484.032l-.358-.325a.32.32 0 0 0-.484.032l-.378.48a.418.418 0 0 0 .036.54l1.32 1.267c.143.14.361.125.484-.033l6.272-8.048a.366.366 0 0 0-.064-.51z" />
                        <path d="M11.603 3.316l-.478-.372a.365.365 0 0 0-.51.063L5.259 9.88a.32.32 0 0 1-.484.032l-2.072-1.88a.32.32 0 0 0-.484.032l-.378.48a.418.418 0 0 0 .036.54l2.844 2.732c.143.14.361.125.484-.033l6.272-8.048a.366.366 0 0 0-.064-.51z" />
                      </svg>
                    </span>
                  )}
                </span>
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="px-4 py-3 bg-[#f0f2f5] flex items-center gap-2">
        <button className="p-2 rounded-full hover:bg-[#d9dbdb] transition-colors flex-shrink-0">
          <svg viewBox="0 0 24 24" height="24" width="24" fill="none"><path d="M9.153 11.603c.795 0 1.44-.88 1.44-1.962s-.645-1.96-1.44-1.96c-.795 0-1.44.88-1.44 1.96s.645 1.962 1.44 1.962zm9.09 1.19c-.299 1.807-1.17 3.368-2.43 4.53l-1.2-1.2c.96-.88 1.65-2.04 1.95-3.33h1.68zm-7.29 5.367c-1.44 0-2.79-.42-3.93-1.14l-1.2 1.2c1.44.93 3.15 1.44 4.98 1.44 4.98 0 9.03-4.05 9.03-9.03h-2.01c0 3.84-3.15 6.99-6.87 6.99v.54zm-4.98-5.367c0-1.082.644-1.962 1.44-1.962.796 0 1.44.88 1.44 1.962s-.644 1.962-1.44 1.962c-.796 0-1.44-.88-1.44-1.962zM12 2.1C6.48 2.1 2.1 6.48 2.1 12S6.48 21.9 12 21.9 21.9 17.52 21.9 12 17.52 2.1 12 2.1zm0 17.8c-4.26 0-7.7-3.44-7.7-7.7S7.74 4.5 12 4.5s7.7 3.44 7.7 7.7-3.44 7.7-7.7 7.7z" fill="#8696a0" /></svg>
        </button>

        <button className="p-2 rounded-full hover:bg-[#d9dbdb] transition-colors flex-shrink-0">
          <svg viewBox="0 0 24 24" height="24" width="24" fill="none"><path d="M1.816 15.556v.002c0 1.502.584 2.912 1.646 3.972s2.472 1.647 3.974 1.647a5.58 5.58 0 0 0 3.972-1.645l9.547-9.548c.769-.768 1.147-1.767 1.058-2.817-.079-.968-.548-1.927-1.319-2.698-1.594-1.592-4.068-1.711-5.517-.262l-7.916 7.915c-.881.881-.792 2.25.214 3.261.959.958 2.423 1.053 3.263.215l5.511-5.512c.28-.28.267-.722.053-.936l-.244-.244c-.191-.191-.567-.349-.957.04l-5.506 5.506c-.18.18-.635.127-.976-.214-.098-.097-.576-.613-.213-.973l7.915-7.917c.818-.817 2.267-.699 3.23.262.5.501.802 1.1.849 1.685.051.573-.156 1.111-.589 1.543l-9.547 9.549a3.97 3.97 0 0 1-2.829 1.171 3.975 3.975 0 0 1-2.83-1.173 3.973 3.973 0 0 1-1.172-2.828c0-1.071.415-2.076 1.172-2.83l7.209-7.211c.157-.157.264-.579.028-.814L11.5 4.36a.572.572 0 0 0-.834.018L3.458 11.88a5.556 5.556 0 0 0-1.642 3.676z" fill="#8696a0" /></svg>
        </button>

        <div className="flex-1 bg-white rounded-lg px-4 py-2">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Bir mesaj yazın"
            className="w-full outline-none text-sm text-[#111b21] placeholder:text-[#8696a0]"
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          />
        </div>

        <button
          onClick={handleSend}
          className="p-2.5 rounded-full bg-[#00a884] hover:bg-[#008069] transition-colors flex-shrink-0 flex items-center justify-center"
        >
          {newMessage.trim() ? (
            <svg viewBox="0 0 24 24" height="22" width="22" fill="white"><path d="M1.101 21.757L23.8 12.028 1.101 2.3l.011 7.912 13.623 1.816-13.623 1.817-.011 7.912z" /></svg>
          ) : (
            <svg viewBox="0 0 24 24" height="22" width="22" fill="white"><path d="M11.999 14.942c2.001 0 3.531-1.53 3.531-3.531V4.35c0-2.001-1.53-3.531-3.531-3.531S8.468 2.35 8.468 4.35v7.061c0 2.001 1.53 3.531 3.531 3.531zm6.238-3.53c0 3.531-2.942 6.002-6.237 6.002s-6.237-2.471-6.237-6.002H3.761c0 4.001 3.178 7.297 7.061 7.885v3.884h2.354v-3.884c3.884-.588 7.061-3.884 7.061-7.885h-2.001z" /></svg>
          )}
        </button>
      </div>
    </div>
  );
};

export default MessageArea;