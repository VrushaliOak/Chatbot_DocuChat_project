import React, { useState } from 'react';
import { UploadedFile, EvaluationResult } from '../types';
import { sendMessageToGemini } from '../services/geminiService';
import { X, Play, Clock, CheckCircle, AlertTriangle, Download } from 'lucide-react';

interface EvaluationModalProps {
  isOpen: boolean;
  onClose: () => void;
  files: UploadedFile[];
}

const DEFAULT_QUESTIONS = [
  "What is the main topic of these documents?",
  "List 3 key findings or arguments mentioned.",
  "Are there any specific dates or timelines mentioned?",
  "Summarize the conclusion.",
  "What methodology was used (if applicable)?"
];

const EvaluationModal: React.FC<EvaluationModalProps> = ({ isOpen, onClose, files }) => {
  const [questions, setQuestions] = useState<string>(DEFAULT_QUESTIONS.join('\n'));
  const [results, setResults] = useState<EvaluationResult[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [progress, setProgress] = useState(0);

  if (!isOpen) return null;

  const runEvaluation = async () => {
    if (files.length === 0) {
      alert("Please upload documents first.");
      return;
    }

    const questionList = questions.split('\n').filter(q => q.trim() !== '');
    setIsRunning(true);
    setResults([]);
    setProgress(0);

    const newResults: EvaluationResult[] = [];

    for (let i = 0; i < questionList.length; i++) {
      const q = questionList[i];
      const startTime = performance.now();
      
      try {
        // We pass empty history to simulate zero-shot retrieval for each question
        const response = await sendMessageToGemini(q, [], files);
        const endTime = performance.now();

        newResults.push({
          question: q,
          answer: response.text,
          latencyMs: Math.round(endTime - startTime),
          citations: response.citations,
          status: 'success'
        });
      } catch (error: any) {
        console.error(`Evaluation Error for question "${q}":`, error);
        newResults.push({
          question: q,
          answer: "Failed to generate response.",
          latencyMs: 0,
          citations: [],
          status: 'error'
        });
      }

      setResults([...newResults]);
      setProgress(Math.round(((i + 1) / questionList.length) * 100));
    }

    setIsRunning(false);
  };

  const getAverageLatency = () => {
    if (results.length === 0) return 0;
    const successResults = results.filter(r => r.status === 'success');
    if (successResults.length === 0) return 0;
    const total = successResults.reduce((acc, curr) => acc + curr.latencyMs, 0);
    return Math.round(total / successResults.length);
  };

  const getCitationRate = () => {
    if (results.length === 0) return 0;
    const successResults = results.filter(r => r.status === 'success');
    if (successResults.length === 0) return 0;
    const withCitations = successResults.filter(r => r.citations.length > 0).length;
    return Math.round((withCitations / successResults.length) * 100);
  };

  const exportCSV = () => {
    const headers = ["Question", "Answer", "Latency (ms)", "Citations", "Status"];
    const rows = results.map(r => [
      `"${r.question.replace(/"/g, '""')}"`,
      `"${r.answer.replace(/"/g, '""')}"`,
      r.latencyMs,
      `"${r.citations.join(', ')}"`,
      r.status
    ]);
    
    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "rag_evaluation_report.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white w-full max-w-4xl max-h-[90vh] rounded-xl shadow-2xl flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-200">
          <div>
            <h2 className="text-xl font-bold text-slate-800">Testing & Evaluation Suite</h2>
            <p className="text-sm text-slate-500">Deliverable 4: Performance Metrics & QA Testing</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
            <X size={20} className="text-slate-500" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 bg-slate-50">
          
          {/* Configuration Area */}
          <div className="bg-white p-4 rounded-lg shadow-sm border border-slate-200 mb-6">
            <label className="block text-sm font-semibold text-slate-700 mb-2">Test Dataset (One question per line)</label>
            <textarea 
              value={questions}
              onChange={(e) => setQuestions(e.target.value)}
              className="w-full h-32 p-3 border border-slate-200 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono"
              placeholder="Enter your questions here..."
              disabled={isRunning}
            />
            <div className="mt-4 flex justify-between items-center">
               <div className="text-xs text-slate-500">
                 {files.length === 0 ? <span className="text-red-500">⚠️ Upload documents to run test</span> : <span>Ready to test against {files.length} documents</span>}
               </div>
               <button 
                onClick={runEvaluation}
                disabled={isRunning || files.length === 0}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-white transition-all ${
                  isRunning || files.length === 0 ? 'bg-slate-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 shadow-md'
                }`}
               >
                 {isRunning ? <Clock className="animate-spin" size={16} /> : <Play size={16} />}
                 {isRunning ? 'Running Tests...' : 'Run Evaluation'}
               </button>
            </div>
            {isRunning && (
              <div className="mt-3 w-full bg-slate-200 rounded-full h-2">
                <div 
                  className="bg-blue-600 h-2 rounded-full transition-all duration-300" 
                  style={{ width: `${progress}%` }}
                ></div>
              </div>
            )}
          </div>

          {/* Results Area */}
          {results.length > 0 && (
            <div>
              {/* Metrics Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm">
                   <p className="text-xs text-slate-500 uppercase tracking-wider font-bold">Avg Latency</p>
                   <p className="text-2xl font-bold text-slate-800">{getAverageLatency()}ms</p>
                   <p className="text-xs text-emerald-600">Target: &lt; 5000ms</p>
                </div>
                <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm">
                   <p className="text-xs text-slate-500 uppercase tracking-wider font-bold">Citation Rate</p>
                   <p className="text-2xl font-bold text-slate-800">{getCitationRate()}%</p>
                   <p className="text-xs text-slate-400">Response reliability</p>
                </div>
                <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm flex items-center justify-center">
                   <button 
                     onClick={exportCSV}
                     className="flex items-center gap-2 text-blue-600 hover:text-blue-800 font-medium"
                   >
                     <Download size={18} />
                     Download Report (CSV)
                   </button>
                </div>
              </div>

              {/* Table */}
              <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-100 text-slate-500 font-semibold border-b border-slate-200">
                    <tr>
                      <th className="p-3 w-1/3">Question</th>
                      <th className="p-3 w-1/3">Answer Preview</th>
                      <th className="p-3 w-24">Time</th>
                      <th className="p-3">Sources</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {results.map((r, idx) => (
                      <tr key={idx} className={`hover:bg-slate-50/50 ${r.status === 'error' ? 'bg-red-50' : ''}`}>
                        <td className="p-3 text-slate-800 align-top">{r.question}</td>
                        <td className={`p-3 align-top text-xs ${r.status === 'error' ? 'text-red-600 font-medium' : 'text-slate-600'}`}>
                          {r.answer.length > 150 ? r.answer.substring(0, 150) + '...' : r.answer}
                        </td>
                        <td className="p-3 align-top font-mono text-xs">
                          {r.status === 'success' ? (
                            <span className={r.latencyMs < 2000 ? 'text-emerald-600' : 'text-amber-600'}>
                              {r.latencyMs}ms
                            </span>
                          ) : (
                            <span className="text-red-500">-</span>
                          )}
                        </td>
                        <td className="p-3 align-top">
                          {r.citations.length > 0 ? (
                            <div className="flex flex-wrap gap-1">
                              {r.citations.map((c, i) => (
                                <span key={i} className="px-1.5 py-0.5 bg-blue-50 text-blue-600 text-[10px] rounded border border-blue-100">
                                  {c}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <span className="text-slate-400 italic text-xs">None</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default EvaluationModal;