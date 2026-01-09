
import React, { useState, useRef, useEffect } from 'react';
import { Message, UploadedFile, Sender } from '../types';
import MessageBubble from './MessageBubble';
import { sendMessageToGemini } from '../services/geminiService';
import { Send, Loader2, StopCircle } from 'lucide-react';
import { generateId } from '../utils/fileUtils';

interface ChatAreaProps {
  files: UploadedFile[];
  messages: Message[];
  setMessages: React.Dispatch<React.SetStateAction<Message[]>>;
}

const ChatArea: React.FC<ChatAreaProps> = ({ files, messages, setMessages }) => {
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg: Message = {
      id: generateId(),
      text: input,
      sender: Sender.USER,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      if (files.length === 0) {
         setMessages(prev => [...prev, {
          id: generateId(),
          text: "Please upload at least one document so I can perform RAG-based analysis on your data.",
          sender: Sender.BOT,
          timestamp: new Date(),
          isError: true
        }]);
        setIsLoading(false);
        return;
      }

      const response = await sendMessageToGemini(userMsg.text, messages, files);

      const botMsg: Message = {
        id: generateId(),
        text: response.text,
        sender: Sender.BOT,
        timestamp: new Date(),
        citations: response.citations
      };

      setMessages(prev => [...prev, botMsg]);

    } catch (error: any) {
      setMessages(prev => [...prev, {
        id: generateId(),
        text: "Sorry, I encountered an error processing your request. " + error.message,
        sender: Sender.BOT,
        timestamp: new Date(),
        isError: true
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-full bg-white relative">
      {/* Header */}
      <div className="h-16 border-b border-slate-100 flex items-center justify-between px-6 bg-white z-10 relative shadow-sm">
        <div>
           <h2 className="font-bold text-slate-800 text-lg">Chat Session</h2>
           <p className="text-xs text-slate-500 font-medium">Retrieval Augmented Generation (RAG) Mode</p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-6 bg-slate-50/50">
        <div className="max-w-3xl mx-auto">
          {messages.map(msg => (
            <MessageBubble key={msg.id} message={msg} />
          ))}
          {isLoading && (
            <div className="flex justify-start mb-6 animate-pulse">
               <div className="flex items-center gap-2 bg-white border border-slate-200 px-4 py-3 rounded-2xl rounded-tl-none shadow-sm">
                  <Loader2 className="animate-spin text-blue-600" size={18} />
                  <span className="text-sm text-slate-500 font-medium">Scanning documents for answers...</span>
               </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input Area */}
      <div className="p-4 bg-white border-t border-slate-100">
        <div className="max-w-3xl mx-auto relative flex items-end gap-2 bg-slate-50 border border-slate-200 rounded-xl p-2 focus-within:ring-2 focus-within:ring-blue-100 focus-within:border-blue-400 transition-all shadow-sm">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Query your documents..."
            className="w-full bg-transparent border-none focus:ring-0 resize-none max-h-32 min-h-[44px] py-2.5 px-3 text-slate-700 placeholder-slate-400"
            rows={1}
            style={{ minHeight: '44px' }}
          />
          <button
            onClick={handleSend}
            disabled={isLoading || !input.trim()}
            className={`p-2.5 rounded-lg mb-0.5 flex-shrink-0 transition-all duration-200 ${
              input.trim() && !isLoading
                ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-md transform hover:-translate-y-0.5'
                : 'bg-slate-200 text-slate-400 cursor-not-allowed'
            }`}
          >
            {isLoading ? <StopCircle size={20} /> : <Send size={20} />}
          </button>
        </div>
        <div className="max-w-3xl mx-auto mt-2 text-center">
            <p className="text-[10px] text-slate-400">
                Responses are generated based on uploaded project data. Verify facts against source documents.
            </p>
        </div>
      </div>
    </div>
  );
};

export default ChatArea;
