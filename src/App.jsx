import { Routes, Route } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import AppLayout from './components/layout/AppLayout';
import { Box, CircularProgress } from '@mui/material';

const Dashboard = lazy(() => import('./pages/Dashboard'));
const Board = lazy(() => import('./pages/Board'));
const CreateTask = lazy(() => import('./pages/CreateTask'));
const EditTask = lazy(() => import('./pages/EditTask'));
const TaskDetail = lazy(() => import('./pages/TaskDetail'));
const NotFound = lazy(() => import('./pages/NotFound'));

function PageLoader() {
  return (
    <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
      <CircularProgress size={28} sx={{ color: 'var(--accent)' }} />
    </Box>
  );
}

export default function App({ dark, setDark }) {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route path="/" element={<AppLayout dark={dark} setDark={setDark} />}>
          <Route index element={<Dashboard />} />
          <Route path="board" element={<Board />} />
          <Route path="create" element={<CreateTask />} />
          <Route path="edit/:id" element={<EditTask />} />
          <Route path="task/:id" element={<TaskDetail />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
