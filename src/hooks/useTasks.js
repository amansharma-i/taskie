import { useState, useEffect, useCallback } from 'react';
import { taskAPI } from '../services/api';
import toast from 'react-hot-toast';

export function useTasks(initialFilters = {}) {
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({ page: 1, total: 0, pages: 1, limit: 12 });
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    priority: '',
    due: '',
    tag: '',
    pinned: '',
    sortBy: 'createdAt',
    order: 'desc',
    page: 1,
    limit: 12,
    ...initialFilters,
  });

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const clean = {};
      Object.entries(filters).forEach(([k, v]) => {
        if (v !== '' && v !== null && v !== undefined) clean[k] = v;
      });
      const res = await taskAPI.getAll(clean);
      setTasks(res.data || []);
      if (res.pagination) setPagination(res.pagination);
    } catch (err) {
      setError(err.message);
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  const fetchStats = useCallback(async () => {
    try {
      const res = await taskAPI.getStats();
      setStats(res.data);
    } catch (err) {
      console.error(err);
    }
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const setFilter = useCallback((key, value) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
      page: key === 'page' ? value : 1,
    }));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters({
      search: '',
      status: '',
      priority: '',
      due: '',
      tag: '',
      pinned: '',
      sortBy: 'createdAt',
      order: 'desc',
      page: 1,
      limit: 12,
    });
  }, []);

  const createQuickTask = async (payload) => {
    try {
      const res = await taskAPI.create(payload);
      toast.success('Task created');
      fetchTasks();
      fetchStats();
      return res.data;
    } catch (err) {
      toast.error(err.message);
      return null;
    }
  };

  const deleteTask = async (id) => {
    try {
      await taskAPI.delete(id);
      toast.success('Task deleted');
      fetchTasks();
      fetchStats();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await taskAPI.update(id, { status });
      toast.success('Status updated');
      fetchTasks();
      fetchStats();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const togglePin = async (id, pinned) => {
    try {
      await taskAPI.update(id, { pinned: !pinned });
      fetchTasks();
      fetchStats();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const bulkUpdate = async (ids, updates) => {
    try {
      await taskAPI.bulkUpdate({ ids, ...updates });
      toast.success(`Updated ${ids.length} tasks`);
      fetchTasks();
      fetchStats();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const bulkDelete = async (ids) => {
    try {
      await taskAPI.bulkDelete(ids);
      toast.success(`Deleted ${ids.length} tasks`);
      fetchTasks();
      fetchStats();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return {
    tasks,
    stats,
    loading,
    error,
    pagination,
    filters,
    setFilter,
    resetFilters,
    createQuickTask,
    deleteTask,
    updateStatus,
    togglePin,
    bulkUpdate,
    bulkDelete,
    refetch: fetchTasks,
    refetchStats: fetchStats,
  };
}
