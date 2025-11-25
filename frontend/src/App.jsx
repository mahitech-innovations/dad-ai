import React, { useState } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Upload,
  FileText,
  ShieldCheck,
  Download,
  Cpu,
  Activity,
  AlertTriangle,
  Check,
  Search
} from 'lucide-react';
import DocumentHighlighter from './components/DocumentHighlighter';

const API_URL = 'http://localhost:8001';

function App() {
  const [file, setFile] = useState(null);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [history, setHistory] = useState([]);

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
    setAnalysisResult(null);
  };

  const handleUpload = async () => {
    if (!file) return;

    setIsProcessing(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await axios.post(`${API_URL}/upload`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      setAnalysisResult(response.data);
      setHistory((prev) => [{ name: file.name, date: new Date().toLocaleTimeString() }, ...prev]);
    } catch (error) {
      console.error('Error uploading file:', error);
      let errorMessage = 'Error processing document. Please try again.';
      if (error.response?.data?.detail) {
        errorMessage = error.response.data.detail;
      } else if (error.message) {
        errorMessage = error.message;
      }
      alert(errorMessage);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownloadReport = async () => {
    if (!analysisResult) return;

    try {
      const response = await axios.post(`${API_URL}/report`, {
        anomalies: analysisResult.anomalies
      }, {
        responseType: 'blob',
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'anomaly_report.xlsx');
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error('Error downloading report:', error);
      alert('Error generating report.');
    }
  };

  return (
    <div className="flex h-screen bg-slate-950 text-slate-100 font-sans overflow-hidden selection:bg-indigo-500/30">
      {/* Background Gradients */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-500/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-500/10 rounded-full blur-[120px]" />
      </div>

      {/* Sidebar */}
      <aside className="w-72 glass-panel border-r border-white/5 flex flex-col z-10 m-4 rounded-2xl">
        <div className="p-6 border-b border-white/5">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-indigo-500/20 rounded-lg">
              <ShieldCheck className="text-indigo-400" size={28} />
            </div>
            <h1 className="text-3xl font-bold tracking-tight">
              <span className="text-gradient">DAD</span>
            </h1>
          </div>
          <p className="text-sm text-slate-300 ml-1 font-medium">Document Anomaly Detector</p>
          <p className="text-xs text-slate-500 ml-1">AI-Powered Compliance</p>
        </div>

        <div className="p-4 flex-1 overflow-y-auto">
          <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-4 px-2">Recent Analysis</h2>
          <ul className="space-y-2">
            <AnimatePresence>
              {history.length === 0 && (
                <motion.li
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-sm text-slate-600 italic px-2"
                >
                  No recent files
                </motion.li>
              )}
              {history.map((item, idx) => (
                <motion.li
                  key={idx}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  className="text-sm p-3 rounded-xl hover:bg-white/5 cursor-pointer flex justify-between items-center group transition-all border border-transparent hover:border-white/5"
                >
                  <div className="flex items-center gap-3 overflow-hidden">
                    <FileText size={16} className="text-slate-500 group-hover:text-indigo-400 transition-colors" />
                    <span className="truncate text-slate-300 group-hover:text-white transition-colors">{item.name}</span>
                  </div>
                  <span className="text-[10px] text-slate-600 group-hover:text-slate-400">{item.date}</span>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        </div>

        <div className="p-4 border-t border-white/5">
          <div className="flex items-center gap-3 p-3 bg-white/5 rounded-xl border border-white/5">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            <span className="text-xs text-slate-400 font-medium">System Operational</span>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden relative z-10 mr-4 my-4 rounded-2xl glass-panel border border-white/5">
        {/* Header */}
        <header className="h-20 border-b border-white/5 flex items-center justify-between px-8 bg-white/[0.02]">
          <div className="flex items-center gap-4">
            <h2 className="text-lg font-medium text-slate-200">Document Review</h2>
            {analysisResult && (
              <span className="px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-medium">
                {analysisResult.anomalies.length} Anomalies Found
              </span>
            )}
          </div>
          <div className="flex items-center gap-4">
            {analysisResult && (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleDownloadReport}
                className="px-4 py-2 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-sm font-medium rounded-lg hover:bg-emerald-500/20 transition-all flex items-center gap-2"
              >
                <Download size={16} />
                <span>Export Report</span>
              </motion.button>
            )}
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-8 relative">
          <AnimatePresence mode="wait">
            {!analysisResult && !isProcessing && (
              <motion.div
                key="upload"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="max-w-xl mx-auto mt-20 text-center"
              >
                <div className="border-2 border-dashed border-slate-700 rounded-2xl p-16 bg-slate-900/50 hover:border-indigo-500/50 transition-all group">
                  <div className="w-20 h-20 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300 shadow-xl shadow-indigo-500/5">
                    <Upload className="text-indigo-400" size={32} />
                  </div>
                  <h3 className="text-2xl font-medium text-white mb-3">Upload Document</h3>
                  <p className="text-slate-400 mb-8">Drag & drop or click to analyze text files</p>

                  <input
                    type="file"
                    onChange={handleFileChange}
                    className="hidden"
                    id="file-upload"
                    accept=".txt,.pdf"
                  />
                  <label
                    htmlFor="file-upload"
                    className="inline-flex items-center gap-2 px-8 py-4 bg-indigo-600 hover:bg-indigo-500 text-white font-medium rounded-xl cursor-pointer transition-all shadow-lg shadow-indigo-500/20 hover:shadow-indigo-500/40"
                  >
                    <Search size={18} />
                    Select File
                  </label>
                  {file && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="mt-6 p-4 bg-slate-800/50 rounded-xl border border-white/5 inline-block"
                    >
                      <p className="text-sm text-indigo-300 flex items-center gap-2">
                        <FileText size={14} />
                        {file.name}
                      </p>
                    </motion.div>
                  )}

                  {file && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-6"
                    >
                      <button
                        onClick={handleUpload}
                        className="w-full px-8 py-4 bg-white text-slate-900 font-bold rounded-xl hover:bg-slate-200 transition-colors flex items-center justify-center gap-2"
                      >
                        <Cpu size={18} />
                        Analyze with Gemini
                      </button>
                    </motion.div>
                  )}
                </div>
              </motion.div>
            )}

            {isProcessing && (
              <motion.div
                key="processing"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center h-full"
              >
                <div className="relative">
                  <div className="w-24 h-24 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Activity className="text-indigo-400 animate-pulse" size={32} />
                  </div>
                </div>
                <h3 className="text-xl font-medium text-white mt-8 mb-2">Analyzing Document</h3>
                <p className="text-slate-400">Detecting anomalies in grammar, spelling, and vocabulary...</p>
              </motion.div>
            )}

            {analysisResult && (
              <motion.div
                key="results"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="max-w-5xl mx-auto"
              >
                <div className="bg-slate-900/50 rounded-2xl shadow-xl border border-white/5 overflow-hidden mb-8 backdrop-blur-sm">
                  <div className="px-8 py-4 border-b border-white/5 bg-white/[0.02] flex justify-between items-center">
                    <h3 className="font-medium text-slate-200 flex items-center gap-2">
                      <FileText size={18} className="text-slate-400" />
                      Analysis Results
                    </h3>
                    <div className="flex gap-3 text-xs font-medium">
                      <div className="flex items-center gap-2 px-3 py-1.5 bg-red-500/10 text-red-400 rounded-lg border border-red-500/20">
                        <AlertTriangle size={12} />
                        Spelling
                      </div>
                      <div className="flex items-center gap-2 px-3 py-1.5 bg-yellow-500/10 text-yellow-400 rounded-lg border border-yellow-500/20">
                        <Activity size={12} />
                        Grammar
                      </div>
                      <div className="flex items-center gap-2 px-3 py-1.5 bg-blue-500/10 text-blue-400 rounded-lg border border-blue-500/20">
                        <Check size={12} />
                        Vocabulary
                      </div>
                    </div>
                  </div>
                  <DocumentHighlighter
                    text={analysisResult.text}
                    anomalies={analysisResult.anomalies}
                  />
                </div>

                <div className="text-center pb-8">
                  <button
                    onClick={() => { setAnalysisResult(null); setFile(null); }}
                    className="text-slate-400 hover:text-white text-sm font-medium transition-colors flex items-center justify-center gap-2 mx-auto"
                  >
                    <Search size={14} />
                    Analyze Another Document
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}

export default App;
