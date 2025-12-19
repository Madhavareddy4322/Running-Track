import { useState, useEffect } from 'react';
import { WorkoutData, WorkoutStats } from '@/types/workout';
import { workoutService } from '@/services/workoutService';

export function useWorkoutHistory() {
  const [workouts, setWorkouts] = useState<WorkoutData[]>([]);
  const [stats, setStats] = useState<WorkoutStats>({
    totalWorkouts: 0,
    totalDuration: 0,
    totalCalories: 0,
    byType: {},
  });
  const [loading, setLoading] = useState(true);

  const loadWorkouts = async () => {
    setLoading(true);
    try {
      const data = await workoutService.getWorkouts();
      setWorkouts(data);
      const statsData = await workoutService.getStats();
      setStats(statsData);
    } catch (error) {
      console.error('Error loading workouts:', error);
    } finally {
      setLoading(false);
    }
  };

  const deleteWorkout = async (id: string) => {
    try {
      await workoutService.deleteWorkout(id);
      await loadWorkouts();
    } catch (error) {
      console.error('Error deleting workout:', error);
    }
  };

  useEffect(() => {
    loadWorkouts();
  }, []);

  return {
    workouts,
    stats,
    loading,
    refreshWorkouts: loadWorkouts,
    deleteWorkout,
  };
}
