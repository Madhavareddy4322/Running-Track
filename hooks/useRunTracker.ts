import { useState, useEffect, useRef } from 'react';
import * as Location from 'expo-location';
import { RoutePoint, LapSplit } from '@/types/workout';
import { workoutService } from '@/services/workoutService';

const AUTO_PAUSE_THRESHOLD = 0.5; // m/s - if speed below this, auto-pause
const AUTO_PAUSE_DELAY = 5000; // ms - wait 5 seconds before auto-pausing
const LAP_DISTANCE = 1000; // meters - 1km per lap

export function useRunTracker() {
  const [isActive, setIsActive] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [duration, setDuration] = useState(0);
  const [pausedDuration, setPausedDuration] = useState(0);
  const [distance, setDistance] = useState(0);
  const [currentSpeed, setCurrentSpeed] = useState(0);
  const [avgSpeed, setAvgSpeed] = useState(0);
  const [maxSpeed, setMaxSpeed] = useState(0);
  const [elevationGain, setElevationGain] = useState(0);
  const [currentPace, setCurrentPace] = useState(0);
  const [route, setRoute] = useState<RoutePoint[]>([]);
  const [splits, setSplits] = useState<LapSplit[]>([]);
  const [hasPermission, setHasPermission] = useState(false);

  // Timers return numbers in React Native/web environments, use number | null here
  const intervalRef = useRef<number | null>(null);
  const locationWatchRef = useRef<Location.LocationSubscription | null>(null);
  const lastPositionRef = useRef<Location.LocationObject | null>(null);
  const lastLapDistanceRef = useRef(0);
  const lastElevationRef = useRef<number | null>(null);
  const autoPauseTimerRef = useRef<number | null>(null);
  const speedSamplesRef = useRef<number[]>([]);
  const lapStartTimeRef = useRef(0);

  useEffect(() => {
    requestPermission();
    return () => {
      cleanup();
    };
  }, []);

  const cleanup = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    if (locationWatchRef.current) {
      locationWatchRef.current.remove();
    }
    if (autoPauseTimerRef.current) {
      clearTimeout(autoPauseTimerRef.current);
    }
  };

  const requestPermission = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    setHasPermission(status === 'granted');
  };

  const startWorkout = async () => {
    if (!hasPermission) {
      await requestPermission();
      return;
    }

    setIsActive(true);
    setIsPaused(false);
    setDuration(0);
    setPausedDuration(0);
    setDistance(0);
    setCurrentSpeed(0);
    setAvgSpeed(0);
    setMaxSpeed(0);
    setElevationGain(0);
    setRoute([]);
    setSplits([]);
    lastPositionRef.current = null;
    lastLapDistanceRef.current = 0;
    lastElevationRef.current = null;
    speedSamplesRef.current = [];
    lapStartTimeRef.current = Date.now();

    // Start timer
    intervalRef.current = setInterval(() => {
      setDuration(prev => prev + 1);
    }, 1000);

    // Start GPS tracking
    startLocationTracking();
  };

  const pauseWorkout = () => {
    setIsPaused(true);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    if (locationWatchRef.current) {
      locationWatchRef.current.remove();
      locationWatchRef.current = null;
    }
  };

  const resumeWorkout = () => {
    setIsPaused(false);
    
    // Resume timer
    intervalRef.current = setInterval(() => {
      setDuration(prev => prev + 1);
    }, 1000);
    
    // Resume GPS tracking
    startLocationTracking();
  };

  const stopWorkout = async (notes?: string): Promise<string> => {
    setIsActive(false);
    setIsPaused(false);
    cleanup();

    const calories = workoutService.calculateCalories('running', duration, distance);
    const pace = distance > 0 ? workoutService.calculatePace(distance, duration - pausedDuration) : 0;
    
    const workoutData = {
      id: Date.now().toString(),
      type: 'running' as const,
      date: new Date().toISOString(),
      duration,
      pausedDuration,
      distance,
      pace,
      avgSpeed,
      maxSpeed,
      elevationGain,
      calories,
      route,
      splits,
      notes,
    };

    await workoutService.saveWorkout(workoutData);

    // Return workout ID for navigation to summary
    return workoutData.id;
  };

  const startLocationTracking = async () => {
    try {
      locationWatchRef.current = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.BestForNavigation,
          timeInterval: 1000, // Update every second
          distanceInterval: 5, // Update every 5 meters
        },
        (location) => {
          handleLocationUpdate(location);
        }
      );
    } catch (error) {
      console.error('Error starting location tracking:', error);
    }
  };

  const handleLocationUpdate = (location: Location.LocationObject) => {
    if (isPaused || !isActive) return;

    const speed = location.coords.speed || 0;
    const altitude = location.coords.altitude || 0;

    // Update speed tracking
    setCurrentSpeed(speed);
    speedSamplesRef.current.push(speed);
    
    // Update max speed
    if (speed > maxSpeed) {
      setMaxSpeed(speed);
    }

    // Auto-pause detection
    handleAutoPause(speed);

    const newPoint: RoutePoint = {
      latitude: location.coords.latitude,
      longitude: location.coords.longitude,
      timestamp: Date.now(),
      altitude,
      speed,
    };

    setRoute(prev => [...prev, newPoint]);

    // Calculate distance and elevation
    if (lastPositionRef.current) {
      const dist = calculateDistance(
        lastPositionRef.current.coords.latitude,
        lastPositionRef.current.coords.longitude,
        location.coords.latitude,
        location.coords.longitude
      );
      
      const newDistance = distance + dist;
      setDistance(newDistance);

      // Calculate elevation gain
      if (lastElevationRef.current !== null && altitude > lastElevationRef.current) {
        const elevGain = altitude - lastElevationRef.current;
        setElevationGain(prev => prev + elevGain);
      }

      // Check for lap split (every 1km)
      const distanceInCurrentLap = newDistance - lastLapDistanceRef.current;
      if (distanceInCurrentLap >= LAP_DISTANCE) {
        const lapDuration = Math.floor((Date.now() - lapStartTimeRef.current) / 1000);
        const lapPace = workoutService.calculatePace(LAP_DISTANCE, lapDuration);
        
        const newSplit: LapSplit = {
          lapNumber: splits.length + 1,
          distance: LAP_DISTANCE,
          duration: lapDuration,
          pace: lapPace,
          timestamp: Date.now(),
        };
        
        setSplits(prev => [...prev, newSplit]);
        lastLapDistanceRef.current = newDistance;
        lapStartTimeRef.current = Date.now();
      }
    }

    lastPositionRef.current = location;
    lastElevationRef.current = altitude;
  };

  const handleAutoPause = (speed: number) => {
    if (speed < AUTO_PAUSE_THRESHOLD) {
      // Start auto-pause timer if not already started
      if (!autoPauseTimerRef.current && !isPaused) {
        autoPauseTimerRef.current = setTimeout(() => {
          // Auto-pause
          setIsPaused(true);
          if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
          }
        }, AUTO_PAUSE_DELAY);
      }
    } else {
      // Clear auto-pause timer if moving again
      if (autoPauseTimerRef.current) {
        clearTimeout(autoPauseTimerRef.current);
        autoPauseTimerRef.current = null;
      }
      
      // Auto-resume if was auto-paused
      if (isPaused && !intervalRef.current) {
        setIsPaused(false);
        intervalRef.current = setInterval(() => {
          setDuration(prev => prev + 1);
        }, 1000);
      }
    }
  };

  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
    const R = 6371e3; // Earth radius in meters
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

  // Update average speed and pace
  useEffect(() => {
    if (distance > 0 && duration > 0) {
      const movingTime = duration - pausedDuration;
      const avgSpeedVal = distance / movingTime; // m/s
      setAvgSpeed(avgSpeedVal);
      
      const pace = workoutService.calculatePace(distance, movingTime);
      setCurrentPace(pace);
    }
  }, [distance, duration, pausedDuration]);

  // Track paused duration
  useEffect(() => {
    let pauseInterval: number | null = null;
    
    if (isPaused && isActive) {
      pauseInterval = setInterval(() => {
        setPausedDuration(prev => prev + 1);
      }, 1000);
    }
    
    return () => {
      if (pauseInterval) {
        clearInterval(pauseInterval);
      }
    };
  }, [isPaused, isActive]);

  return {
    isActive,
    isPaused,
    duration,
    pausedDuration,
    distance,
    currentSpeed,
    avgSpeed,
    maxSpeed,
    elevationGain,
    currentPace,
    route,
    splits,
    hasPermission,
    startWorkout,
    pauseWorkout,
    resumeWorkout,
    stopWorkout,
  };
}
