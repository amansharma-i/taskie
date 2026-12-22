import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, useOutletContext } from 'react-router-dom';
import {
  Box,
  Card,
  Typography,
  Grid,
  Button,
  IconButton,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputAdornment,
  Pagination,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Skeleton,
  Checkbox,
} from '@mui/material';
import {
  Search,
  Plus,
  Edit3,
  Trash2,
  CheckCircle2,
  Circle,
  Clock,
  Calendar,
  ArrowUp,
  ArrowDown,
  Pin,
  Download,
  Kanban,
  X,
  CheckSquare,
  RotateCcw,
} from 'lucide-react';
import { format, isPast, isToday } from 'date-fns';
import { useTasks } from '../hooks/useTasks';
import { useDocumentHead } from '../hooks/useDocumentHead';
import ActivityChart from '../components/tasks/ActivityChart';

function StatCard({ label, value, meta }) {
  return (
    <Card elevation={0} sx={{ p: 2.5, height: '100%' }}>
      <Typography sx={{ fontSize: 13, color: 'var(--text-muted)', mb: 1.5 }}>
        {label}
      </Typography>
      <Typography
        className="tabular"
        sx={{ fontSize: 30, fontWeight: 500, lineHeight: 1, letterSpacing: '-0.02em', mb: 1 }}
      >
        {value ?? <Skeleton width={48} />}
      </Typography>
      <Typography sx={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
        {meta}
      </Typography>
    </Card>
  );
}

const PRIORITY_DOT = {
  high: 'var(--negative)',
  medium: 'var(--warning)',
  low: 'var(--text-muted)',
};

const STATUS_LABEL = {
  todo: 'Todo',
  'in-progress': 'In progress',
  completed: 'Completed',
};

function TaskRow({ task, selected, onSelect, onDelete, onStatusChange, onTogglePin }) {
  const navigate = useNavigate();
  const isCompleted = task.status === 'completed';
  const dueObj = task.dueDate ? new Date(task.dueDate) : null;
  const isOverdue = dueObj && !isCompleted && isPast(dueObj) && !isToday(dueObj);
  const doneSubtasks = task.subtasks?.filter((s) => s.completed).length || 0;
  const totalSubtasks = task.subtasks?.length || 0;

  return (
    <Box
      onClick={() => navigate(`/task/${task._id}`)}
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1.5,
        px: 2,
        py: 1.5,
        borderRadius: '10px',
        bgcolor: selected ? 'var(--bg-raised)' : 'var(--bg-card)',
        border: selected ? '1px solid var(--border-strong)' : '1px solid var(--border-hairline)',
        opacity: isCompleted ? 0.65 : 1,
        cursor: 'pointer',
        transition: 'background-color 140ms var(--ease-out), border-color 140ms var(--ease-out)',
        '&:hover': {
          borderColor: 'var(--border-strong)',
          '& .row-actions': { opacity: 1 },
        },
      }}
    >
      <Checkbox
        size="small"
        checked={selected}
        onClick={(e) => e.stopPropagation()}
        onChange={() => onSelect(task._id)}
        sx={{ p: 0.5, color: 'var(--text-muted)' }}
      />

      <IconButton
        size="small"
        aria-label="Toggle task status"
        onClick={(e) => {
          e.stopPropagation();
          onStatusChange(task._id, isCompleted ? 'todo' : 'completed');
        }}
        sx={{ p: 0.5, color: isCompleted ? 'var(--positive)' : 'var(--text-muted)' }}
      >
        {isCompleted ? (
          <CheckCircle2 size={18} strokeWidth={1.75} />
        ) : task.status === 'in-progress' ? (
          <Clock size={18} strokeWidth={1.5} color="var(--accent)" />
        ) : (
          <Circle size={18} strokeWidth={1.5} />
        )}
      </IconButton>

      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Typography
            sx={{
              fontSize: 14.5,
              fontWeight: 500,
              color: 'var(--text-primary)',
              textDecoration: isCompleted ? 'line-through' : 'none',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {task.title}
          </Typography>
          {task.pinned && <Pin size={13} strokeWidth={1.5} color="var(--accent)" />}
        </Box>

        {(task.description || task.tags?.length > 0 || totalSubtasks > 0) && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mt: 0.5, flexWrap: 'wrap' }}>
            {task.tags?.slice(0, 3).map((tag) => (
              <Typography
                key={tag}
                className="mono"
                sx={{
                  fontSize: 11,
                  color: 'var(--text-muted)',
                  bgcolor: 'var(--bg-raised)',
                  px: 0.75,
                  py: 0.15,
                  borderRadius: '4px',
                }}
              >
                #{tag}
              </Typography>
            ))}
            {totalSubtasks > 0 && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: 'var(--text-muted)' }}>
                <CheckSquare size={12} strokeWidth={1.5} />
                <Typography className="mono tabular" sx={{ fontSize: 11.5 }}>
                  {doneSubtasks}/{totalSubtasks}
                </Typography>
              </Box>
            )}
            {task.description && (
              <Typography
                sx={{
                  fontSize: 12.5,
                  color: 'var(--text-muted)',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  maxWidth: 380,
                }}
              >
                {task.description}
              </Typography>
            )}
          </Box>
        )}
      </Box>

      <Box sx={{ display: { xs: 'none', sm: 'flex' }, alignItems: 'center', gap: 2, flexShrink: 0 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, minWidth: 72 }}>
          <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: PRIORITY_DOT[task.priority] }} />
          <Typography sx={{ fontSize: 12.5, color: 'var(--text-secondary)', textTransform: 'capitalize' }}>
            {task.priority}
          </Typography>
        </Box>

        <Typography sx={{ fontSize: 12, color: 'var(--text-muted)', minWidth: 76 }}>
          {STATUS_LABEL[task.status]}
        </Typography>

        <Box sx={{ minWidth: 72, textAlign: 'right' }}>
          {dueObj ? (
            <Typography
              className="mono tabular"
              sx={{
                fontSize: 12,
                color: isOverdue ? 'var(--negative)' : 'var(--text-muted)',
              }}
            >
              {format(dueObj, 'MMM d')}
            </Typography>
          ) : (
            <Typography className="mono" sx={{ fontSize: 12, color: 'var(--text-muted)', opacity: 0.5 }}>
              —
            </Typography>
          )}
        </Box>
      </Box>

      <Box
        className="row-actions"
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 0.25,
          opacity: { xs: 1, md: 0 },
          transition: 'opacity 140ms var(--ease-out)',
        }}
      >
        <IconButton
          size="small"
          aria-label="Pin task"
          onClick={(e) => {
            e.stopPropagation();
            onTogglePin(task._id, task.pinned);
          }}
          sx={{ color: task.pinned ? 'var(--accent)' : 'var(--text-muted)' }}
        >
          <Pin size={15} strokeWidth={1.5} />
        </IconButton>
        <IconButton
          size="small"
          aria-label="Edit task"
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/edit/${task._id}`);
          }}
          sx={{ color: 'var(--text-muted)' }}
        >
          <Edit3 size={15} strokeWidth={1.5} />
        </IconButton>
        <IconButton
          size="small"
          aria-label="Delete task"
          onClick={(e) => {
            e.stopPropagation();
            onDelete(task._id);
          }}
          sx={{ color: 'var(--text-muted)', '&:hover': { color: 'var(--negative)' } }}
        >
          <Trash2 size={15} strokeWidth={1.5} />
        </IconButton>
      </Box>
    </Box>
  );
}

export default function Dashboard() {
  const [searchParams, setSearchParams] = useSearchParams();
  const outlet = useOutletContext();
  const navigate = useNavigate();

  const dueParam = searchParams.get('due') || '';
  const pinnedParam = searchParams.get('pinned') || '';
  const tagParam = searchParams.get('tag') || '';

  const pageTitle = dueParam === 'today'
    ? 'Due today'
    : dueParam === 'overdue'
    ? 'Overdue'
    : pinnedParam === 'true'
    ? 'Pinned tasks'
    : tagParam
    ? `#${tagParam}`
    : 'Overview';

  useDocumentHead(
    pageTitle === 'Overview' ? 'Taskie — Focused Task Workspace' : pageTitle,
    'Organize daily tasks, track 7-day completion activity, and manage deadlines in Taskie.'
  );

  const {
    tasks,
    stats,
    loading,
    error,
    pagination,
    filters,
    setFilter,
    createQuickTask,
    deleteTask,
    updateStatus,
    togglePin,
    bulkUpdate,
    bulkDelete,
    refetch,
  } = useTasks({ due: dueParam, pinned: pinnedParam, tag: tagParam });

  const [quickTitle, setQuickTitle] = useState('');
  const [quickSubmitting, setQuickSubmitting] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);
  const [deleteId, setDeleteId] = useState(null);

  useEffect(() => {
    setFilter('due', dueParam);
  }, [dueParam, setFilter]);

  useEffect(() => {
    setFilter('pinned', pinnedParam);
  }, [pinnedParam, setFilter]);

  useEffect(() => {
    setFilter('tag', tagParam);
  }, [tagParam, setFilter]);

  useEffect(() => {
    setSelectedIds([]);
  }, [tasks]);

  const handleQuickAdd = async (e) => {
    e.preventDefault();
    if (!quickTitle.trim() || quickSubmitting) return;
    setQuickSubmitting(true);
    const created = await createQuickTask({
      title: quickTitle.trim(),
      status: 'todo',
      priority: 'medium',
      tags: tagParam ? [tagParam] : [],
      pinned: pinnedParam === 'true',
    });
    if (created) {
      setQuickTitle('');
      outlet?.refreshSummary?.();
    }
    setQuickSubmitting(false);
  };

  const toggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === tasks.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(tasks.map((t) => t._id));
    }
  };

  const handleExportCsv = () => {
    const headers = ['Title', 'Status', 'Priority', 'Due Date', 'Tags', 'Pinned'];
    const rows = tasks.map((t) => [
      `"${(t.title || '').replace(/"/g, '""')}"`,
      t.status,
      t.priority,
      t.dueDate ? format(new Date(t.dueDate), 'yyyy-MM-dd') : '',
      `"${(t.tags || []).join(', ')}"`,
      t.pinned ? 'Yes' : 'No',
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `taskie-export-${format(new Date(), 'yyyy-MM-dd')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const hasActiveFocus = Boolean(dueParam || pinnedParam || tagParam);

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', mb: 3, gap: 2, flexWrap: 'wrap' }}>
        <Box>
          <Typography variant="h4" component="h1" sx={{ color: 'var(--text-primary)' }}>
            {pageTitle}
          </Typography>
          <Typography sx={{ fontSize: 14, color: 'var(--text-secondary)', mt: 0.5 }}>
            {format(new Date(), 'EEEE, MMMM d, yyyy')}
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {hasActiveFocus && (
            <Button
              variant="outlined"
              size="small"
              startIcon={<X size={14} strokeWidth={1.5} />}
              onClick={() => setSearchParams({})}
            >
              Clear view
            </Button>
          )}
          <Button
            variant="outlined"
            size="small"
            startIcon={<Kanban size={15} strokeWidth={1.5} />}
            onClick={() => navigate('/board')}
          >
            Board
          </Button>
          <Button
            variant="outlined"
            size="small"
            startIcon={<Download size={15} strokeWidth={1.5} />}
            onClick={handleExportCsv}
            disabled={tasks.length === 0}
          >
            Export CSV
          </Button>
        </Box>
      </Box>

      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={6} md={3}>
          <StatCard label="Total tasks" value={stats?.total} meta={`${stats?.pinned ?? 0} pinned`} />
        </Grid>
        <Grid item xs={6} md={3}>
          <StatCard label="In progress" value={stats?.inProgress} meta={`${stats?.todo ?? 0} in todo`} />
        </Grid>
        <Grid item xs={6} md={3}>
          <StatCard label="Completed" value={stats?.completed} meta={`${stats?.completionRate ?? 0}% completion rate`} />
        </Grid>
        <Grid item xs={6} md={3}>
          <StatCard label="Overdue" value={stats?.overdue} meta={`${stats?.dueToday ?? 0} due today`} />
        </Grid>
      </Grid>

      {!hasActiveFocus && (
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={12} lg={8}>
            <ActivityChart
              activity={stats?.activity || []}
              completionRate={stats?.completionRate || 0}
            />
          </Grid>
          <Grid item xs={12} lg={4}>
            <Card elevation={0} sx={{ p: 3, height: '100%', display: 'flex', flexDirection: 'column' }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography sx={{ fontSize: 15, fontWeight: 500 }}>Due soon</Typography>
                <Typography className="mono tabular" sx={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  {stats?.dueSoon?.length || 0}
                </Typography>
              </Box>

              {!stats?.dueSoon?.length ? (
                <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', py: 4 }}>
                  <Typography sx={{ fontSize: 13, color: 'var(--text-muted)' }}>
                    No upcoming due dates
                  </Typography>
                </Box>
              ) : (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                  {stats.dueSoon.slice(0, 5).map((item) => {
                    const d = new Date(item.dueDate);
                    const overdue = isPast(d) && !isToday(d);
                    return (
                      <Box
                        key={item._id}
                        onClick={() => navigate(`/task/${item._id}`)}
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 1.5,
                          px: 1.5,
                          py: 1,
                          borderRadius: '8px',
                          cursor: 'pointer',
                          bgcolor: 'var(--bg-page)',
                          border: '1px solid var(--border-hairline)',
                          '&:hover': { borderColor: 'var(--border-strong)' },
                        }}
                      >
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
                          <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: PRIORITY_DOT[item.priority], flexShrink: 0 }} />
                          <Typography
                            sx={{
                              fontSize: 13.5,
                              color: 'var(--text-primary)',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {item.title}
                          </Typography>
                        </Box>
                        <Typography
                          className="mono tabular"
                          sx={{
                            fontSize: 12,
                            color: overdue ? 'var(--negative)' : 'var(--text-muted)',
                            flexShrink: 0,
                          }}
                        >
                          {format(d, 'MMM d')}
                        </Typography>
                      </Box>
                    );
                  })}
                </Box>
              )}
            </Card>
          </Grid>
        </Grid>
      )}

      <Box
        component="form"
        onSubmit={handleQuickAdd}
        sx={{
          display: 'flex',
          gap: 1.5,
          mb: 2,
          p: 1,
          borderRadius: '10px',
          bgcolor: 'var(--bg-card)',
          border: '1px solid var(--border-hairline)',
        }}
      >
        <TextField
          size="small"
          fullWidth
          value={quickTitle}
          onChange={(e) => setQuickTitle(e.target.value)}
          placeholder="Quick add a task and press Enter"
          variant="standard"
          InputProps={{
            disableUnderline: true,
            startAdornment: (
              <InputAdornment position="start" sx={{ pl: 1 }}>
                <Plus size={16} strokeWidth={1.5} color="var(--text-muted)" />
              </InputAdornment>
            ),
            sx: { fontSize: 14, py: 0.5 },
          }}
        />
        <Button
          type="submit"
          variant="contained"
          size="small"
          disabled={!quickTitle.trim() || quickSubmitting}
          sx={{
            bgcolor: 'var(--accent)',
            color: '#fdfbf7',
            px: 2,
            flexShrink: 0,
            '&:hover': { bgcolor: 'var(--accent-hover)' },
          }}
        >
          Add
        </Button>
      </Box>

      <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap', mb: 2, alignItems: 'center' }}>
        <TextField
          placeholder="Filter by title or tag"
          value={filters.search}
          onChange={(e) => setFilter('search', e.target.value)}
          size="small"
          sx={{ flex: 1, minWidth: 200, bgcolor: 'var(--bg-card)' }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Search size={15} strokeWidth={1.5} color="var(--text-muted)" />
              </InputAdornment>
            ),
          }}
        />

        <FormControl size="small" sx={{ minWidth: 136, bgcolor: 'var(--bg-card)' }}>
          <Select value={filters.status} onChange={(e) => setFilter('status', e.target.value)} displayEmpty>
            <MenuItem value="">All status</MenuItem>
            <MenuItem value="todo">Todo</MenuItem>
            <MenuItem value="in-progress">In progress</MenuItem>
            <MenuItem value="completed">Completed</MenuItem>
          </Select>
        </FormControl>

        <FormControl size="small" sx={{ minWidth: 136, bgcolor: 'var(--bg-card)' }}>
          <Select value={filters.priority} onChange={(e) => setFilter('priority', e.target.value)} displayEmpty>
            <MenuItem value="">All priority</MenuItem>
            <MenuItem value="low">Low</MenuItem>
            <MenuItem value="medium">Medium</MenuItem>
            <MenuItem value="high">High</MenuItem>
          </Select>
        </FormControl>

        <FormControl size="small" sx={{ minWidth: 136, bgcolor: 'var(--bg-card)' }}>
          <Select value={filters.sortBy} onChange={(e) => setFilter('sortBy', e.target.value)}>
            <MenuItem value="createdAt">Created date</MenuItem>
            <MenuItem value="dueDate">Due date</MenuItem>
            <MenuItem value="priority">Priority</MenuItem>
            <MenuItem value="title">Title</MenuItem>
          </Select>
        </FormControl>

        <IconButton
          aria-label="Toggle sort order"
          onClick={() => setFilter('order', filters.order === 'asc' ? 'desc' : 'asc')}
          sx={{
            width: 38,
            height: 38,
            borderRadius: '8px',
            bgcolor: 'var(--bg-card)',
            border: '1px solid var(--border-strong)',
            color: 'var(--text-secondary)',
          }}
        >
          {filters.order === 'asc' ? <ArrowUp size={16} strokeWidth={1.5} /> : <ArrowDown size={16} strokeWidth={1.5} />}
        </IconButton>
      </Box>

      {selectedIds.length > 0 && (
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 1.5,
            px: 2,
            py: 1.25,
            mb: 2,
            borderRadius: '10px',
            bgcolor: 'var(--bg-raised)',
            border: '1px solid var(--border-strong)',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Checkbox
              size="small"
              checked={selectedIds.length === tasks.length && tasks.length > 0}
              indeterminate={selectedIds.length > 0 && selectedIds.length < tasks.length}
              onChange={toggleSelectAll}
              sx={{ p: 0.5 }}
            />
            <Typography className="tabular" sx={{ fontSize: 13.5, fontWeight: 500 }}>
              {selectedIds.length} selected
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
            <Button size="small" variant="outlined" onClick={() => bulkUpdate(selectedIds, { status: 'completed' })}>
              Mark completed
            </Button>
            <Button size="small" variant="outlined" onClick={() => bulkUpdate(selectedIds, { status: 'in-progress' })}>
              Mark in progress
            </Button>
            <Button size="small" variant="outlined" color="error" onClick={() => bulkDelete(selectedIds)}>
              Delete
            </Button>
          </Box>
        </Box>
      )}

      {error ? (
        <Card elevation={0} sx={{ textAlign: 'center', py: 6, px: 3 }}>
          <Typography sx={{ fontSize: 16, fontWeight: 500, mb: 0.5 }}>
            Unable to load tasks
          </Typography>
          <Typography sx={{ fontSize: 13.5, color: 'var(--text-muted)', mb: 2.5 }}>
            {error}
          </Typography>
          <Button variant="outlined" startIcon={<RotateCcw size={15} strokeWidth={1.5} />} onClick={refetch}>
            Retry
          </Button>
        </Card>
      ) : loading ? (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} variant="rounded" height={58} sx={{ borderRadius: '10px' }} />
          ))}
        </Box>
      ) : tasks.length === 0 ? (
        <Card elevation={0} sx={{ textAlign: 'center', py: 7, px: 3 }}>
          <Calendar size={28} strokeWidth={1.5} color="var(--text-muted)" />
          <Typography sx={{ fontSize: 16, fontWeight: 500, mt: 1.5, mb: 0.5 }}>
            No tasks found
          </Typography>
          <Typography sx={{ fontSize: 13.5, color: 'var(--text-muted)', mb: 3 }}>
            {filters.search || hasActiveFocus ? 'Try clearing your active filters' : 'Create your first task to get started'}
          </Typography>
          <Button
            variant="contained"
            startIcon={<Plus size={15} strokeWidth={1.75} />}
            onClick={() => navigate('/create')}
            sx={{ bgcolor: 'var(--accent)', color: '#fdfbf7', '&:hover': { bgcolor: 'var(--accent-hover)' } }}
          >
            New task
          </Button>
        </Card>
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
          {tasks.map((task) => (
            <TaskRow
              key={task._id}
              task={task}
              selected={selectedIds.includes(task._id)}
              onSelect={toggleSelect}
              onDelete={(id) => setDeleteId(id)}
              onStatusChange={(id, status) => {
                updateStatus(id, status);
                outlet?.refreshSummary?.();
              }}
              onTogglePin={togglePin}
            />
          ))}
        </Box>
      )}

      {pagination.pages > 1 && (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
          <Pagination
            count={pagination.pages}
            page={pagination.page}
            onChange={(e, page) => setFilter('page', page)}
            shape="rounded"
          />
        </Box>
      )}

      <Dialog
        open={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        PaperProps={{ sx: { borderRadius: '12px', border: '1px solid var(--border-strong)' } }}
      >
        <DialogTitle sx={{ fontWeight: 500 }}>Delete task</DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ fontSize: 14 }}>
            This task will be permanently removed.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setDeleteId(null)}>Cancel</Button>
          <Button
            onClick={async () => {
              if (deleteId) {
                await deleteTask(deleteId);
                setDeleteId(null);
                outlet?.refreshSummary?.();
              }
            }}
            variant="contained"
            color="error"
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
