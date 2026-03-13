"use client"
import Header from "./components/Header";
import Contact from "./components/Contact";
import MessageArea from "./components/MessageArea";
import { useState } from "react";

export interface ContactType {
  id: string;
  name: string;
  online: boolean;
  lastSeen?: string;
  unread?: number;
  time?: string;
  message?: string;
  avatar?: string;
}

export default function Home() {
  const [selectedContact, setSelectedContact] = useState<ContactType | null>(null);
  return (
    <div>
      <main className="w-full min-h-screen">
        <div className="flex flex-row h-screen overflow-hidden">
          <Header />
          <Contact selectedContact={selectedContact} onSelectContact={setSelectedContact} />
          <MessageArea selectedContact={selectedContact} />
        </div>
      </main>
    </div>
  );
}
