import AsyncStorage from '@react-native-async-storage/async-storage';
import { WorkoutData, WorkoutStats, Exercise, WorkoutProgram, WorkoutType } from '@/types/workout';

const WORKOUTS_KEY = 'workouts_data';

export const workoutService = {
  async saveWorkout(workout: WorkoutData): Promise<void> {
    try {
      const existingWorkouts = await this.getWorkouts();
      const updatedWorkouts = [workout, ...existingWorkouts];
      await AsyncStorage.setItem(WORKOUTS_KEY, JSON.stringify(updatedWorkouts));
    } catch (error) {
      console.error('Error saving workout:', error);
      throw error;
    }
  },

  async getWorkouts(): Promise<WorkoutData[]> {
    try {
      const data = await AsyncStorage.getItem(WORKOUTS_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error getting workouts:', error);
      return [];
    }
  },

  async deleteWorkout(id: string): Promise<void> {
    try {
      const workouts = await this.getWorkouts();
      const filteredWorkouts = workouts.filter(workout => workout.id !== id);
      await AsyncStorage.setItem(WORKOUTS_KEY, JSON.stringify(filteredWorkouts));
    } catch (error) {
      console.error('Error deleting workout:', error);
      throw error;
    }
  },

  async getStats(): Promise<WorkoutStats> {
    const workouts = await this.getWorkouts();
    
    if (workouts.length === 0) {
      return {
        totalWorkouts: 0,
        totalDuration: 0,
        totalCalories: 0,
        byType: {},
      };
    }

    const totalDuration = workouts.reduce((sum, w) => sum + w.duration, 0);
    const totalCalories = workouts.reduce((sum, w) => sum + w.calories, 0);

    const byType: WorkoutStats['byType'] = {};
    workouts.forEach(workout => {
      if (!byType[workout.type]) {
        byType[workout.type] = { count: 0, duration: 0, calories: 0 };
      }
      byType[workout.type]!.count += 1;
      byType[workout.type]!.duration += workout.duration;
      byType[workout.type]!.calories += workout.calories;
    });

    return {
      totalWorkouts: workouts.length,
      totalDuration,
      totalCalories,
      byType,
    };
  },

  calculatePace(distance: number, duration: number): number {
    if (distance === 0) return 0;
    const kilometers = distance / 1000;
    const minutes = duration / 60;
    return minutes / kilometers;
  },

  calculateCalories(type: WorkoutType, duration: number, distance?: number): number {
    const minutes = duration / 60;
    switch (type) {
      case 'running':
        return Math.round(minutes * 10);
      case 'cycling':
        return Math.round(minutes * 8);
      case 'walking':
        return Math.round(minutes * 4);
      case 'yoga':
        return Math.round(minutes * 3);
      case 'training':
        return Math.round(minutes * 7);
      case 'meditation':
        return Math.round(minutes * 2);
      default:
        return Math.round(minutes * 5);
    }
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

  getWorkoutIcon(type: WorkoutType): string {
    const icons: { [key in WorkoutType]: string } = {
      running: 'footsteps',
      cycling: 'bicycle',
      walking: 'walk',
      yoga: 'fitness',
      training: 'barbell',
      meditation: 'leaf',
    };
    return icons[type];
  },

  getWorkoutColor(type: WorkoutType): string {
    const colors: { [key in WorkoutType]: string } = {
      running: '#FF6B35',
      cycling: '#4ECDC4',
      walking: '#10B981',
      yoga: '#A78BFA',
      training: '#F59E0B',
      meditation: '#8B5CF6',
    };
    return colors[type];
  },

  // Serialize workout to GPX format (simple implementation)
  generateGPX(workout: WorkoutData): string {
    const header = `<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="Running Track" xmlns="http://www.topografix.com/GPX/1/1">\n  <metadata>\n    <name>Workout ${workout.id}</name>\n    <time>${new Date(workout.date).toISOString()}</time>\n  </metadata>\n  <trk>\n    <name>Workout ${workout.id}</name>\n    <trkseg>\n`;

    const formatCoord = (n: number) => (Number.isInteger(n) ? n.toFixed(1) : String(n));

    const points = (workout.route || []).map(pt => {
      const time = pt.timestamp ? new Date(pt.timestamp).toISOString() : '';
      const ele = pt.altitude != null ? `<ele>${pt.altitude}</ele>` : '';
      const lat = formatCoord(pt.latitude);
      const lon = formatCoord(pt.longitude);
      return `      <trkpt lat="${lat}" lon="${lon}">\n${ele}${time ? `        <time>${time}</time>\n` : ''}      </trkpt>\n`;
    }).join('');

    const footer = `    </trkseg>\n  </trk>\n</gpx>`;

    return header + points + footer;
  },

  // Serialize workout route to CSV (timestamp,latitude,longitude,altitude,speed)
  generateCSV(workout: WorkoutData): string {
    const header = 'timestamp,latitude,longitude,altitude,speed\n';
    const formatCoord = (n: number) => (Number.isInteger(n) ? n.toFixed(1) : String(n));
    const rows = (workout.route || []).map(pt => {
      const time = pt.timestamp ? new Date(pt.timestamp).toISOString() : '';
      const alt = pt.altitude != null ? pt.altitude : '';
      const spd = pt.speed != null ? pt.speed : '';
      const lat = formatCoord(pt.latitude);
      const lon = formatCoord(pt.longitude);
      return `${time},${lat},${lon},${alt},${spd}`;
    }).join('\n');

    // If there are no rows, return header without a trailing newline so split('\n') yields a single header line
    if (!rows) return header.trimEnd();

    return header + rows;
  },
};

// Exercise library
export const exerciseLibrary: Exercise[] = [
  // Yoga
  {
    id: 'yoga1',
    name: 'Sun Salutation',
    type: 'yoga',
    category: 'Flow',
    duration: 600,
    description: 'A sequence of 12 yoga poses to warm up the body',
    difficulty: 'beginner',
    caloriesPerMinute: 3,
  },
  {
    id: 'yoga2',
    name: 'Warrior Sequence',
    type: 'yoga',
    category: 'Strength',
    duration: 900,
    description: 'Build strength with warrior poses',
    difficulty: 'intermediate',
    caloriesPerMinute: 4,
  },
  {
    id: 'yoga3',
    name: 'Yin Yoga',
    type: 'yoga',
    category: 'Flexibility',
    duration: 1800,
    description: 'Deep stretching and relaxation',
    difficulty: 'beginner',
    caloriesPerMinute: 2,
  },
  
  // Training
  {
    id: 'training1',
    name: 'Push-ups',
    type: 'training',
    category: 'Upper Body',
    sets: 3,
    reps: 15,
    description: 'Classic chest and tricep exercise',
    difficulty: 'beginner',
    caloriesPerMinute: 8,
  },
  {
    id: 'training2',
    name: 'Squats',
    type: 'training',
    category: 'Lower Body',
    sets: 3,
    reps: 20,
    description: 'Fundamental leg strength exercise',
    difficulty: 'beginner',
    caloriesPerMinute: 7,
  },
  {
    id: 'training3',
    name: 'Burpees',
    type: 'training',
    category: 'Full Body',
    sets: 3,
    reps: 10,
    description: 'High-intensity full body exercise',
    difficulty: 'advanced',
    caloriesPerMinute: 10,
  },
  {
    id: 'training4',
    name: 'Plank',
    type: 'training',
    category: 'Core',
    duration: 180,
    description: 'Core stability exercise',
    difficulty: 'intermediate',
    caloriesPerMinute: 5,
  },
  
  // Meditation
  {
    id: 'meditation1',
    name: 'Breathing Exercise',
    type: 'meditation',
    category: 'Mindfulness',
    duration: 600,
    description: 'Focus on breath to calm the mind',
    difficulty: 'beginner',
    caloriesPerMinute: 2,
  },
  {
    id: 'meditation2',
    name: 'Body Scan',
    type: 'meditation',
    category: 'Relaxation',
    duration: 900,
    description: 'Progressive relaxation technique',
    difficulty: 'beginner',
    caloriesPerMinute: 1,
  },
];

// Workout programs
export const workoutPrograms: WorkoutProgram[] = [
  {
    id: 'program1',
    name: 'Beginner Yoga Journey',
    description: 'Start your yoga practice with gentle flows and basic poses',
    type: 'yoga',
    difficulty: 'beginner',
    durationWeeks: 4,
    workoutsPerWeek: 3,
    exercises: exerciseLibrary.filter(e => e.type === 'yoga' && e.difficulty === 'beginner'),
  },
  {
    id: 'program2',
    name: '30-Day Strength Challenge',
    description: 'Build strength with progressive bodyweight training',
    type: 'training',
    difficulty: 'intermediate',
    durationWeeks: 4,
    workoutsPerWeek: 5,
    exercises: exerciseLibrary.filter(e => e.type === 'training'),
  },
  {
    id: 'program3',
    name: 'Couch to 5K',
    description: 'Go from beginner to running 5 kilometers',
    type: 'running',
    difficulty: 'beginner',
    durationWeeks: 8,
    workoutsPerWeek: 3,
    exercises: [],
  },
];
