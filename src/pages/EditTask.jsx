import { useState, useEffect } from 'react';
import { useNavigate, useParams, useOutletContext } from 'react-router-dom';
import { Box, Card, Typography, Button, Skeleton } from '@mui/material';
import { ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import { taskAPI } from '../services/api';
import { useDocumentHead } from '../hooks/useDocumentHead';
import TaskFormFields from '../components/tasks/TaskFormFields';

export default function EditTask() {
  useDocumentHead('Edit task', 'Update task details, subtasks, tags, and due date in Taskie.');
  const { id } = useParams();
  const navigate = useNavigate();
  const outlet = useOutletContext();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [form, setForm] = useState({
    title: '',
    description: '',
    status: 'todo',
    priority: 'medium',
    dueDate: '',
    tags: [],
    subtasks: [],
    pinned: false,
  });

  useEffect(() => {
    (async () => {
      try {
        const res = await taskAPI.getById(id);
        const t = res.data;
        setForm({
          title: t.title,
          description: t.description || '',
          status: t.status,
          priority: t.priority,
          dueDate: t.dueDate ? t.dueDate.split('T')[0] : '',
          tags: t.tags || [],
          subtasks: t.subtasks || [],
          pinned: Boolean(t.pinned),
        });
      } catch {
        toast.error('Task not found');
        navigate('/');
      } finally {
        setFetching(false);
      }
    })();
  }, [id, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      toast.error('Title is required');
      return;
    }
    setLoading(true);
    try {
      const data = { ...form };
      if (!data.dueDate) data.dueDate = null;
      await taskAPI.update(id, data);
      toast.success('Task updated');
      outlet?.refreshSummary?.();
      navigate(`/task/${id}`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <Box maxWidth={680} mx="auto" sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {[1, 2, 3, 4].map((i) => (
          <Skeleton key={i} variant="rounded" height={52} />
        ))}
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 680, mx: 'auto' }}>
      <Button
        startIcon={<ArrowLeft size={16} strokeWidth={1.5} />}
        onClick={() => navigate(-1)}
        sx={{ mb: 2, color: 'var(--text-secondary)', px: 1 }}
      >
        Back
      </Button>
      <Typography variant="h4" sx={{ mb: 3 }}>
        Edit task
      </Typography>
      <Card elevation={0} sx={{ p: { xs: 2.5, sm: 3.5 } }}>
        <TaskFormFields
          form={form}
          setForm={setForm}
          onSubmit={handleSubmit}
          onCancel={() => navigate(-1)}
          loading={loading}
          submitLabel={loading ? 'Saving...' : 'Save changes'}
        />
      </Card>
    </Box>
  );
}
