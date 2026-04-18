import React, { useState } from 'react';
import api from '../services/api';
import { X, Trash2, Plus, Check } from 'lucide-react';
import ConfirmModal from './ConfirmModal';

const TaskDetailModal = ({ task, onClose, onUpdate }) => {
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description || '');
  const [newSubTaskTitle, setNewSubTaskTitle] = useState('');
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const handleUpdateTask = async (updates) => {
    try {
      await api.put(`/tasks/${task.id}`, updates);
      onUpdate();
    } catch (err) {
      console.error('Error updating task', err);
    }
  };

  const handleDeleteTask = async () => {
    try {
      await api.delete(`/tasks/${task.id}`);
      onUpdate();
      onClose();
    } catch (err) {
      console.error('Error deleting task', err);
    }
  };

  const handleAddSubTask = async (e) => {
    e.preventDefault();
    if (!newSubTaskTitle.trim()) return;
    try {
      await api.post(`/tasks/${task.id}/subtasks`, { title: newSubTaskTitle });
      setNewSubTaskTitle('');
      onUpdate();
    } catch (err) {
      console.error('Error adding subtask', err);
    }
  };

  const handleToggleSubTask = async (subTask) => {
    const newStatus = subTask.status === 'Done' ? 'Pending' : 'Done';
    try {
      await api.put(`/tasks/${task.id}/subtasks/${subTask.id}`, { status: newStatus });
      
      // Check if all subtasks are now completed
      const otherSubTasks = task.subTasks.filter(st => st.id !== subTask.id);
      const allOthersCompleted = otherSubTasks.every(st => st.status === 'Done' || st.status === 'Canceled');
      
      if (newStatus === 'Done' && allOthersCompleted && task.status !== 'Completed') {
        setShowConfirmModal(true);
      } else {
        onUpdate();
      }
    } catch (err) {
      console.error('Error updating subtask', err);
    }
  };

  const handleCompleteMasterTask = async () => {
    await handleUpdateTask({ status: 'Completed' });
    setShowConfirmModal(false);
  };

  return (
    <>
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-40 p-4">
        <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl h-[80vh] flex flex-col animate-in fade-in zoom-in duration-200">
          <div className="flex justify-between items-center p-4 border-b">
            <div className="flex space-x-2">
              <select
                value={task.status}
                onChange={(e) => handleUpdateTask({ status: e.target.value })}
                className="text-sm font-medium border-none bg-gray-100 rounded-md py-1 px-2 focus:ring-0"
              >
                <option value="Active">Active</option>
                <option value="Completed">Completed</option>
                <option value="Canceled">Canceled</option>
              </select>
            </div>
            <div className="flex items-center space-x-2">
              <button onClick={handleDeleteTask} className="text-gray-400 hover:text-red-500 transition-colors p-2">
                <Trash2 className="w-5 h-5" />
              </button>
              <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors p-2">
                <X className="w-6 h-6" />
              </button>
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            <div>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                onBlur={() => title !== task.title && handleUpdateTask({ title })}
                className="w-full text-2xl font-bold border-none focus:ring-0 px-0 placeholder-gray-400"
                placeholder="Task title"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-500 mb-2">Description / Notes</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                onBlur={() => description !== task.description && handleUpdateTask({ description })}
                className="w-full h-32 p-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-task-default focus:border-transparent outline-none transition-all resize-none"
                placeholder="Add details about this task..."
              />
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Sub-Tasks</h3>
              <div className="space-y-2 mb-4">
                {task.subTasks?.map(st => (
                  <div key={st.id} className="flex items-center space-x-3 group">
                    <button
                      onClick={() => handleToggleSubTask(st)}
                      className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${
                        st.status === 'Done' ? 'bg-task-green border-task-green' : 'border-gray-300 hover:border-task-default'
                      }`}
                    >
                      {st.status === 'Done' && <Check className="w-3 h-3 text-white" />}
                    </button>
                    <span className={`flex-1 text-sm ${st.status === 'Done' || st.status === 'Canceled' ? 'text-gray-400 line-through' : 'text-gray-700'}`}>
                      {st.title}
                    </span>
                    <button
                      onClick={async () => {
                        await api.delete(`/tasks/${task.id}/subtasks/${st.id}`);
                        onUpdate();
                      }}
                      className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500 p-1"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
              
              <form onSubmit={handleAddSubTask} className="flex space-x-2">
                <input
                  type="text"
                  value={newSubTaskTitle}
                  onChange={(e) => setNewSubTaskTitle(e.target.value)}
                  placeholder="Add a sub-task..."
                  className="flex-1 px-3 py-2 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-task-default focus:border-transparent outline-none text-sm"
                />
                <button
                  type="submit"
                  disabled={!newSubTaskTitle.trim()}
                  className="px-3 py-2 bg-gray-100 text-gray-600 hover:bg-gray-200 rounded-lg disabled:opacity-50 transition-colors"
                >
                  <Plus className="w-5 h-5" />
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>

      {showConfirmModal && (
        <ConfirmModal
          message="All sub-tasks are complete. Mark the whole task as finished?"
          onConfirm={handleCompleteMasterTask}
          onCancel={() => {
            setShowConfirmModal(false);
            onUpdate(); // Re-fetch to show subtask as done
          }}
        />
      )}
    </>
  );
};

export default TaskDetailModal;
