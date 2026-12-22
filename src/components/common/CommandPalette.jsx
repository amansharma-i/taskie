import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Dialog, Box, InputBase, Typography } from '@mui/material';
import {
  Search,
  LayoutList,
  Kanban,
  Plus,
  CalendarClock,
  AlertCircle,
  Pin,
  Sun,
  Moon,
  ArrowRight,
  CheckCircle2,
  Circle,
  Clock,
} from 'lucide-react';
import { taskAPI } from '../../services/api';

export default function CommandPalette({ open, onClose, dark, setDark }) {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [tasks, setTasks] = useState([]);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (!open) {
      setQuery('');
      setActiveIndex(0);
      return;
    }
    let active = true;
    taskAPI
      .getAll({ limit: 30, search: query.trim() || undefined })
      .then((res) => {
        if (active) setTasks(res.data || []);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [open, query]);

  const actions = useMemo(() => {
    const base = [
      { id: 'nav-overview', label: 'Go to Overview', group: 'Navigation', icon: LayoutList, run: () => navigate('/') },
      { id: 'nav-board', label: 'Go to Kanban Board', group: 'Navigation', icon: Kanban, run: () => navigate('/board') },
      { id: 'nav-create', label: 'Create New Task', group: 'Actions', icon: Plus, shortcut: 'N', run: () => navigate('/create') },
      { id: 'filter-today', label: 'Filter: Due Today', group: 'Views', icon: CalendarClock, run: () => navigate('/?due=today') },
      { id: 'filter-overdue', label: 'Filter: Overdue', group: 'Views', icon: AlertCircle, run: () => navigate('/?due=overdue') },
      { id: 'filter-pinned', label: 'Filter: Pinned', group: 'Views', icon: Pin, run: () => navigate('/?pinned=true') },
      {
        id: 'toggle-theme',
        label: dark ? 'Switch to Light Mode' : 'Switch to Dark Mode',
        group: 'Preferences',
        icon: dark ? Sun : Moon,
        run: () => setDark(!dark),
      },
    ];

    const q = query.trim().toLowerCase();
    const filteredActions = q ? base.filter((a) => a.label.toLowerCase().includes(q)) : base;
    const taskItems = tasks.slice(0, 6).map((t) => ({
      id: `task-${t._id}`,
      label: t.title,
      group: 'Tasks',
      meta: t.priority,
      status: t.status,
      icon: t.status === 'completed' ? CheckCircle2 : t.status === 'in-progress' ? Clock : Circle,
      run: () => navigate(`/task/${t._id}`),
    }));

    return [...taskItems, ...filteredActions];
  }, [query, tasks, dark, navigate, setDark]);

  useEffect(() => {
    setActiveIndex(0);
  }, [actions.length, query]);

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((i) => (actions.length ? (i + 1) % actions.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) => (actions.length ? (i - 1 + actions.length) % actions.length : 0));
    } else if (e.key === 'Enter' && actions[activeIndex]) {
      e.preventDefault();
      actions[activeIndex].run();
      onClose();
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      PaperProps={{
        sx: {
          borderRadius: '14px',
          border: '1px solid var(--border-strong)',
          bgcolor: 'var(--bg-card)',
          boxShadow: 2,
          overflow: 'hidden',
          mt: '-12vh',
        },
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          px: 2,
          height: 52,
          borderBottom: '1px solid var(--border-hairline)',
        }}
      >
        <Search size={16} strokeWidth={1.5} color="var(--text-muted)" />
        <InputBase
          autoFocus
          fullWidth
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Search tasks or jump to a view"
          sx={{ fontSize: 14, color: 'var(--text-primary)' }}
        />
        <span className="keycap">Esc</span>
      </Box>

      <Box sx={{ maxHeight: 360, overflowY: 'auto', p: 1 }}>
        {actions.length === 0 ? (
          <Box sx={{ py: 5, textAlign: 'center' }}>
            <Typography sx={{ fontSize: 13, color: 'var(--text-muted)' }}>
              No matching tasks or commands
            </Typography>
          </Box>
        ) : (
          actions.map((item, idx) => {
            const Icon = item.icon;
            const isActive = idx === activeIndex;
            return (
              <Box
                key={item.id}
                onMouseEnter={() => setActiveIndex(idx)}
                onClick={() => {
                  item.run();
                  onClose();
                }}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  px: 1.5,
                  height: 38,
                  borderRadius: '8px',
                  cursor: 'pointer',
                  bgcolor: isActive ? 'var(--bg-raised)' : 'transparent',
                  transition: 'background-color 120ms var(--ease-out)',
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0 }}>
                  <Icon
                    size={16}
                    strokeWidth={1.5}
                    color={isActive ? 'var(--accent)' : 'var(--text-muted)'}
                  />
                  <Typography
                    sx={{
                      fontSize: 13.5,
                      color: 'var(--text-primary)',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {item.label}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexShrink: 0, ml: 2 }}>
                  <Typography className="mono" sx={{ fontSize: 11, color: 'var(--text-muted)' }}>
                    {item.meta || item.group}
                  </Typography>
                  {item.shortcut ? (
                    <span className="keycap">{item.shortcut}</span>
                  ) : isActive ? (
                    <ArrowRight size={14} strokeWidth={1.5} color="var(--text-muted)" />
                  ) : null}
                </Box>
              </Box>
            );
          })
        )}
      </Box>
    </Dialog>
  );
}
