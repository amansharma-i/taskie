import { Router } from 'express';
import {
  getTasks,
  getTaskStats,
  getTask,
  createTask,
  updateTask,
  deleteTask,
  bulkUpdateTasks,
  bulkDeleteTasks,
} from '../controllers/taskController.js';
import {
  taskIdValidator,
  createTaskValidator,
  updateTaskValidator,
  bulkUpdateValidator,
  bulkDeleteValidator,
} from '../validators/taskValidator.js';
import validate from '../middlewares/validate.js';

const router = Router();

router.get('/stats', getTaskStats);
router.patch('/bulk', bulkUpdateValidator, validate, bulkUpdateTasks);
router.delete('/bulk', bulkDeleteValidator, validate, bulkDeleteTasks);

router
  .route('/')
  .get(getTasks)
  .post(createTaskValidator, validate, createTask);

router
  .route('/:id')
  .get(taskIdValidator, validate, getTask)
  .put(updateTaskValidator, validate, updateTask)
  .delete(taskIdValidator, validate, deleteTask);

export default router;
