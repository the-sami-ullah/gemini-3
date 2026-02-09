
import React, { useState, useRef } from 'react';
import { Task, TaskStatus } from './types';
import { extractTasksFromNotes, generateNarrativeSummary } from './services/geminiService';
import TaskTable from './components/TaskTable';
import SummaryPanel from './components/SummaryPanel';
import { jsPDF } from 'jspdf';

function App() {
  const [notes, setNotes] = useState('');
  const [tasks, setTasks] = useState<Task[]>([]);
  const [narrative, setNarrative] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleProcessNotes = async () => {
    if (!notes.trim()) {
      setError("Please paste some meeting notes or upload a file first.");
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const extracted = await extractTasksFromNotes(notes);
      const tasksWithIds: Task[] = extracted.map(t => ({
        ...t,
        id: Math.random().toString(36).substring(7)
      }));
      setTasks(tasksWithIds);
      
      const summaryText = await generateNarrativeSummary(tasksWithIds);
      setNarrative(summaryText);
    } catch (err: any) {
      setError("Failed to process notes. Check your API key or connection.");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      setNotes(text);
      setError(null);
    } catch (err) {
      setError("Failed to read the file. Please try a standard text file.");
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const updateTask = (id: string, updates: Partial<Task>) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, ...updates } : t));
  };

  const deleteTask = (id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  const addTask = () => {
    const newTask: Task = {
      id: Math.random().toString(36).substring(7),
      task_name: '',
      owner: null,
      deadline: null,
      status: TaskStatus.PENDING
    };
    setTasks(prev => [...prev, newTask]);
  };

  const handleRefreshSummary = async () => {
    if (tasks.length === 0) return;
    setIsLoading(true);
    try {
      const summaryText = await generateNarrativeSummary(tasks);
      setNarrative(summaryText);
    } catch (err) {
      console.error("Summary generation failed", err);
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = () => {
    const report = `
MEETING ACTION REPORT
Generated on: ${new Date().toLocaleDateString()}

SUMMARY:
${narrative}

TASKS:
${tasks.map(t => `- [${t.status === TaskStatus.COMPLETED ? 'X' : ' '}] ${t.task_name} | Owner: ${t.owner || 'N/A'} | Deadline: ${t.deadline || 'None'}`).join('\n')}
    `.trim();
    
    navigator.clipboard.writeText(report);
    alert("Report copied to clipboard!");
  };

  const downloadPdf = () => {
    const doc = new jsPDF();
    const margin = 20;
    let y = 20;

    // Header
    doc.setFontSize(22);
    doc.setTextColor(79, 70, 229); // Indigo-600
    doc.text("Meeting Action Report", margin, y);
    y += 10;

    doc.setFontSize(10);
    doc.setTextColor(100, 116, 139); // Slate-500
    doc.text(`Generated on: ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}`, margin, y);
    y += 15;

    // Summary Section
    doc.setFontSize(14);
    doc.setTextColor(30, 41, 59); // Slate-800
    doc.text("Executive Summary", margin, y);
    y += 7;

    doc.setFontSize(11);
    doc.setTextColor(51, 65, 85); // Slate-700
    const splitSummary = doc.splitTextToSize(narrative || "No summary available.", 170);
    doc.text(splitSummary, margin, y);
    y += (splitSummary.length * 6) + 15;

    // Tasks Section
    doc.setFontSize(14);
    doc.setTextColor(30, 41, 59);
    doc.text("Action Items", margin, y);
    y += 10;

    doc.setFontSize(10);
    tasks.forEach((t, index) => {
      if (y > 270) {
        doc.addPage();
        y = 20;
      }

      const status = t.status === TaskStatus.COMPLETED ? "[DONE]" : "[PENDING]";
      const taskText = `${index + 1}. ${status} ${t.task_name}`;
      const ownerText = `   Owner: ${t.owner || 'Unassigned'} | Due: ${t.deadline || 'No Deadline'}`;
      
      const splitTask = doc.splitTextToSize(taskText, 170);
      doc.setTextColor(30, 41, 59);
      doc.text(splitTask, margin, y);
      y += (splitTask.length * 5);
      
      doc.setTextColor(100, 116, 139);
      doc.text(ownerText, margin, y);
      y += 8;
    });

    if (tasks.length === 0) {
      doc.setTextColor(148, 163, 184);
      doc.text("No tasks recorded for this session.", margin, y);
    }

    doc.save(`Meeting_Report_${new Date().toISOString().split('T')[0]}.pdf`);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <header className="mb-12 text-center">
        <div className="inline-flex items-center justify-center p-2 bg-indigo-600 rounded-lg mb-4">
          <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
          </svg>
        </div>
        <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight mb-2">
          Meeting-to-Action <span className="text-indigo-600">Tracker</span>
        </h1>
        <p className="text-slate-600 text-lg max-w-2xl mx-auto">
          Automate task extraction and generate professional action items from your meeting notes in seconds.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Input & Notes */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <div className="flex items-center justify-between mb-3">
              <label className="text-sm font-semibold text-slate-700 uppercase tracking-wider">
                Meeting Notes
              </label>
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="text-xs font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-1"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                </svg>
                Upload File
              </button>
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileUpload} 
                className="hidden" 
                accept=".txt,.md,.log"
              />
            </div>
            
            <textarea
              className="w-full h-64 p-4 text-sm text-slate-800 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all outline-none resize-none font-sans"
              placeholder="Paste notes here or upload a .txt file..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
            {error && <p className="mt-2 text-xs text-red-600">{error}</p>}
            <button
              onClick={handleProcessNotes}
              disabled={isLoading || !notes.trim()}
              className="w-full mt-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white font-bold py-3 px-4 rounded-xl shadow-lg shadow-indigo-100 flex items-center justify-center gap-2 transition-all transform active:scale-95"
            >
              {isLoading ? (
                <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              ) : (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              )}
              {isLoading ? 'Processing...' : 'Extract Actions'}
            </button>
          </div>

          <div className="p-4 rounded-xl bg-slate-100 text-slate-500 text-xs leading-relaxed">
            <strong className="block text-slate-700 mb-1">💡 Pro Tip</strong>
            Upload transcript files (.txt, .md, .log) directly using the button above. Gemini will handle shorthand and conversational text.
          </div>
        </div>

        {/* Right Column: Results & Table */}
        <div className="lg:col-span-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
              Actionable Tasks
              <span className="bg-indigo-100 text-indigo-700 text-xs px-2 py-0.5 rounded-full">
                {tasks.length}
              </span>
            </h2>
            <div className="flex gap-2">
              <button
                onClick={copyToClipboard}
                disabled={tasks.length === 0}
                className="text-xs font-semibold px-4 py-2 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-50 transition-colors shadow-sm"
              >
                Copy Report
              </button>
              <button
                onClick={downloadPdf}
                disabled={tasks.length === 0}
                className="text-xs font-semibold px-4 py-2 bg-slate-800 text-white rounded-lg hover:bg-slate-900 disabled:opacity-50 transition-colors shadow-sm flex items-center gap-1"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Download PDF
              </button>
            </div>
          </div>

          <TaskTable 
            tasks={tasks} 
            onUpdateTask={updateTask} 
            onDeleteTask={deleteTask}
            onAddTask={addTask}
          />

          <div className="pt-8 border-t border-slate-200">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-slate-800">Summary & Metrics</h2>
              <button 
                onClick={handleRefreshSummary}
                disabled={isLoading || tasks.length === 0}
                className="text-xs text-indigo-600 font-bold hover:underline"
              >
                Regenerate Narrative
              </button>
            </div>
            <SummaryPanel tasks={tasks} narrative={narrative} />
          </div>
        </div>
      </div>

      <footer className="mt-20 pt-8 border-t border-slate-100 text-center text-slate-400 text-sm">
        <p>&copy; {new Date().getFullYear()} AI Meeting-to-Action Tracker. Data is processed in-memory and not stored.</p>
      </footer>
    </div>
  );
}

export default App;
