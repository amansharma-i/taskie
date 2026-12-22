import { useState, useEffect } from 'react';
import { useNavigate, useParams, Link, useOutletContext } from 'react-router-dom';
import {
  Box,
  Card,
  Typography,
  Button,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Skeleton,
  Checkbox,
  Select,
  MenuItem,
} from '@mui/material';
import { ArrowLeft, Edit3, Trash2, Pin, Calendar } from 'lucide-react';
import { format, isPast, isToday } from 'date-fns';
import toast from 'react-hot-toast';
import { taskAPI } from '../services/api';
import { useDocumentHead } from '../hooks/useDocumentHead';

const PRIORITY_DOT = {
  high: 'var(--negative)',
  medium: 'var(--warning)',
  low: 'var(--text-muted)',
};

export default function TaskDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const outlet = useOutletContext();
  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleteOpen, setDeleteOpen] = useState(false);

  useDocumentHead(task?.title || 'Task detail', task?.description || 'View and manage task details in Taskie.');

  useEffect(() => {
    (async () => {
      try {
        const res = await taskAPI.getById(id);
        setTask(res.data);
      } catch {
        toast.error('Task not found');
        navigate('/');
      } finally {
        setLoading(false);
      }
    })();
  }, [id, navigate]);

  const handleDelete = async () => {
    try {
      await taskAPI.delete(id);
      toast.success('Task deleted');
      outlet?.refreshSummary?.();
      navigate('/');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleStatusChange = async (newStatus) => {
    try {
      const res = await taskAPI.update(id, { status: newStatus });
      setTask(res.data);
      toast.success('Status updated');
      outlet?.refreshSummary?.();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleTogglePin = async () => {
    try {
      const res = await taskAPI.update(id, { pinned: !task.pinned });
      setTask(res.data);
      outlet?.refreshSummary?.();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleToggleSubtask = async (idx) => {
    const updated = task.subtasks.map((st, i) =>
      i === idx ? { ...st, completed: !st.completed } : st
    );
    setTask({ ...task, subtasks: updated });
    try {
      const res = await taskAPI.update(id, { subtasks: updated });
      setTask(res.data);
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (loading) {
    return (
      <Box maxWidth={720} mx="auto" sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} variant="rounded" height={80} />
        ))}
      </Box>
    );
  }

  if (!task) return null;

  const dueObj = task.dueDate ? new Date(task.dueDate) : null;
  const overdue = dueObj && task.status !== 'completed' && isPast(dueObj) && !isToday(dueObj);
  const doneSubtasks = task.subtasks?.filter((s) => s.completed).length || 0;

  return (
    <Box sx={{ maxWidth: 720, mx: 'auto' }}>
      <Button
        startIcon={<ArrowLeft size={16} strokeWidth={1.5} />}
        onClick={() => navigate(-1)}
        sx={{ mb: 2, color: 'var(--text-secondary)', px: 1 }}
      >
        Back
      </Button>

      <Card elevation={0} sx={{ p: { xs: 2.5, sm: 4 } }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 2, mb: 3 }}>
          <Box sx={{ minWidth: 0, flex: 1 }}>
            <Typography variant="h4" sx={{ mb: 1.5, wordBreak: 'break-word' }}>
              {task.title}
            </Typography>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
              <Select
                size="small"
                value={task.status}
                onChange={(e) => handleStatusChange(e.target.value)}
                sx={{ height: 32, fontSize: 13 }}
              >
                <MenuItem value="todo">Todo</MenuItem>
                <MenuItem value="in-progress">In progress</MenuItem>
                <MenuItem value="completed">Completed</MenuItem>
              </Select>

              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                <Box sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: PRIORITY_DOT[task.priority] }} />
                <Typography sx={{ fontSize: 13, color: 'var(--text-secondary)', textTransform: 'capitalize' }}>
                  {task.priority} priority
                </Typography>
              </Box>

              {dueObj && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, color: overdue ? 'var(--negative)' : 'var(--text-secondary)' }}>
                  <Calendar size={14} strokeWidth={1.5} />
                  <Typography className="mono tabular" sx={{ fontSize: 12.5 }}>
                    {format(dueObj, 'MMM d, yyyy')}
                  </Typography>
                </Box>
              )}
            </Box>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <IconButton
              aria-label="Pin task"
              onClick={handleTogglePin}
              sx={{ color: task.pinned ? 'var(--accent)' : 'var(--text-muted)' }}
            >
              <Pin size={17} strokeWidth={1.5} />
            </IconButton>
            <IconButton
              component={Link}
              to={`/edit/${task._id}`}
              aria-label="Edit task"
              sx={{ color: 'var(--text-secondary)' }}
            >
              <Edit3 size={17} strokeWidth={1.5} />
            </IconButton>
            <IconButton
              aria-label="Delete task"
              onClick={() => setDeleteOpen(true)}
              sx={{ color: 'var(--text-muted)', '&:hover': { color: 'var(--negative)' } }}
            >
              <Trash2 size={17} strokeWidth={1.5} />
            </IconButton>
          </Box>
        </Box>

        {task.tags?.length > 0 && (
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, mb: 3 }}>
            {task.tags.map((tag) => (
              <Typography
                key={tag}
                className="mono"
                sx={{
                  fontSize: 12,
                  color: 'var(--text-secondary)',
                  bgcolor: 'var(--bg-raised)',
                  px: 1,
                  py: 0.35,
                  borderRadius: '6px',
                }}
              >
                #{tag}
              </Typography>
            ))}
          </Box>
        )}

        <Typography
          sx={{
            fontSize: 15,
            lineHeight: 1.6,
            color: task.description ? 'var(--text-primary)' : 'var(--text-muted)',
            whiteSpace: 'pre-wrap',
            mb: 3,
          }}
        >
          {task.description || 'No description'}
        </Typography>

        {task.subtasks?.length > 0 && (
          <Box sx={{ mb: 3, pt: 2.5, borderTop: '1px solid var(--border-hairline)' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
              <Typography sx={{ fontSize: 14, fontWeight: 500 }}>Subtasks</Typography>
              <Typography className="mono tabular" sx={{ fontSize: 12, color: 'var(--text-muted)' }}>
                {doneSubtasks}/{task.subtasks.length}
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75 }}>
              {task.subtasks.map((st, idx) => (
                <Box
                  key={st._id || idx}
                  onClick={() => handleToggleSubtask(idx)}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                    px: 1.25,
                    py: 0.75,
                    borderRadius: '8px',
                    cursor: 'pointer',
                    bgcolor: 'var(--bg-page)',
                    border: '1px solid var(--border-hairline)',
                    '&:hover': { borderColor: 'var(--border-strong)' },
                  }}
                >
                  <Checkbox
                    size="small"
                    checked={Boolean(st.completed)}
                    onChange={() => {}}
                    sx={{ p: 0.25 }}
                  />
                  <Typography
                    sx={{
                      fontSize: 14,
                      textDecoration: st.completed ? 'line-through' : 'none',
                      color: st.completed ? 'var(--text-muted)' : 'var(--text-primary)',
                    }}
                  >
                    {st.title}
                  </Typography>
                </Box>
              ))}
            </Box>
          </Box>
        )}

        <Box
          sx={{
            pt: 2,
            borderTop: '1px solid var(--border-hairline)',
            display: 'flex',
            gap: 3,
            flexWrap: 'wrap',
          }}
        >
          <Typography className="mono tabular" sx={{ fontSize: 12, color: 'var(--text-muted)' }}>
            Created {format(new Date(task.createdAt), 'MMM d, yyyy')}
          </Typography>
          <Typography className="mono tabular" sx={{ fontSize: 12, color: 'var(--text-muted)' }}>
            Updated {format(new Date(task.updatedAt), 'MMM d, yyyy')}
          </Typography>
        </Box>
      </Card>

      <Dialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        PaperProps={{ sx: { borderRadius: '12px', border: '1px solid var(--border-strong)' } }}
      >
        <DialogTitle sx={{ fontWeight: 500 }}>Delete task</DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ fontSize: 14 }}>
            This task will be permanently removed.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setDeleteOpen(false)}>Cancel</Button>
          <Button onClick={handleDelete} variant="contained" color="error">
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
