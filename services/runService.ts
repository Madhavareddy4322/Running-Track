import AsyncStorage from '@react-native-async-storage/async-storage';
import { RunData, RunStats } from '@/types/run';

const RUNS_KEY = 'runs_data';

export const runService = {
  async saveRun(run: RunData): Promise<void> {
    try {
      const existingRuns = await this.getRuns();
      const updatedRuns = [run, ...existingRuns];
      await AsyncStorage.setItem(RUNS_KEY, JSON.stringify(updatedRuns));
    } catch (error) {
      console.error('Error saving run:', error);
      throw error;
    }
  },

  async getRuns(): Promise<RunData[]> {
    try {
      const data = await AsyncStorage.getItem(RUNS_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error getting runs:', error);
      return [];
    }
  },

  async deleteRun(id: string): Promise<void> {
    try {
      const runs = await this.getRuns();
      const filteredRuns = runs.filter(run => run.id !== id);
      await AsyncStorage.setItem(RUNS_KEY, JSON.stringify(filteredRuns));
    } catch (error) {
      console.error('Error deleting run:', error);
      throw error;
    }
  },

  async getStats(): Promise<RunStats> {
    const runs = await this.getRuns();
    
    if (runs.length === 0) {
      return {
        totalRuns: 0,
        totalDistance: 0,
        totalDuration: 0,
        averagePace: 0,
        totalCalories: 0,
      };
    }

    const totalDistance = runs.reduce((sum, run) => sum + run.distance, 0);
    const totalDuration = runs.reduce((sum, run) => sum + run.duration, 0);
    const totalCalories = runs.reduce((sum, run) => sum + run.calories, 0);
    const averagePace = runs.reduce((sum, run) => sum + run.pace, 0) / runs.length;

    return {
      totalRuns: runs.length,
      totalDistance,
      totalDuration,
      averagePace,
      totalCalories,
    };
  },

  calculatePace(distance: number, duration: number): number {
    // distance in meters, duration in seconds
    // returns min/km
    if (distance === 0) return 0;
    const kilometers = distance / 1000;
    const minutes = duration / 60;
    return minutes / kilometers;
  },

  calculateCalories(distance: number, duration: number): number {
    // Rough estimation: 60 calories per km
    const kilometers = distance / 1000;
    return Math.round(kilometers * 60);
  },

  formatDuration(seconds: number): string {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  },

  formatDistance(meters: number): string {
    const km = meters / 1000;
    return km.toFixed(2);
  },

  formatPace(pace: number): string {
    const minutes = Math.floor(pace);
    const seconds = Math.round((pace - minutes) * 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  },
};
