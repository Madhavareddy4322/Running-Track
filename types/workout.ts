export type WorkoutType = 'running' | 'cycling' | 'walking' | 'yoga' | 'training' | 'meditation';

export interface WorkoutData {
  id: string;
  type: WorkoutType;
  date: string;
  duration: number; // in seconds
  distance?: number; // in meters (for running, cycling, walking)
  pace?: number; // min per km
  avgSpeed?: number; // m/s
  maxSpeed?: number; // m/s
  elevationGain?: number; // meters
  calories: number;
  route?: RoutePoint[];
  splits?: LapSplit[]; // per km splits
  exercises?: ExerciseLog[];
  notes?: string;
  difficulty?: 'beginner' | 'intermediate' | 'advanced';
  pausedDuration?: number; // time spent paused
}

export interface RoutePoint {
  latitude: number;
  longitude: number;
  timestamp: number;
  altitude?: number;
  speed?: number;
}

export interface LapSplit {
  lapNumber: number;
  distance: number; // meters
  duration: number; // seconds
  pace: number; // min/km
  timestamp: number;
}

export interface Exercise {
  id: string;
  name: string;
  type: WorkoutType;
  category: string;
  duration?: number; // in seconds
  sets?: number;
  reps?: number;
  description: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  caloriesPerMinute: number;
  image?: string;
}

export interface ExerciseLog {
  exerciseId: string;
  exerciseName: string;
  duration?: number;
  sets?: number;
  reps?: number;
  completed: boolean;
}

export interface WorkoutProgram {
  id: string;
  name: string;
  description: string;
  type: WorkoutType;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  durationWeeks: number;
  workoutsPerWeek: number;
  exercises: Exercise[];
}

export interface WorkoutStats {
  totalWorkouts: number;
  totalDuration: number;
  totalCalories: number;
  byType: {
    [key in WorkoutType]?: {
      count: number;
      duration: number;
      calories: number;
    };
  };
}
