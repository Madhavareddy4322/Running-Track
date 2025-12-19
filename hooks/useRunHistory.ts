import { useState, useEffect } from 'react';
import { RunData, RunStats } from '@/types/run';
import { runService } from '@/services/runService';

export function useRunHistory() {
  const [runs, setRuns] = useState<RunData[]>([]);
  const [stats, setStats] = useState<RunStats>({
    totalRuns: 0,
    totalDistance: 0,
    totalDuration: 0,
    averagePace: 0,
    totalCalories: 0,
  });
  const [loading, setLoading] = useState(true);

  const loadRuns = async () => {
    setLoading(true);
    try {
      const data = await runService.getRuns();
      setRuns(data);
      const statsData = await runService.getStats();
      setStats(statsData);
    } catch (error) {
      console.error('Error loading runs:', error);
    } finally {
      setLoading(false);
    }
  };

  const deleteRun = async (id: string) => {
    try {
      await runService.deleteRun(id);
      await loadRuns();
    } catch (error) {
      console.error('Error deleting run:', error);
    }
  };

  useEffect(() => {
    loadRuns();
  }, []);

  return {
    runs,
    stats,
    loading,
    refreshRuns: loadRuns,
    deleteRun,
  };
}
