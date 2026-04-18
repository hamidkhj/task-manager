const db = require('../config/db');

const getTasks = async (req, res) => {
  try {
    const tasksResult = await db.query('SELECT * FROM tasks WHERE user_id = $1 ORDER BY is_starred DESC, created_at DESC', [req.user.id]);
    const tasks = tasksResult.rows;

    if (tasks.length > 0) {
      const taskIds = tasks.map(t => t.id);
      const subTasksResult = await db.query('SELECT * FROM sub_tasks WHERE task_id = ANY($1) ORDER BY created_at ASC', [taskIds]);
      const subTasks = subTasksResult.rows;

      tasks.forEach(task => {
        task.subTasks = subTasks.filter(st => st.task_id === task.id);
      });
    }

    res.json(tasks);
  } catch (error) {
    console.error('Get tasks error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

const createTask = async (req, res) => {
  const { title, description, master_deadline, is_starred } = req.body;
  
  if (!title) {
    return res.status(400).json({ error: 'Title is required' });
  }

  if (master_deadline && new Date(master_deadline) <= new Date()) {
    return res.status(400).json({ error: 'Master deadline must be in the future' });
  }

  try {
    const result = await db.query(
      'INSERT INTO tasks (user_id, title, description, master_deadline, is_starred) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [req.user.id, title, description || null, master_deadline || null, is_starred || false]
    );
    const task = result.rows[0];
    task.subTasks = [];
    res.status(201).json(task);
  } catch (error) {
    console.error('Create task error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

const updateTask = async (req, res) => {
  const { id } = req.params;
  const { title, description, master_deadline, is_starred, status } = req.body;

  if (master_deadline && new Date(master_deadline) <= new Date()) {
    return res.status(400).json({ error: 'Master deadline must be in the future' });
  }

  try {
    const checkResult = await db.query('SELECT * FROM tasks WHERE id = $1 AND user_id = $2', [id, req.user.id]);
    if (checkResult.rows.length === 0) {
      return res.status(404).json({ error: 'Task not found' });
    }

    const result = await db.query(
      `UPDATE tasks SET 
        title = COALESCE($1, title),
        description = COALESCE($2, description),
        master_deadline = $3,
        is_starred = COALESCE($4, is_starred),
        status = COALESCE($5, status)
       WHERE id = $6 AND user_id = $7 RETURNING *`,
      [title, description, master_deadline, is_starred, status, id, req.user.id]
    );
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Update task error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

const deleteTask = async (req, res) => {
  const { id } = req.params;
  try {
    const result = await db.query('DELETE FROM tasks WHERE id = $1 AND user_id = $2 RETURNING *', [id, req.user.id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Task not found' });
    }
    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    console.error('Delete task error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

const createSubTask = async (req, res) => {
  const { taskId } = req.params;
  const { title, deadline } = req.body;

  if (!title) {
    return res.status(400).json({ error: 'Title is required' });
  }

  if (deadline && new Date(deadline) <= new Date()) {
    return res.status(400).json({ error: 'Deadline must be in the future' });
  }

  try {
    const taskResult = await db.query('SELECT * FROM tasks WHERE id = $1 AND user_id = $2', [taskId, req.user.id]);
    if (taskResult.rows.length === 0) {
      return res.status(404).json({ error: 'Task not found' });
    }

    const result = await db.query(
      'INSERT INTO sub_tasks (task_id, title, deadline) VALUES ($1, $2, $3) RETURNING *',
      [taskId, title, deadline || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Create subtask error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

const updateSubTask = async (req, res) => {
  const { taskId, subTaskId } = req.params;
  const { title, deadline, status } = req.body;

  if (deadline && new Date(deadline) <= new Date()) {
    return res.status(400).json({ error: 'Deadline must be in the future' });
  }

  try {
    const taskResult = await db.query('SELECT * FROM tasks WHERE id = $1 AND user_id = $2', [taskId, req.user.id]);
    if (taskResult.rows.length === 0) {
      return res.status(404).json({ error: 'Task not found' });
    }

    const result = await db.query(
      `UPDATE sub_tasks SET 
        title = COALESCE($1, title),
        deadline = $2,
        status = COALESCE($3, status)
       WHERE id = $4 AND task_id = $5 RETURNING *`,
      [title, deadline, status, subTaskId, taskId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Subtask not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Update subtask error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

const deleteSubTask = async (req, res) => {
  const { taskId, subTaskId } = req.params;
  try {
    const taskResult = await db.query('SELECT * FROM tasks WHERE id = $1 AND user_id = $2', [taskId, req.user.id]);
    if (taskResult.rows.length === 0) {
      return res.status(404).json({ error: 'Task not found' });
    }

    const result = await db.query('DELETE FROM sub_tasks WHERE id = $1 AND task_id = $2 RETURNING *', [subTaskId, taskId]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Subtask not found' });
    }
    res.json({ message: 'Subtask deleted successfully' });
  } catch (error) {
    console.error('Delete subtask error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports = {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
  createSubTask,
  updateSubTask,
  deleteSubTask
};
