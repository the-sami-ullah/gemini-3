
import React from 'react';
import { Task, TaskStatus } from '../types';

interface SummaryPanelProps {
  tasks: Task[];
  narrative: string;
}

const SummaryPanel: React.FC<SummaryPanelProps> = ({ tasks, narrative }) => {
  const total = tasks.length;
  const completed = tasks.filter(t => t.status === TaskStatus.COMPLETED).length;
  const pending = total - completed;
  
  const ownerCounts = tasks.reduce((acc, t) => {
    const owner = t.owner || 'Unassigned';
    acc[owner] = (acc[owner] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-slate-500 text-sm font-medium">Total Tasks</p>
          <p className="text-2xl font-bold text-slate-800">{total}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-slate-500 text-sm font-medium">Completed</p>
          <p className="text-2xl font-bold text-emerald-600">{completed}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-slate-500 text-sm font-medium">Pending</p>
          <p className="text-2xl font-bold text-amber-600">{pending}</p>
        </div>
      </div>

      {/* Owner Distribution */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        <h3 className="text-lg font-semibold text-slate-800 mb-4">Tasks per Owner</h3>
        <div className="space-y-3">
          {Object.entries(ownerCounts).map(([owner, count]) => (
            <div key={owner} className="flex items-center gap-3">
              <div className="w-24 text-sm text-slate-600 truncate">{owner}</div>
              <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-indigo-500 transition-all duration-500" 
                  style={{ width: `${(count / total) * 100}%` }}
                />
              </div>
              <div className="w-8 text-sm font-semibold text-slate-800 text-right">{count}</div>
            </div>
          ))}
          {Object.keys(ownerCounts).length === 0 && (
            <p className="text-slate-400 italic text-sm">No data available</p>
          )}
        </div>
      </div>

      {/* Narrative Summary */}
      <div className="bg-indigo-50 border border-indigo-100 p-6 rounded-xl">
        <h3 className="text-lg font-semibold text-indigo-900 mb-2 flex items-center gap-2">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          Executive Summary
        </h3>
        <p className="text-indigo-800 leading-relaxed italic">
          "{narrative || 'Summary will appear here after processing notes.'}"
        </p>
      </div>
    </div>
  );
};

export default SummaryPanel;
