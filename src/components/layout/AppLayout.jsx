import { useState, useEffect, useCallback } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Box,
  Drawer,
  AppBar,
  Toolbar,
  IconButton,
  Typography,
  Button,
  useMediaQuery,
  useTheme,
  Popover,
} from '@mui/material';
import {
  Menu,
  LayoutList,
  Kanban,
  Plus,
  CalendarClock,
  AlertCircle,
  Pin,
  Search,
  Sun,
  Moon,
  Bell,
  Hash,
} from 'lucide-react';
import { format } from 'date-fns';
import { taskAPI } from '../../services/api';
import CommandPalette from '../common/CommandPalette';

const SIDEBAR_WIDTH = 248;

function TaskieMark() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="2" y="2" width="20" height="20" rx="5" fill="var(--accent)" />
      <path
        d="M7.5 12.2L10.6 15.2L16.5 9"
        stroke="#FDFBF7"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function AppLayout({ dark, setDark }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifAnchor, setNotifAnchor] = useState(null);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [summary, setSummary] = useState(null);

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const location = useLocation();
  const navigate = useNavigate();

  const loadSummary = useCallback(() => {
    taskAPI
      .getStats()
      .then((res) => setSummary(res.data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    loadSummary();
  }, [loadSummary, location.pathname, location.search]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
        return;
      }
      const tag = document.activeElement?.tagName?.toLowerCase();
      const isTyping = tag === 'input' || tag === 'textarea' || document.activeElement?.isContentEditable;
      if (!isTyping && !paletteOpen && e.key.toLowerCase() === 'n' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        navigate('/create');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [navigate, paletteOpen]);

  const searchParams = new URLSearchParams(location.search);
  const activeDue = searchParams.get('due');
  const activePinned = searchParams.get('pinned');
  const activeTag = searchParams.get('tag');

  const primaryNav = [
    {
      to: '/',
      label: 'Overview',
      icon: LayoutList,
      count: summary?.total,
      active: location.pathname === '/' && !activeDue && !activePinned && !activeTag,
    },
    {
      to: '/board',
      label: 'Board',
      icon: Kanban,
      count: summary ? summary.todo + summary.inProgress : undefined,
      active: location.pathname === '/board',
    },
    {
      to: '/create',
      label: 'New task',
      icon: Plus,
      shortcut: 'N',
      active: location.pathname === '/create',
    },
  ];

  const focusNav = [
    {
      to: '/?due=today',
      label: 'Due today',
      icon: CalendarClock,
      count: summary?.dueToday,
      active: location.pathname === '/' && activeDue === 'today',
    },
    {
      to: '/?due=overdue',
      label: 'Overdue',
      icon: AlertCircle,
      count: summary?.overdue,
      alert: (summary?.overdue || 0) > 0,
      active: location.pathname === '/' && activeDue === 'overdue',
    },
    {
      to: '/?pinned=true',
      label: 'Pinned',
      icon: Pin,
      count: summary?.pinned,
      active: location.pathname === '/' && activePinned === 'true',
    },
  ];

  const attentionItems = summary?.dueSoon || [];

  const renderNavItem = (item) => {
    const Icon = item.icon;
    return (
      <Box
        key={item.to}
        component={Link}
        to={item.to}
        onClick={() => isMobile && setMobileOpen(false)}
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          px: 1.5,
          height: 36,
          mb: 0.5,
          borderRadius: '8px',
          textDecoration: 'none',
          bgcolor: item.active ? 'var(--bg-raised)' : 'transparent',
          color: item.active ? 'var(--text-primary)' : 'var(--text-secondary)',
          border: item.active ? '1px solid var(--border-hairline)' : '1px solid transparent',
          transition: 'background-color 140ms var(--ease-out), color 140ms var(--ease-out)',
          '&:hover': {
            bgcolor: 'var(--bg-raised)',
            color: 'var(--text-primary)',
          },
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0 }}>
          <Icon
            size={16}
            strokeWidth={1.5}
            color={item.active ? 'var(--accent)' : 'var(--text-muted)'}
          />
          <Typography
            sx={{
              fontSize: 14,
              fontWeight: item.active ? 500 : 400,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {item.label}
          </Typography>
        </Box>
        {item.shortcut ? (
          <span className="keycap">{item.shortcut}</span>
        ) : typeof item.count === 'number' ? (
          <Typography
            className="mono tabular"
            sx={{
              fontSize: 12,
              color: item.alert ? 'var(--negative)' : 'var(--text-muted)',
            }}
          >
            {item.count}
          </Typography>
        ) : null}
      </Box>
    );
  };

  const drawerContent = (
    <Box
      component="nav"
      aria-label="Primary navigation"
      sx={{
        p: 2,
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        bgcolor: 'var(--bg-sidebar)',
      }}
    >
      <Box
        component={Link}
        to="/"
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1.25,
          px: 1,
          py: 1,
          mb: 3,
          textDecoration: 'none',
          color: 'var(--text-primary)',
        }}
      >
        <TaskieMark />
        <Typography sx={{ fontWeight: 600, fontSize: 17, letterSpacing: '-0.02em' }}>
          Taskie
        </Typography>
      </Box>

      <Box sx={{ mb: 3 }}>
        <Typography sx={{ fontSize: 12, color: 'var(--text-muted)', px: 1.5, mb: 1 }}>
          Workspace
        </Typography>
        {primaryNav.map(renderNavItem)}
      </Box>

      <Box sx={{ mb: 3 }}>
        <Typography sx={{ fontSize: 12, color: 'var(--text-muted)', px: 1.5, mb: 1 }}>
          Focus
        </Typography>
        {focusNav.map(renderNavItem)}
      </Box>

      {summary?.tags?.length > 0 && (
        <Box sx={{ flex: 1, overflowY: 'auto' }}>
          <Typography sx={{ fontSize: 12, color: 'var(--text-muted)', px: 1.5, mb: 1 }}>
            Tags
          </Typography>
          {summary.tags.slice(0, 6).map((t) => {
            const isActive = location.pathname === '/' && activeTag === t.name;
            return (
              <Box
                key={t.name}
                component={Link}
                to={`/?tag=${encodeURIComponent(t.name)}`}
                onClick={() => isMobile && setMobileOpen(false)}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  px: 1.5,
                  height: 32,
                  mb: 0.25,
                  borderRadius: '8px',
                  textDecoration: 'none',
                  bgcolor: isActive ? 'var(--bg-raised)' : 'transparent',
                  color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                  '&:hover': { bgcolor: 'var(--bg-raised)', color: 'var(--text-primary)' },
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0 }}>
                  <Hash size={14} strokeWidth={1.5} color="var(--text-muted)" />
                  <Typography sx={{ fontSize: 13.5, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {t.name}
                  </Typography>
                </Box>
                <Typography className="mono tabular" sx={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                  {t.count}
                </Typography>
              </Box>
            );
          })}
        </Box>
      )}

      <Box
        sx={{
          mt: 'auto',
          pt: 2,
          borderTop: '1px solid var(--border-hairline)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          px: 1,
        }}
      >
        <Typography sx={{ fontSize: 12, color: 'var(--text-muted)' }}>
          Quick search
        </Typography>
        <Box sx={{ display: 'flex', gap: 0.5 }}>
          <span className="keycap">Ctrl</span>
          <span className="keycap">K</span>
        </Box>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'var(--bg-page)' }}>
      {isMobile ? (
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          sx={{
            '& .MuiDrawer-paper': {
              width: SIDEBAR_WIDTH,
              borderRight: '1px solid var(--border-hairline)',
              bgcolor: 'var(--bg-sidebar)',
            },
          }}
        >
          {drawerContent}
        </Drawer>
      ) : (
        <Drawer
          variant="permanent"
          sx={{
            width: SIDEBAR_WIDTH,
            flexShrink: 0,
            '& .MuiDrawer-paper': {
              width: SIDEBAR_WIDTH,
              border: 'none',
              borderRight: '1px solid var(--border-hairline)',
              bgcolor: 'var(--bg-sidebar)',
            },
          }}
        >
          {drawerContent}
        </Drawer>
      )}

      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <AppBar
          position="sticky"
          elevation={0}
          sx={{
            bgcolor: 'var(--bg-page)',
            borderBottom: '1px solid var(--border-hairline)',
            color: 'var(--text-primary)',
          }}
        >
          <Toolbar sx={{ minHeight: '56px !important', px: { xs: 2, md: 4 }, gap: 1.5 }}>
            {isMobile && (
              <IconButton
                edge="start"
                onClick={() => setMobileOpen(true)}
                aria-label="Open navigation"
                sx={{ color: 'var(--text-secondary)' }}
              >
                <Menu size={18} strokeWidth={1.5} />
              </IconButton>
            )}

            <Box
              onClick={() => setPaletteOpen(true)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && setPaletteOpen(true)}
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                width: { xs: '100%', sm: 280 },
                height: 36,
                px: 1.5,
                borderRadius: '8px',
                bgcolor: 'var(--bg-card)',
                border: '1px solid var(--border-hairline)',
                cursor: 'pointer',
                transition: 'border-color 140ms var(--ease-out)',
                '&:hover': { borderColor: 'var(--border-strong)' },
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Search size={15} strokeWidth={1.5} color="var(--text-muted)" />
                <Typography sx={{ fontSize: 13.5, color: 'var(--text-muted)' }}>
                  Search
                </Typography>
              </Box>
              <Box sx={{ display: { xs: 'none', sm: 'flex' }, gap: 0.5 }}>
                <span className="keycap">Ctrl</span>
                <span className="keycap">K</span>
              </Box>
            </Box>

            <Box sx={{ flex: 1 }} />

            <IconButton
              onClick={() => setDark(!dark)}
              aria-label="Toggle theme"
              sx={{
                width: 36,
                height: 36,
                borderRadius: '8px',
                color: 'var(--text-secondary)',
                '&:hover': { bgcolor: 'var(--bg-raised)' },
              }}
            >
              {dark ? <Sun size={17} strokeWidth={1.5} /> : <Moon size={17} strokeWidth={1.5} />}
            </IconButton>

            <IconButton
              onClick={(e) => setNotifAnchor(e.currentTarget)}
              aria-label="Upcoming deadlines"
              sx={{
                width: 36,
                height: 36,
                borderRadius: '8px',
                color: 'var(--text-secondary)',
                position: 'relative',
                '&:hover': { bgcolor: 'var(--bg-raised)' },
              }}
            >
              <Bell size={17} strokeWidth={1.5} />
              {(summary?.overdue || 0) + (summary?.dueToday || 0) > 0 && (
                <Box
                  sx={{
                    position: 'absolute',
                    top: 8,
                    right: 8,
                    width: 7,
                    height: 7,
                    borderRadius: '50%',
                    bgcolor: 'var(--accent)',
                  }}
                />
              )}
            </IconButton>

            <Button
              variant="contained"
              size="small"
              startIcon={<Plus size={15} strokeWidth={1.75} />}
              onClick={() => navigate('/create')}
              sx={{
                height: 36,
                px: 2,
                bgcolor: 'var(--accent)',
                color: '#fdfbf7',
                '&:hover': { bgcolor: 'var(--accent-hover)' },
              }}
            >
              New task
            </Button>
          </Toolbar>
        </AppBar>

        <Popover
          open={Boolean(notifAnchor)}
          anchorEl={notifAnchor}
          onClose={() => setNotifAnchor(null)}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
          transformOrigin={{ vertical: 'top', horizontal: 'right' }}
          PaperProps={{
            sx: {
              borderRadius: '12px',
              width: 320,
              mt: 1,
              bgcolor: 'var(--bg-card)',
              border: '1px solid var(--border-strong)',
              boxShadow: 2,
            },
          }}
        >
          <Box sx={{ px: 2, py: 1.5, borderBottom: '1px solid var(--border-hairline)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography sx={{ fontWeight: 500, fontSize: 14 }}>Upcoming deadlines</Typography>
            <Typography className="mono tabular" sx={{ fontSize: 12, color: 'var(--text-muted)' }}>
              {attentionItems.length}
            </Typography>
          </Box>
          {attentionItems.length === 0 ? (
            <Box sx={{ py: 4, textAlign: 'center' }}>
              <Typography sx={{ fontSize: 13, color: 'var(--text-muted)' }}>
                No upcoming deadlines
              </Typography>
            </Box>
          ) : (
            <Box sx={{ p: 1 }}>
              {attentionItems.map((item) => (
                <Box
                  key={item._id}
                  onClick={() => {
                    setNotifAnchor(null);
                    navigate(`/task/${item._id}`);
                  }}
                  sx={{
                    px: 1.5,
                    py: 1,
                    borderRadius: '8px',
                    cursor: 'pointer',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 1.5,
                    '&:hover': { bgcolor: 'var(--bg-raised)' },
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: 13,
                      color: 'var(--text-primary)',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {item.title}
                  </Typography>
                  <Typography className="mono tabular" sx={{ fontSize: 11.5, color: 'var(--text-muted)', flexShrink: 0 }}>
                    {format(new Date(item.dueDate), 'MMM d')}
                  </Typography>
                </Box>
              ))}
            </Box>
          )}
        </Popover>

        <Box
          component="main"
          sx={{
            flex: 1,
            p: { xs: 2, md: 4 },
            maxWidth: 1520,
            mx: 'auto',
            width: '100%',
          }}
        >
          <Outlet context={{ refreshSummary: loadSummary }} />
        </Box>
      </Box>

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        dark={dark}
        setDark={setDark}
      />
    </Box>
  );
}
