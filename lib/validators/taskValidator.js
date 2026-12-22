import { body, param } from 'express-validator';

export const taskIdValidator = [
  param('id').isMongoId().withMessage('Invalid task ID'),
];

const sharedTaskFields = [
  body('description')
    .optional()
    .trim()
    .isLength({ max: 2000 })
    .withMessage('Description cannot exceed 2000 characters'),

  body('status')
    .optional()
    .isIn(['todo', 'in-progress', 'completed'])
    .withMessage('Status must be todo, in-progress, or completed'),

  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high'])
    .withMessage('Priority must be low, medium, or high'),

  body('dueDate')
    .optional({ values: 'null' })
    .isISO8601()
    .withMessage('Due date must be a valid date'),

  body('pinned')
    .optional()
    .isBoolean()
    .withMessage('Pinned must be a boolean'),

  body('tags')
    .optional()
    .isArray({ max: 10 })
    .withMessage('Tags must be an array of at most 10 items'),

  body('tags.*')
    .optional()
    .isString()
    .trim()
    .isLength({ min: 1, max: 30 })
    .withMessage('Each tag must be between 1 and 30 characters'),

  body('subtasks')
    .optional()
    .isArray({ max: 50 })
    .withMessage('Subtasks must be an array of at most 50 items'),

  body('subtasks.*.title')
    .trim()
    .notEmpty()
    .withMessage('Subtask title is required')
    .isLength({ max: 200 })
    .withMessage('Subtask title cannot exceed 200 characters'),

  body('subtasks.*.completed')
    .optional()
    .isBoolean()
    .withMessage('Subtask completed must be a boolean'),
];

export const createTaskValidator = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Title is required')
    .isLength({ min: 1, max: 200 })
    .withMessage('Title must be between 1 and 200 characters'),
  ...sharedTaskFields,
];

export const updateTaskValidator = [
  ...taskIdValidator,
  body('title')
    .optional()
    .trim()
    .isLength({ min: 1, max: 200 })
    .withMessage('Title must be between 1 and 200 characters'),
  ...sharedTaskFields,
];

export const bulkUpdateValidator = [
  body('ids')
    .isArray({ min: 1, max: 100 })
    .withMessage('Select between 1 and 100 tasks'),
  body('ids.*')
    .isMongoId()
    .withMessage('Each task ID must be valid'),
  body('status')
    .optional()
    .isIn(['todo', 'in-progress', 'completed'])
    .withMessage('Status must be todo, in-progress, or completed'),
  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high'])
    .withMessage('Priority must be low, medium, or high'),
  body('pinned')
    .optional()
    .isBoolean()
    .withMessage('Pinned must be a boolean'),
];

export const bulkDeleteValidator = [
  body('ids')
    .isArray({ min: 1, max: 100 })
    .withMessage('Select between 1 and 100 tasks'),
  body('ids.*')
    .isMongoId()
    .withMessage('Each task ID must be valid'),
];
