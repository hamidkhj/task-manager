import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { addDays, format, startOfWeek, isSameDay, parseISO } from 'date-fns';
import { getTaskColor } from '../utils/colors';
import TaskDetailModal from '../components/TaskDetailModal';

const CalendarView = () => {
  const [tasks, setTasks] = useState([]);
  const [selectedTask, setSelectedTask] = useState(null);
  const startDate = startOfWeek(new Date(), { weekStartsOn: 1 }); // Start on Monday

  const fetchTasks = async () => {
    try {
      const response = await api.get('/tasks');
      // Only keep tasks with deadlines
      setTasks(response.data.filter(t => t.master_deadline));
    } catch (error) {
      console.error('Error fetching tasks', error);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const days = Array.from({ length: 7 }).map((_, i) => addDays(startDate, i));

  return (
    <div className="max-w-6xl mx-auto mt-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Weekly Calendar</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-7 gap-4">
        {days.map(day => (
          <div key={day.toISOString()} className="bg-white rounded-xl shadow-sm border border-gray-100 min-h-[300px] flex flex-col">
            <div className="bg-gray-50 text-center py-3 border-b border-gray-100 rounded-t-xl font-medium text-gray-700">
              <div className="text-xs uppercase tracking-wider">{format(day, 'EEE')}</div>
              <div className={`text-xl ${isSameDay(day, new Date()) ? 'text-task-default font-bold' : ''}`}>
                {format(day, 'd')}
              </div>
            </div>
            <div className="p-2 flex-1 space-y-2 overflow-y-auto">
              {tasks
                .filter(task => isSameDay(parseISO(task.master_deadline), day))
                .sort((a, b) => new Date(a.master_deadline) - new Date(b.master_deadline))
                .map(task => (
                  <div
                    key={task.id}
                    onClick={() => setSelectedTask(task)}
                    className={`p-2 rounded shadow-sm cursor-pointer text-sm truncate text-white transition-transform hover:scale-[1.02] ${getTaskColor(task.status, task.master_deadline)}`}
                    title={task.title}
                  >
                    <div className="font-semibold truncate">{task.title}</div>
                    <div className="text-xs opacity-90">{format(parseISO(task.master_deadline), 'HH:mm')}</div>
                  </div>
              ))}
            </div>
          </div>
        ))}
      </div>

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

export default CalendarView;
