import React, { useRef } from 'react';
import { UploadedFile } from '../types';
import { fileToBase64, formatFileSize, generateId } from '../utils/fileUtils';
import { UploadCloud, File as FileIcon, X, CheckCircle, FileText } from 'lucide-react';

interface FileUploaderProps {
  files: UploadedFile[];
  setFiles: React.Dispatch<React.SetStateAction<UploadedFile[]>>;
}

const FileUploader: React.FC<FileUploaderProps> = ({ files, setFiles }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles: UploadedFile[] = [];
      const selectedFiles: File[] = Array.from(e.target.files);

      for (const file of selectedFiles) {
        // Basic validation
        const supportedTypes = [
            'application/pdf', 
            'text/plain', 
            'text/markdown', 
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document' // docx
        ];
        
        // Note: For this demo, we mainly trust Gemini to handle the content type if we pass correct mimeType.
        // PDF is best supported.
        
        try {
          const content = await fileToBase64(file);
          newFiles.push({
            id: generateId(),
            name: file.name,
            type: file.type || 'text/plain', // Fallback
            size: file.size,
            content: content
          });
        } catch (err) {
          console.error(`Failed to process ${file.name}`, err);
          alert(`Error processing ${file.name}`);
        }
      }
      setFiles(prev => [...prev, ...newFiles]);
    }
    // Reset input
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeFile = (id: string) => {
    setFiles(prev => prev.filter(f => f.id !== id));
  };

  return (
    <div className="flex flex-col h-full">
      {/* Upload Area */}
      <div 
        className="mb-6 p-6 border-2 border-dashed border-blue-200 bg-blue-50/50 rounded-xl hover:bg-blue-50 transition-colors cursor-pointer text-center group"
        onClick={() => fileInputRef.current?.click()}
      >
        <div className="flex flex-col items-center gap-2 text-blue-600">
          <div className="p-3 bg-white rounded-full shadow-sm group-hover:scale-110 transition-transform">
             <UploadCloud size={24} />
          </div>
          <span className="font-semibold text-sm">Click to upload documents</span>
        </div>
        <p className="text-xs text-slate-500 mt-2">
          PDF, TXT, DOCX supported
        </p>
        <input 
          type="file" 
          ref={fileInputRef}
          onChange={handleFileSelect}
          className="hidden" 
          multiple
          accept=".pdf,.txt,.md,.docx"
        />
      </div>

      {/* File List */}
      <div className="flex-1 overflow-y-auto pr-2 space-y-3">
        {files.length === 0 && (
          <div className="text-center text-slate-400 py-8 text-sm">
            <p>No documents uploaded.</p>
            <p>Upload files to start your RAG session.</p>
          </div>
        )}
        
        {files.map(file => (
          <div key={file.id} className="group flex items-center justify-between p-3 bg-white border border-slate-200 rounded-lg shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center gap-3 overflow-hidden">
              <div className="bg-red-100 text-red-600 p-2 rounded-lg">
                <FileText size={18} />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-sm font-medium text-slate-700 truncate block" title={file.name}>
                  {file.name}
                </span>
                <span className="text-[10px] text-slate-400 uppercase tracking-wider">
                  {file.name.split('.').pop()} • {formatFileSize(file.size)}
                </span>
              </div>
            </div>
            <button 
              onClick={(e) => { e.stopPropagation(); removeFile(file.id); }}
              className="text-slate-300 hover:text-red-500 p-1 rounded-full hover:bg-red-50 transition-colors"
            >
              <X size={16} />
            </button>
          </div>
        ))}
      </div>
      
      {/* Stats footer */}
      <div className="mt-4 pt-4 border-t border-slate-200">
        <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>{files.length} documents indexed</span>
            <span className="flex items-center gap-1 text-emerald-600">
                <CheckCircle size={12} /> Ready
            </span>
        </div>
      </div>
    </div>
  );
};

export default FileUploader;