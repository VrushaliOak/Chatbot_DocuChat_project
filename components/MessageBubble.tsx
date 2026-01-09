import React from 'react';
import { Message, Sender } from '../types';
import { Bot, User, AlertCircle, FileText } from 'lucide-react';

interface MessageBubbleProps {
  message: Message;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const isUser = message.sender === Sender.USER;

  // Function to render text with basic formatting
  const renderText = (text: string) => {
    return text.split('\n').map((line, i) => (
      <React.Fragment key={i}>
        {line}
        <br />
      </React.Fragment>
    ));
  };

  return (
    <div className={`flex w-full mb-6 ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`flex max-w-[85%] md:max-w-[75%] ${isUser ? 'flex-row-reverse' : 'flex-row'} gap-3`}>
        {/* Avatar */}
        <div className={`flex-shrink-0 h-10 w-10 rounded-full flex items-center justify-center ${
          isUser ? 'bg-blue-600 text-white' : 'bg-emerald-600 text-white'
        } shadow-sm`}>
          {isUser ? <User size={20} /> : <Bot size={20} />}
        </div>

        {/* Bubble */}
        <div className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
          <div className={`px-5 py-3.5 rounded-2xl shadow-sm text-sm md:text-base leading-relaxed ${
            isUser 
              ? 'bg-blue-600 text-white rounded-tr-none' 
              : 'bg-white border border-slate-200 text-slate-800 rounded-tl-none'
          } ${message.isError ? 'bg-red-50 border-red-200 text-red-800' : ''}`}>
            {message.isError && (
              <div className="flex items-center gap-2 mb-2 text-red-600 font-bold">
                <AlertCircle size={16} />
                <span>Error</span>
              </div>
            )}
            <div className="whitespace-pre-wrap">
               {renderText(message.text)}
            </div>
          </div>
          
          {/* Metadata / Citations */}
          {!isUser && !message.isError && (
            <div className="mt-1 ml-1 flex flex-wrap gap-2">
               {message.citations && message.citations.length > 0 && (
                 <span className="text-xs text-slate-500 font-medium">
                   Sources: {message.citations.map(c => c.replace(/[\[\]]/g, '')).join(', ')}
                 </span>
               )}
               <span className="text-[10px] text-slate-400">
                 {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
               </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MessageBubble;
