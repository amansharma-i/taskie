import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import { Box, Card, Typography, Button, Skeleton, IconButton } from '@mui/material';
import { Plus, Pin, CheckSquare, LayoutList, RotateCcw } from 'lucide-react';
import { format, isPast, isToday } from 'date-fns';
import toast from 'react-hot-toast';
import { taskAPI } from '../services/api';
import { useDocumentHead } from '../hooks/useDocumentHead';

const COLUMNS = [
  { id: 'todo', title: 'Todo' },
  { id: 'in-progress', title: 'In progress' },
  { id: 'completed', title: 'Completed' },
];

const PRIORITY_DOT = {
  high: 'var(--negative)',
  medium: 'var(--warning)',
  low: 'var(--text-muted)',
};

export default function Board() {
  useDocumentHead('Board', 'Drag-and-drop Kanban board for managing task status in Taskie.');
  const navigate = useNavigate();
  const outlet = useOutletContext();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [dragId, setDragId] = useState(null);
  const [dragOverCol, setDragOverCol] = useState(null);

  const fetchBoard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await taskAPI.getAll({ limit: 100 });
      setTasks(res.data || []);
    } catch (err) {
      setError(err.message);
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBoard();
  }, [fetchBoard]);

  const moveTask = async (taskId, targetStatus) => {
    const existing = tasks.find((t) => t._id === taskId);
    if (!existing || existing.status === targetStatus) return;

    setTasks((prev) =>
      prev.map((t) => (t._id === taskId ? { ...t, status: targetStatus } : t))
    );

    try {
      await taskAPI.update(taskId, { status: targetStatus });
      toast.success('Moved task');
      outlet?.refreshSummary?.();
    } catch (err) {
      toast.error(err.message);
      fetchBoard();
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', mb: 3, gap: 2, flexWrap: 'wrap' }}>
        <Box>
          <Typography variant="h4" component="h1">Board</Typography>
          <Typography sx={{ fontSize: 14, color: 'var(--text-secondary)', mt: 0.5 }}>
            Drag tasks across columns to update status
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            variant="outlined"
            size="small"
            startIcon={<LayoutList size={15} strokeWidth={1.5} />}
            onClick={() => navigate('/')}
          >
            List
          </Button>
          <Button
            variant="contained"
            size="small"
            startIcon={<Plus size={15} strokeWidth={1.75} />}
            onClick={() => navigate('/create')}
            sx={{ bgcolor: 'var(--accent)', color: '#fdfbf7', '&:hover': { bgcolor: 'var(--accent-hover)' } }}
          >
            New task
          </Button>
        </Box>
      </Box>

      {error ? (
        <Card elevation={0} sx={{ textAlign: 'center', py: 6, px: 3 }}>
          <Typography sx={{ fontSize: 16, fontWeight: 500, mb: 0.5 }}>
            Unable to load board
          </Typography>
          <Typography sx={{ fontSize: 13.5, color: 'var(--text-muted)', mb: 2.5 }}>
            {error}
          </Typography>
          <Button variant="outlined" startIcon={<RotateCcw size={15} strokeWidth={1.5} />} onClick={fetchBoard}>
            Retry
          </Button>
        </Card>
      ) : loading ? (
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' }, gap: 2 }}>
          {[1, 2, 3].map((col) => (
            <Skeleton key={col} variant="rounded" height={420} sx={{ borderRadius: '12px' }} />
          ))}
        </Box>
      ) : (
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' },
            gap: 2,
            alignItems: 'start',
          }}
        >
          {COLUMNS.map((col) => {
            const colTasks = tasks.filter((t) => t.status === col.id);
            const isOver = dragOverCol === col.id;
            return (
              <Box
                key={col.id}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOverCol(col.id);
                }}
                onDragLeave={() => setDragOverCol(null)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragOverCol(null);
                  if (dragId) {
                    moveTask(dragId, col.id);
                    setDragId(null);
                  }
                }}
                sx={{
                  p: 1.5,
                  borderRadius: '12px',
                  bgcolor: 'var(--bg-sidebar)',
                  border: isOver ? '1px solid var(--accent)' : '1px solid var(--border-hairline)',
                  minHeight: 420,
                  transition: 'border-color 140ms var(--ease-out)',
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', px: 1, pb: 1.5 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Typography sx={{ fontSize: 14, fontWeight: 500 }}>{col.title}</Typography>
                    <Typography className="mono tabular" sx={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      {colTasks.length}
                    </Typography>
                  </Box>
                  <IconButton
                    size="small"
                    aria-label={`Add task to ${col.title}`}
                    onClick={() => navigate(`/create?status=${col.id}`)}
                    sx={{ color: 'var(--text-muted)' }}
                  >
                    <Plus size={15} strokeWidth={1.5} />
                  </IconButton>
                </Box>

                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                  {colTasks.map((task) => {
                    const dueObj = task.dueDate ? new Date(task.dueDate) : null;
                    const overdue = dueObj && task.status !== 'completed' && isPast(dueObj) && !isToday(dueObj);
                    const doneSub = task.subtasks?.filter((s) => s.completed).length || 0;
                    const totalSub = task.subtasks?.length || 0;

                    return (
                      <Card
                        key={task._id}
                        elevation={0}
                        draggable
                        onDragStart={() => setDragId(task._id)}
                        onDragEnd={() => {
                          setDragId(null);
                          setDragOverCol(null);
                        }}
                        onClick={() => navigate(`/task/${task._id}`)}
                        sx={{
                          p: 2,
                          cursor: 'grab',
                          borderRadius: '10px',
                          opacity: dragId === task._id ? 0.5 : 1,
                          transition: 'border-color 140ms var(--ease-out), opacity 140ms var(--ease-out)',
                          '&:hover': { borderColor: 'var(--border-strong)' },
                        }}
                      >
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 1, mb: 1 }}>
                          <Typography sx={{ fontSize: 14, fontWeight: 500, color: 'var(--text-primary)' }}>
                            {task.title}
                          </Typography>
                          {task.pinned && <Pin size={13} strokeWidth={1.5} color="var(--accent)" />}
                        </Box>

                        {task.description && (
                          <Typography
                            sx={{
                              fontSize: 12.5,
                              color: 'var(--text-muted)',
                              mb: 1.5,
                              display: '-webkit-box',
                              WebkitLineClamp: 2,
                              WebkitBoxOrient: 'vertical',
                              overflow: 'hidden',
                            }}
                          >
                            {task.description}
                          </Typography>
                        )}

                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, mt: 1 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: PRIORITY_DOT[task.priority] }} />
                            <Typography sx={{ fontSize: 12, color: 'var(--text-secondary)', textTransform: 'capitalize' }}>
                              {task.priority}
                            </Typography>
                            {totalSub > 0 && (
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: 'var(--text-muted)', ml: 0.5 }}>
                                <CheckSquare size={12} strokeWidth={1.5} />
                                <Typography className="mono tabular" sx={{ fontSize: 11.5 }}>
                                  {doneSub}/{totalSub}
                                </Typography>
                              </Box>
                            )}
                          </Box>

                          {dueObj && (
                            <Typography
                              className="mono tabular"
                              sx={{
                                fontSize: 11.5,
                                color: overdue ? 'var(--negative)' : 'var(--text-muted)',
                              }}
                            >
                              {format(dueObj, 'MMM d')}
                            </Typography>
                          )}
                        </Box>
                      </Card>
                    );
                  })}
                </Box>
              </Box>
            );
          })}
        </Box>
      )}
    </Box>
  );
}
