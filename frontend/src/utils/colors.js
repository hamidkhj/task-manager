import { isPast, parseISO } from 'date-fns';

export const getTaskColor = (status, deadline) => {
  if (status === 'Completed' || status === 'Done') return 'bg-task-green';
  if (status === 'Canceled') return 'bg-task-gray';
  
  if (deadline) {
    const isOverdue = isPast(parseISO(deadline));
    if (isOverdue) return 'bg-task-red';
  }
  
  return 'bg-task-default';
};

export const getTaskBorderColor = (status, deadline) => {
  if (status === 'Completed' || status === 'Done') return 'border-task-green';
  if (status === 'Canceled') return 'border-task-gray';
  
  if (deadline) {
    const isOverdue = isPast(parseISO(deadline));
    if (isOverdue) return 'border-task-red';
  }
  
  return 'border-task-default';
};

export const getTaskTextColor = (status, deadline) => {
  if (status === 'Completed' || status === 'Done') return 'text-task-green';
  if (status === 'Canceled') return 'text-task-gray';
  
  if (deadline) {
    const isOverdue = isPast(parseISO(deadline));
    if (isOverdue) return 'text-task-red';
  }
  
  return 'text-task-default';
};
