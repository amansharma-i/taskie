import { useState } from 'react';
import {
  Box,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Button,
  IconButton,
  Typography,
  Checkbox,
  FormControlLabel,
  Switch,
} from '@mui/material';
import { Plus, X, Save } from 'lucide-react';

export default function TaskFormFields({
  form,
  setForm,
  onSubmit,
  onCancel,
  loading,
  submitLabel,
}) {
  const [tagInput, setTagInput] = useState('');
  const [subtaskInput, setSubtaskInput] = useState('');

  const addTag = () => {
    const clean = tagInput.trim().replace(/^#/, '');
    if (!clean) return;
    if ((form.tags || []).includes(clean) || (form.tags || []).length >= 10) {
      setTagInput('');
      return;
    }
    setForm({ ...form, tags: [...(form.tags || []), clean] });
    setTagInput('');
  };

  const removeTag = (tagToRemove) => {
    setForm({
      ...form,
      tags: (form.tags || []).filter((t) => t !== tagToRemove),
    });
  };

  const addSubtask = () => {
    const clean = subtaskInput.trim();
    if (!clean) return;
    setForm({
      ...form,
      subtasks: [...(form.subtasks || []), { title: clean, completed: false }],
    });
    setSubtaskInput('');
  };

  const toggleSubtask = (idx) => {
    const updated = (form.subtasks || []).map((st, i) =>
      i === idx ? { ...st, completed: !st.completed } : st
    );
    setForm({ ...form, subtasks: updated });
  };

  const removeSubtask = (idx) => {
    setForm({
      ...form,
      subtasks: (form.subtasks || []).filter((_, i) => i !== idx),
    });
  };

  return (
    <form onSubmit={onSubmit}>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
        <TextField
          label="Title"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          required
          fullWidth
          autoFocus
        />

        <TextField
          label="Description"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          multiline
          rows={3}
          fullWidth
        />

        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr 1fr' }, gap: 2 }}>
          <FormControl fullWidth>
            <InputLabel>Status</InputLabel>
            <Select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              label="Status"
            >
              <MenuItem value="todo">Todo</MenuItem>
              <MenuItem value="in-progress">In progress</MenuItem>
              <MenuItem value="completed">Completed</MenuItem>
            </Select>
          </FormControl>

          <FormControl fullWidth>
            <InputLabel>Priority</InputLabel>
            <Select
              value={form.priority}
              onChange={(e) => setForm({ ...form, priority: e.target.value })}
              label="Priority"
            >
              <MenuItem value="low">Low</MenuItem>
              <MenuItem value="medium">Medium</MenuItem>
              <MenuItem value="high">High</MenuItem>
            </Select>
          </FormControl>

          <TextField
            label="Due date"
            type="date"
            value={form.dueDate}
            onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
            InputLabelProps={{ shrink: true }}
            fullWidth
          />
        </Box>

        {/* Tags */}
        <Box>
          <Typography sx={{ fontSize: 13, color: 'var(--text-secondary)', mb: 1 }}>
            Tags
          </Typography>
          <Box sx={{ display: 'flex', gap: 1, mb: form.tags?.length ? 1 : 0 }}>
            <TextField
              size="small"
              fullWidth
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ',') {
                  e.preventDefault();
                  addTag();
                }
              }}
              placeholder="Type a tag and press Enter"
            />
            <Button variant="outlined" onClick={addTag} sx={{ flexShrink: 0 }}>
              Add
            </Button>
          </Box>
          {form.tags?.length > 0 && (
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
              {form.tags.map((tag) => (
                <Box
                  key={tag}
                  sx={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 0.5,
                    px: 1,
                    py: 0.5,
                    borderRadius: '6px',
                    bgcolor: 'var(--bg-raised)',
                    border: '1px solid var(--border-hairline)',
                  }}
                >
                  <Typography className="mono" sx={{ fontSize: 12 }}>
                    #{tag}
                  </Typography>
                  <IconButton
                    size="small"
                    aria-label={`Remove tag ${tag}`}
                    onClick={() => removeTag(tag)}
                    sx={{ p: 0.25, color: 'var(--text-muted)' }}
                  >
                    <X size={12} strokeWidth={1.5} />
                  </IconButton>
                </Box>
              ))}
            </Box>
          )}
        </Box>

        {/* Subtasks */}
        <Box>
          <Typography sx={{ fontSize: 13, color: 'var(--text-secondary)', mb: 1 }}>
            Subtasks
          </Typography>
          <Box sx={{ display: 'flex', gap: 1, mb: form.subtasks?.length ? 1 : 0 }}>
            <TextField
              size="small"
              fullWidth
              value={subtaskInput}
              onChange={(e) => setSubtaskInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addSubtask();
                }
              }}
              placeholder="Add a checklist item"
            />
            <Button
              variant="outlined"
              startIcon={<Plus size={14} strokeWidth={1.5} />}
              onClick={addSubtask}
              sx={{ flexShrink: 0 }}
            >
              Add
            </Button>
          </Box>

          {form.subtasks?.length > 0 && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75 }}>
              {form.subtasks.map((st, idx) => (
                <Box
                  key={idx}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    px: 1,
                    py: 0.5,
                    borderRadius: '8px',
                    bgcolor: 'var(--bg-page)',
                    border: '1px solid var(--border-hairline)',
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
                    <Checkbox
                      size="small"
                      checked={Boolean(st.completed)}
                      onChange={() => toggleSubtask(idx)}
                      sx={{ p: 0.5 }}
                    />
                    <Typography
                      sx={{
                        fontSize: 13.5,
                        textDecoration: st.completed ? 'line-through' : 'none',
                        color: st.completed ? 'var(--text-muted)' : 'var(--text-primary)',
                      }}
                    >
                      {st.title}
                    </Typography>
                  </Box>
                  <IconButton
                    size="small"
                    aria-label="Remove subtask"
                    onClick={() => removeSubtask(idx)}
                    sx={{ color: 'var(--text-muted)' }}
                  >
                    <X size={14} strokeWidth={1.5} />
                  </IconButton>
                </Box>
              ))}
            </Box>
          )}
        </Box>

        <FormControlLabel
          control={
            <Switch
              checked={Boolean(form.pinned)}
              onChange={(e) => setForm({ ...form, pinned: e.target.checked })}
            />
          }
          label={<Typography sx={{ fontSize: 14 }}>Pin task to top</Typography>}
        />

        <Box sx={{ display: 'flex', gap: 1.5, pt: 1 }}>
          <Button variant="outlined" onClick={onCancel} fullWidth>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            startIcon={<Save size={15} strokeWidth={1.5} />}
            disabled={loading}
            fullWidth
            sx={{ bgcolor: 'var(--accent)', color: '#fdfbf7', '&:hover': { bgcolor: 'var(--accent-hover)' } }}
          >
            {submitLabel}
          </Button>
        </Box>
      </Box>
    </form>
  );
}
