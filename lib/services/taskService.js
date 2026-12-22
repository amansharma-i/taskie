import Task from '../models/Task.js';
import ApiError from '../utils/ApiError.js';

const getDayBounds = (date = new Date()) => {
  const start = new Date(date);
  start.setHours(0, 0, 0, 0);
  const end = new Date(date);
  end.setHours(23, 59, 59, 999);
  return { start, end };
};

export const getAllTasks = async (queryParams) => {
  const {
    search,
    status,
    priority,
    due,
    tag,
    pinned,
    sortBy = 'createdAt',
    order = 'desc',
    page = 1,
    limit = 12,
  } = queryParams;

  const filter = {};

  if (search) {
    filter.$or = [
      { title: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
      { tags: { $regex: search, $options: 'i' } },
    ];
  }

  if (status && ['todo', 'in-progress', 'completed'].includes(status)) {
    filter.status = status;
  }

  if (priority && ['low', 'medium', 'high'].includes(priority)) {
    filter.priority = priority;
  }

  if (tag) {
    filter.tags = tag;
  }

  if (pinned === 'true') {
    filter.pinned = true;
  }

  if (due) {
    const { start, end } = getDayBounds();
    if (due === 'today') {
      filter.dueDate = { $gte: start, $lte: end };
    } else if (due === 'overdue') {
      filter.dueDate = { $lt: start, $ne: null };
      filter.status = { $ne: 'completed' };
    } else if (due === 'upcoming') {
      const nextWeek = new Date(end);
      nextWeek.setDate(nextWeek.getDate() + 7);
      filter.dueDate = { $gte: start, $lte: nextWeek };
      filter.status = { $ne: 'completed' };
    }
  }

  const sortOptions = { pinned: -1 };
  const allowedSortFields = ['createdAt', 'dueDate', 'priority', 'title'];
  const direction = order === 'asc' ? 1 : -1;

  if (allowedSortFields.includes(sortBy)) {
    sortOptions[sortBy] = direction;
  } else {
    sortOptions.createdAt = -1;
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 12));
  const skip = (pageNum - 1) * limitNum;

  const [tasks, total] = await Promise.all([
    Task.find(filter).sort(sortOptions).skip(skip).limit(limitNum).lean(),
    Task.countDocuments(filter),
  ]);

  const pages = Math.ceil(total / limitNum);

  return {
    tasks,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      pages,
      hasNextPage: pageNum < pages,
      hasPrevPage: pageNum > 1,
    },
  };
};

export const getTaskById = async (id) => {
  const task = await Task.findById(id).lean();
  if (!task) {
    throw ApiError.notFound('Task not found');
  }
  return task;
};

export const createTask = async (taskData) => {
  const payload = { ...taskData };
  if (payload.status === 'completed') {
    payload.completedAt = new Date();
  }
  if (Array.isArray(payload.tags)) {
    payload.tags = [...new Set(payload.tags.map((t) => t.trim()).filter(Boolean))];
  }
  const task = await Task.create(payload);
  return task.toObject();
};

export const updateTask = async (id, taskData) => {
  const payload = { ...taskData };
  if (payload.status === 'completed') {
    payload.completedAt = new Date();
  } else if (payload.status === 'todo' || payload.status === 'in-progress') {
    payload.completedAt = null;
  }
  if (Array.isArray(payload.tags)) {
    payload.tags = [...new Set(payload.tags.map((t) => t.trim()).filter(Boolean))];
  }

  const task = await Task.findByIdAndUpdate(id, payload, {
    new: true,
    runValidators: true,
  }).lean();

  if (!task) {
    throw ApiError.notFound('Task not found');
  }
  return task;
};

export const deleteTask = async (id) => {
  const task = await Task.findByIdAndDelete(id).lean();
  if (!task) {
    throw ApiError.notFound('Task not found');
  }
  return task;
};

export const bulkUpdateTasks = async (ids, updates) => {
  const payload = {};
  if (updates.status) {
    payload.status = updates.status;
    payload.completedAt = updates.status === 'completed' ? new Date() : null;
  }
  if (updates.priority) payload.priority = updates.priority;
  if (typeof updates.pinned === 'boolean') payload.pinned = updates.pinned;

  const result = await Task.updateMany(
    { _id: { $in: ids } },
    { $set: payload },
    { runValidators: true }
  );

  return { modifiedCount: result.modifiedCount };
};

