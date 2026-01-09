
import React from 'react';
import { UploadedFile } from '../types';
import FileUploader from './FileUploader';
import { Database, ShieldCheck, Zap, PlusCircle } from 'lucide-react';

interface SidebarProps {
  files: UploadedFile[];
  setFiles: React.Dispatch<React.SetStateAction<UploadedFile[]>>;
  onNewChat: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ files, setFiles, onNewChat }) => {
  return (
    <div className="w-80 h-full bg-slate-50 border-r border-slate-200 flex flex-col shadow-[4px_0_24px_rgba(0,0,0,0.02)] z-20">
      {/* Brand Header */}
      <div className="h-16 flex items-center gap-3 px-6 border-b border-slate-200/60 bg-white">
        <div className="h-8 w-8 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center text-white shadow-lg shadow-blue-200">
          <Database size={18} />
        </div>
        <div>
           <h1 className="font-bold text-slate-800 text-sm tracking-tight">DocuChat</h1>
           <span className="text-[10px] font-semibold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded border border-blue-100 uppercase">RAG Engine</span>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-4 flex flex-col overflow-hidden">
        {/* New Chat Action */}
        <button 
          onClick={onNewChat}
          className="w-full flex items-center gap-2 px-4 py-2.5 mb-6 bg-white border border-slate-200 rounded-xl text-slate-700 font-semibold text-sm hover:bg-slate-50 hover:border-blue-300 transition-all shadow-sm active:scale-95"
        >
          <PlusCircle size={18} className="text-blue-600" />
          New Chat Session
        </button>

        <div className="mb-4">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Knowledge Base</h3>
            <div className="bg-emerald-50 border border-emerald-100 p-3 rounded-lg mb-4">
                 <div className="flex items-start gap-2">
                    <Zap className="text-emerald-600 mt-0.5" size={14} />
                    <p className="text-xs text-emerald-800 leading-relaxed">
                        <strong>RAG System Ready</strong><br/>
                        Documents are parsed and available for contextual retrieval.
                    </p>
                 </div>
            </div>
        </div>
        
        <FileUploader files={files} setFiles={setFiles} />
      </div>

      {/* Footer & Actions */}
      <div className="p-4 bg-slate-100 border-t border-slate-200 space-y-3">
         <div className="flex items-center gap-2 text-xs text-slate-500 justify-center">
            <ShieldCheck size={14} className="text-slate-400"/>
            <span>Secure Environment</span>
         </div>
      </div>
    </div>
  );
};

export default Sidebar;
