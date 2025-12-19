export interface RunData {
  id: string;
  date: string;
  duration: number; // in seconds
  distance: number; // in meters
  pace: number; // min per km
  calories: number;
  route?: RoutePoint[];
}

export interface RoutePoint {
  latitude: number;
  longitude: number;
  timestamp: number;
}

export interface RunStats {
  totalRuns: number;
  totalDistance: number;
  totalDuration: number;
  averagePace: number;
  totalCalories: number;
}
