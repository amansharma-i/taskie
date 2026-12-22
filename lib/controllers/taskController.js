import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse from '../utils/ApiResponse.js';
import * as taskService from '../services/taskService.js';

export const getTasks = asyncHandler(async (req, res) => {
  const { tasks, pagination } = await taskService.getAllTasks(req.query);
  res
    .status(200)
    .json(ApiResponse.success(tasks, 'Tasks retrieved successfully', 200, pagination));
});

export const getTaskStats = asyncHandler(async (req, res) => {
  const stats = await taskService.getTaskStats();
  res
    .status(200)
    .json(ApiResponse.success(stats, 'Task statistics retrieved successfully'));
});

export const getTask = asyncHandler(async (req, res) => {
  const task = await taskService.getTaskById(req.params.id);
  res
    .status(200)
    .json(ApiResponse.success(task, 'Task retrieved successfully'));
});

export const createTask = asyncHandler(async (req, res) => {
  const task = await taskService.createTask(req.body);
  res
    .status(201)
    .json(ApiResponse.created(task, 'Task created successfully'));
});

export const updateTask = asyncHandler(async (req, res) => {
  const task = await taskService.updateTask(req.params.id, req.body);
  res
    .status(200)
    .json(ApiResponse.success(task, 'Task updated successfully'));
});

export const deleteTask = asyncHandler(async (req, res) => {
  await taskService.deleteTask(req.params.id);
  res
    .status(200)
    .json(ApiResponse.success(null, 'Task deleted successfully'));
});

export const bulkUpdateTasks = asyncHandler(async (req, res) => {
  const { ids, ...updates } = req.body;
  const result = await taskService.bulkUpdateTasks(ids, updates);
  res
    .status(200)
    .json(ApiResponse.success(result, 'Tasks updated successfully'));
});

export const bulkDeleteTasks = asyncHandler(async (req, res) => {
  const { ids } = req.body;
  const result = await taskService.bulkDeleteTasks(ids);
  res
    .status(200)
    .json(ApiResponse.success(result, 'Tasks deleted successfully'));
});
