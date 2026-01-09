
import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import ChatArea from './components/ChatArea';
import { UploadedFile, Message, Sender } from './types';

const App: React.FC = () => {
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome-msg',
      text: "Hello! I am your Assistant. Upload your documents on the left, and I'll answer questions based on them.",
      sender: Sender.BOT,
      timestamp: new Date()
    }
  ]);

  const handleNewChat = () => {
    setMessages([
      {
        id: 'welcome-msg',
        text: "Started a fresh session. What would you like to know about your uploaded documents?",
        sender: Sender.BOT,
        timestamp: new Date()
      }
    ]);
  };

  return (
    <div className="flex h-screen w-full bg-slate-50">
      <Sidebar 
        files={files} 
        setFiles={setFiles} 
        onNewChat={handleNewChat}
      />
      <main className="flex-1 h-full min-w-0">
        <ChatArea 
          files={files} 
          messages={messages} 
          setMessages={setMessages} 
        />
      </main>
    </div>
  );
};

export default App;