export const bulkDeleteTasks = async (ids) => {
  const result = await Task.deleteMany({ _id: { $in: ids } });
  return { deletedCount: result.deletedCount };
};

export const getTaskStats = async () => {
  const { start: todayStart, end: todayEnd } = getDayBounds();
  const sevenDaysAgo = new Date(todayStart);
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);

  const [summaryRows, recentTasks, dueSoon, tagRows] = await Promise.all([
    Task.aggregate([
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          completed: { $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] } },
          todo: { $sum: { $cond: [{ $eq: ['$status', 'todo'] }, 1, 0] } },
          inProgress: { $sum: { $cond: [{ $eq: ['$status', 'in-progress'] }, 1, 0] } },
          highPriority: { $sum: { $cond: [{ $eq: ['$priority', 'high'] }, 1, 0] } },
          mediumPriority: { $sum: { $cond: [{ $eq: ['$priority', 'medium'] }, 1, 0] } },
          lowPriority: { $sum: { $cond: [{ $eq: ['$priority', 'low'] }, 1, 0] } },
          pinned: { $sum: { $cond: [{ $eq: ['$pinned', true] }, 1, 0] } },
          overdue: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $ne: ['$dueDate', null] },
                    { $lt: ['$dueDate', todayStart] },
                    { $ne: ['$status', 'completed'] },
                  ],
                },
                1,
                0,
              ],
            },
          },
          dueToday: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $ne: ['$dueDate', null] },
                    { $gte: ['$dueDate', todayStart] },
                    { $lte: ['$dueDate', todayEnd] },
                    { $ne: ['$status', 'completed'] },
                  ],
                },
                1,
                0,
              ],
            },
          },
        },
      },
    ]),
    Task.find({
      $or: [
        { createdAt: { $gte: sevenDaysAgo } },
        { completedAt: { $gte: sevenDaysAgo } },
      ],
    })
      .select('createdAt completedAt status')
      .lean(),
    Task.find({
      dueDate: { $ne: null },
      status: { $ne: 'completed' },
    })
      .sort({ dueDate: 1 })
      .limit(6)
      .select('title status priority dueDate tags pinned')
      .lean(),
    Task.aggregate([
      { $unwind: '$tags' },
      { $group: { _id: '$tags', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 12 },
    ]),
  ]);

  const base = summaryRows[0] || {
    total: 0,
    completed: 0,
    todo: 0,
    inProgress: 0,
    highPriority: 0,
    mediumPriority: 0,
    lowPriority: 0,
    pinned: 0,
    overdue: 0,
    dueToday: 0,
  };

  const completionRate = base.total > 0 ? Math.round((base.completed / base.total) * 100) : 0;

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const activity = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(todayStart);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    activity.push({
      date: key,
      label: dayNames[d.getDay()],
      created: 0,
      completed: 0,
    });
  }

  const activityMap = new Map(activity.map((item) => [item.date, item]));
  for (const t of recentTasks) {
    if (t.createdAt) {
      const cKey = new Date(t.createdAt).toISOString().slice(0, 10);
      if (activityMap.has(cKey)) activityMap.get(cKey).created += 1;
    }
    if (t.completedAt) {
      const dKey = new Date(t.completedAt).toISOString().slice(0, 10);
      if (activityMap.has(dKey)) activityMap.get(dKey).completed += 1;
    }
  }

  return {
    total: base.total,
    completed: base.completed,
    todo: base.todo,
    inProgress: base.inProgress,
    highPriority: base.highPriority,
    pinned: base.pinned,
    overdue: base.overdue,
    dueToday: base.dueToday,
    completionRate,
    byPriority: {
      low: base.lowPriority,
      medium: base.mediumPriority,
      high: base.highPriority,
    },
    activity,
    dueSoon,
    tags: tagRows.map((r) => ({ name: r._id, count: r.count })),
  };
};
