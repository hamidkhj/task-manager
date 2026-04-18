const express = require('express');
const router = express.Router();
const taskController = require('../controllers/taskController');
const authMiddleware = require('../middleware/authMiddleware');

router.use(authMiddleware);

// Tasks
router.get('/', taskController.getTasks);
router.post('/', taskController.createTask);
router.put('/:id', taskController.updateTask);
router.delete('/:id', taskController.deleteTask);

// Sub-Tasks
router.post('/:taskId/subtasks', taskController.createSubTask);
router.put('/:taskId/subtasks/:subTaskId', taskController.updateSubTask);
router.delete('/:taskId/subtasks/:subTaskId', taskController.deleteSubTask);

module.exports = router;
