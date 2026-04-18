import React, { useState } from 'react';
import api from '../services/api';
import { X } from 'lucide-react';

const TaskModal = ({ onClose, onSave }) => {
  const [title, setTitle] = useState('');
  const [deadlineDate, setDeadlineDate] = useState('');
  const [deadlineTime, setDeadlineTime] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    let master_deadline = null;
    if (deadlineDate) {
      const dateTimeString = deadlineTime ? `${deadlineDate}T${deadlineTime}` : `${deadlineDate}T23:59:00`;
      master_deadline = new Date(dateTimeString).toISOString();
      
      if (new Date(master_deadline) <= new Date()) {
        return setError('Deadline must be in the future');
      }
    }

    try {
      await api.post('/tasks', { title, master_deadline });
      onSave();
      onClose();
    } catch (err) {
      setError(err.response?.data?.error || 'Error creating task');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="flex justify-between items-center p-4 border-b">
          <h2 className="text-xl font-bold text-gray-900">New Task</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && <div className="text-red-500 text-sm bg-red-50 p-2 rounded">{error}</div>}
          
          <div>
            <input
              type="text"
              placeholder="Task title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full text-xl font-semibold placeholder-gray-400 border-none focus:ring-0 px-0 mb-2"
              required
              autoFocus
            />
          </div>

          <div className="flex space-x-4">
            <div className="flex-1">
              <label className="block text-xs font-medium text-gray-500 mb-1">Date (Optional)</label>
              <input
                type="date"
                value={deadlineDate}
                min={new Date().toISOString().split('T')[0]}
                onChange={(e) => setDeadlineDate(e.target.value)}
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-task-default focus:border-transparent outline-none transition-all text-sm"
              />
            </div>
            <div className="flex-1">
              <label className="block text-xs font-medium text-gray-500 mb-1">Time</label>
              <input
                type="time"
                value={deadlineTime}
                onChange={(e) => setDeadlineTime(e.target.value)}
                disabled={!deadlineDate}
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-task-default focus:border-transparent outline-none transition-all text-sm disabled:opacity-50"
              />
            </div>
          </div>

          <div className="pt-4 flex justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-600 font-medium hover:bg-gray-100 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-task-default hover:bg-blue-600 text-white font-medium rounded-lg transition-colors shadow-sm"
            >
              Save
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TaskModal;
