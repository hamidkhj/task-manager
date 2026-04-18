import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Star, Plus, CheckCircle, Circle, Clock } from 'lucide-react';
import { getTaskColor, getTaskBorderColor, getTaskTextColor } from '../utils/colors';
import TaskModal from '../components/TaskModal';
import TaskDetailModal from '../components/TaskDetailModal';

const ListView = () => {
  const [tasks, setTasks] = useState([]);
  const [activeTab, setActiveTab] = useState('Backlog');
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);

  const fetchTasks = async () => {
    try {
      const response = await api.get('/tasks');
      setTasks(response.data);
    } catch (error) {
      console.error('Error fetching tasks', error);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const getFilteredAndSortedTasks = () => {
    let filtered = [];
    if (activeTab === 'Backlog') {
      filtered = tasks.filter(t => !t.master_deadline && t.status === 'Active');
      filtered.sort((a, b) => {
        if (a.is_starred !== b.is_starred) return b.is_starred - a.is_starred;
        return new Date(b.created_at) - new Date(a.created_at);
      });
    } else if (activeTab === 'Planned') {
      filtered = tasks.filter(t => t.master_deadline && t.status === 'Active');
      filtered.sort((a, b) => {
        if (a.is_starred !== b.is_starred) return b.is_starred - a.is_starred;
        return new Date(a.master_deadline) - new Date(b.master_deadline);
      });
    } else if (activeTab === 'Archive') {
      filtered = tasks.filter(t => t.status === 'Completed' || t.status === 'Canceled');
      // In a real app, we'd sort by updated_at or archived_at. Here we sort by created_at desc
      filtered.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    }
    return filtered;
  };

  const displayedTasks = getFilteredAndSortedTasks();

  const handleToggleStar = async (task, e) => {
    e.stopPropagation();
    try {
      await api.put(`/tasks/${task.id}`, { is_starred: !task.is_starred });
      fetchTasks();
    } catch (error) {
      console.error('Error toggling star', error);
    }
  };

  return (
    <div className="max-w-4xl mx-auto mt-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900">My Tasks</h1>
        <button
          onClick={() => setIsTaskModalOpen(true)}
          className="bg-task-default hover:bg-blue-600 text-white p-2 rounded-full shadow-lg transition-transform hover:scale-105 flex items-center justify-center"
        >
          <Plus className="w-6 h-6" />
        </button>
      </div>

      <div className="flex space-x-2 mb-6 bg-white p-1 rounded-xl shadow-sm">
        {['Backlog', 'Planned', 'Archive'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 py-2 px-4 rounded-lg font-medium text-sm transition-all ${
              activeTab === tab
                ? 'bg-task-default text-white shadow'
                : 'text-gray-500 hover:bg-gray-50'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {displayedTasks.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl shadow-sm border border-gray-100">
            <p className="text-gray-500">No tasks found in {activeTab}.</p>
          </div>
        ) : (
          displayedTasks.map((task) => (
            <div
              key={task.id}
              onClick={() => setSelectedTask(task)}
              className={`bg-white p-4 rounded-xl shadow-sm border-l-4 cursor-pointer hover:shadow-md transition-all flex justify-between items-center ${getTaskBorderColor(task.status, task.master_deadline)}`}
            >
              <div className="flex items-center space-x-4 overflow-hidden">
                <button
                  onClick={(e) => handleToggleStar(task, e)}
                  className="focus:outline-none flex-shrink-0"
                >
                  <Star
                    className={`w-6 h-6 ${
                      task.is_starred ? 'text-yellow-400 fill-current' : 'text-gray-300 hover:text-yellow-400'
                    } transition-colors`}
                  />
                </button>
                <div className="truncate">
                  <h3 className={`font-semibold text-lg truncate ${task.status === 'Completed' || task.status === 'Canceled' ? 'line-through text-gray-500' : 'text-gray-900'}`}>
                    {task.title}
                  </h3>
                  {task.master_deadline && (
                    <div className={`flex items-center text-sm mt-1 ${getTaskTextColor(task.status, task.master_deadline)}`}>
                      <Clock className="w-4 h-4 mr-1" />
                      {new Date(task.master_deadline).toLocaleDateString()}
                    </div>
                  )}
                </div>
              </div>
              <div className="flex items-center space-x-2 text-sm text-gray-500 flex-shrink-0">
                {task.subTasks?.length > 0 && (
                  <span className="bg-gray-100 px-2 py-1 rounded-full text-xs font-medium">
                    {task.subTasks.filter(st => st.status === 'Done').length}/{task.subTasks.length} subtasks
                  </span>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {isTaskModalOpen && (
        <TaskModal
          onClose={() => setIsTaskModalOpen(false)}
          onSave={fetchTasks}
        />
      )}

      {selectedTask && (
        <TaskDetailModal
          task={selectedTask}
          onClose={() => setSelectedTask(null)}
          onUpdate={fetchTasks}
        />
      )}
    </div>
  );
};

export default ListView;
