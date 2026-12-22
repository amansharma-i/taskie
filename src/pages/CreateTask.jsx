import { useState } from 'react';
import { useNavigate, useSearchParams, useOutletContext } from 'react-router-dom';
import { Box, Card, Typography, Button } from '@mui/material';
import { ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import { taskAPI } from '../services/api';
import { useDocumentHead } from '../hooks/useDocumentHead';
import TaskFormFields from '../components/tasks/TaskFormFields';

export default function CreateTask() {
  useDocumentHead('New task', 'Create a new task with subtasks, tags, priority, and due date in Taskie.');
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const outlet = useOutletContext();
  const initialStatus = searchParams.get('status');

  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    title: '',
    description: '',
    status: ['todo', 'in-progress', 'completed'].includes(initialStatus) ? initialStatus : 'todo',
    priority: 'medium',
    dueDate: '',
    tags: [],
    subtasks: [],
    pinned: false,
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      toast.error('Title is required');
      return;
    }
    setLoading(true);
    try {
      const data = { ...form };
      if (!data.dueDate) delete data.dueDate;
      await taskAPI.create(data);
      toast.success('Task created');
      outlet?.refreshSummary?.();
      navigate('/');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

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
        New task
      </Typography>
      <Card elevation={0} sx={{ p: { xs: 2.5, sm: 3.5 } }}>
        <TaskFormFields
          form={form}
          setForm={setForm}
          onSubmit={handleSubmit}
          onCancel={() => navigate(-1)}
          loading={loading}
          submitLabel={loading ? 'Creating...' : 'Create task'}
        />
      </Card>
    </Box>
  );
}
