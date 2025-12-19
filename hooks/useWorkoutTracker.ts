import { useState, useEffect, useRef } from 'react';
import * as Location from 'expo-location';
import { RoutePoint, WorkoutType, ExerciseLog } from '@/types/workout';
import { workoutService } from '@/services/workoutService';

export function useWorkoutTracker(type: WorkoutType = 'running') {
  const [isActive, setIsActive] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [duration, setDuration] = useState(0);
  const [distance, setDistance] = useState(0);
  const [currentPace, setCurrentPace] = useState(0);
  const [route, setRoute] = useState<RoutePoint[]>([]);
  const [exercises, setExercises] = useState<ExerciseLog[]>([]);
  const [hasPermission, setHasPermission] = useState(false);

  // Use number | null for timers to match browser/React Native setInterval return type
  const intervalRef = useRef<number | null>(null);
  const lastPositionRef = useRef<Location.LocationObject | null>(null);

  const needsLocation = type === 'running' || type === 'cycling' || type === 'walking';

  useEffect(() => {
    if (needsLocation) {
      requestPermission();
    }
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [needsLocation]);

  const requestPermission = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    setHasPermission(status === 'granted');
  };

  const startWorkout = async (exerciseList?: ExerciseLog[]) => {
    if (needsLocation && !hasPermission) {
      await requestPermission();
      return;
    }

    setIsActive(true);
    setIsPaused(false);
    setDuration(0);
    setDistance(0);
    setRoute([]);
    setExercises(exerciseList || []);
    lastPositionRef.current = null;

    // Start timer
    intervalRef.current = setInterval(() => {
      setDuration(prev => prev + 1);
    }, 1000);

    // Start location tracking if needed
    if (needsLocation) {
      trackLocation();
    }
  };

  const pauseWorkout = () => {
    setIsPaused(true);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  const resumeWorkout = () => {
    setIsPaused(false);
    intervalRef.current = setInterval(() => {
      setDuration(prev => prev + 1);
    }, 1000);
    if (needsLocation) {
      trackLocation();
    }
  };

  const stopWorkout = async (notes?: string) => {
    setIsActive(false);
    setIsPaused(false);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    const calories = workoutService.calculateCalories(type, duration, distance);
    
    const workoutData = {
      id: Date.now().toString(),
      type,
      date: new Date().toISOString(),
      duration,
      distance: needsLocation ? distance : undefined,
      pace: needsLocation && distance > 0 ? workoutService.calculatePace(distance, duration) : undefined,
      calories,
      route: needsLocation ? route : undefined,
      exercises: exercises.length > 0 ? exercises : undefined,
      notes,
    };

    await workoutService.saveWorkout(workoutData);

    // Reset
    setDuration(0);
    setDistance(0);
    setCurrentPace(0);
    setRoute([]);
    setExercises([]);
  };

  const trackLocation = async () => {
    try {
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      const newPoint: RoutePoint = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        timestamp: Date.now(),
      };

      setRoute(prev => [...prev, newPoint]);

      if (lastPositionRef.current) {
        const dist = calculateDistance(
          lastPositionRef.current.coords.latitude,
          lastPositionRef.current.coords.longitude,
          location.coords.latitude,
          location.coords.longitude
        );
        setDistance(prev => prev + dist);
      }

      lastPositionRef.current = location;
    } catch (error) {
      console.error('Error tracking location:', error);
    }
  };

  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
    const R = 6371e3;
    const φ1 = (lat1 * Math.PI) / 180;
    const φ2 = (lat2 * Math.PI) / 180;
    const Δφ = ((lat2 - lat1) * Math.PI) / 180;
    const Δλ = ((lon2 - lon1) * Math.PI) / 180;

    const a =
      Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
      Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c;
  };

  useEffect(() => {
    if (distance > 0 && duration > 0) {
      const pace = workoutService.calculatePace(distance, duration);
      setCurrentPace(pace);
    }
  }, [distance, duration]);

  const updateExerciseCompletion = (exerciseId: string, completed: boolean) => {
    setExercises(prev => prev.map(ex => 
      ex.exerciseId === exerciseId ? { ...ex, completed } : ex
    ));
  };

  return {
    isActive,
    isPaused,
    duration,
    distance,
    currentPace,
    route,
    exercises,
    hasPermission,
    needsLocation,
    startWorkout,
    pauseWorkout,
    resumeWorkout,
    stopWorkout,
    updateExerciseCompletion,
  };
}
