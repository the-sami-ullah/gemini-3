
import React from 'react';
import { Task, TaskStatus } from '../types';

interface TaskTableProps {
  tasks: Task[];
  onUpdateTask: (id: string, updates: Partial<Task>) => void;
  onDeleteTask: (id: string) => void;
  onAddTask: () => void;
}

const TaskTable: React.FC<TaskTableProps> = ({ tasks, onUpdateTask, onDeleteTask, onAddTask }) => {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse table-fixed">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200">
              <th className="w-1/2 px-6 py-4 text-sm font-semibold text-slate-700">Task Name</th>
              <th className="w-1/6 px-6 py-4 text-sm font-semibold text-slate-700">Owner</th>
              <th className="w-1/6 px-6 py-4 text-sm font-semibold text-slate-700">Deadline</th>
              <th className="w-24 px-6 py-4 text-sm font-semibold text-slate-700">Status</th>
              <th className="w-20 px-6 py-4 text-sm font-semibold text-slate-700 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {tasks.map((task) => (
              <tr key={task.id} className="hover:bg-slate-50/50 transition-colors">
                <td className="px-6 py-3">
                  <input
                    type="text"
                    value={task.task_name}
                    onChange={(e) => onUpdateTask(task.id, { task_name: e.target.value })}
                    className="w-full bg-transparent focus:ring-1 focus:ring-indigo-500 rounded px-2 py-1 outline-none border border-transparent focus:border-indigo-300"
                    placeholder="Describe the task..."
                  />
                </td>
                <td className="px-6 py-3">
                  <input
                    type="text"
                    value={task.owner || ''}
                    onChange={(e) => onUpdateTask(task.id, { owner: e.target.value || null })}
                    className="w-full bg-transparent focus:ring-1 focus:ring-indigo-500 rounded px-2 py-1 outline-none border border-transparent focus:border-indigo-300"
                    placeholder="Unassigned"
                  />
                </td>
                <td className="px-6 py-3">
                  <input
                    type="date"
                    value={task.deadline || ''}
                    onChange={(e) => onUpdateTask(task.id, { deadline: e.target.value || null })}
                    className="bg-transparent focus:ring-1 focus:ring-indigo-500 rounded px-2 py-1 outline-none border border-transparent focus:border-indigo-300 w-full"
                  />
                </td>
                <td className="px-6 py-3">
                  <select
                    value={task.status}
                    onChange={(e) => onUpdateTask(task.id, { status: e.target.value as TaskStatus })}
                    className={`text-xs font-medium px-2 py-1 rounded-full border border-slate-200 outline-none w-full ${
                      task.status === TaskStatus.COMPLETED 
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-100' 
                        : 'bg-amber-50 text-amber-700 border-amber-100'
                    }`}
                  >
                    <option value={TaskStatus.PENDING}>Pending</option>
                    <option value={TaskStatus.COMPLETED}>Done</option>
                  </select>
                </td>
                <td className="px-6 py-3 text-right">
                  <button
                    onClick={() => onDeleteTask(task.id)}
                    className="text-slate-400 hover:text-red-600 transition-colors p-1"
                    title="Delete task"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </td>
              </tr>
            ))}
            {tasks.length === 0 && (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center text-slate-500 italic">
                  No tasks extracted yet. Paste some notes to get started!
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="p-4 bg-slate-50/50 flex justify-center border-t border-slate-100">
        <button
          onClick={onAddTask}
          className="flex items-center gap-2 text-indigo-600 hover:text-indigo-700 font-medium text-sm transition-colors"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
          Add New Task Manually
        </button>
      </div>
    </div>
  );
};

export default TaskTable;
