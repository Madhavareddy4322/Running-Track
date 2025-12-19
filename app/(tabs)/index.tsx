import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, useColorScheme, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useRunTracker } from '@/hooks/useRunTracker';
import { workoutService } from '@/services/workoutService';
import { theme } from '@/constants/theme';
import { useAlert } from '@/template';

// Conditionally import MapView only on native platforms
let MapView: any;
let Polyline: any;
let PROVIDER_GOOGLE: any;

if (Platform.OS !== 'web') {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const maps = require('react-native-maps');
  MapView = maps.default;
  Polyline = maps.Polyline;
  PROVIDER_GOOGLE = maps.PROVIDER_GOOGLE;
}

export default function TrackScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { showAlert } = useAlert();

  const {
    isActive,
    isPaused,
    duration,
    distance,
    currentSpeed,
    elevationGain,
    currentPace,
    route,
    splits,
    hasPermission,
    startWorkout,
    pauseWorkout,
    resumeWorkout,
    stopWorkout,
  } = useRunTracker();

  const handleStop = () => {
    showAlert(
      'End Run',
      'Are you sure you want to end this run?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'End Run', 
          style: 'destructive',
          onPress: async () => {
            const workoutId = await stopWorkout();
            // Cast to any to satisfy expo-router's typed push signature
            router.push(`/run-summary?id=${workoutId}` as unknown as any);
          }
        }
      ]
    );
  };

  const getMapRegion = () => {
    if (route.length > 0) {
      const lastPoint = route[route.length - 1];
      return {
        latitude: lastPoint.latitude,
        longitude: lastPoint.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      };
    }
    return {
      latitude: 37.78825,
      longitude: -122.4324,
      latitudeDelta: 0.01,
      longitudeDelta: 0.01,
    };
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.title, { color: isDark ? theme.colors.text.dark : theme.colors.text.light }]}>
          Run Tracker
        </Text>
        {isActive && (
          <View style={[styles.statusBadge, { backgroundColor: isPaused ? theme.colors.warning : theme.colors.success }]}>
            <Text style={styles.statusText}>{isPaused ? 'Paused' : 'Active'}</Text>
          </View>
        )}
      </View>

      {/* Map */}
      <View style={styles.mapContainer}>
        {Platform.OS !== 'web' ? (
          <MapView
            provider={PROVIDER_GOOGLE}
            style={styles.map}
            region={getMapRegion()}
            showsUserLocation
            followsUserLocation
            mapType={isDark ? 'standard' : 'standard'}
          >
            {route.length > 1 && (
              <Polyline
                coordinates={route.map(point => ({
                  latitude: point.latitude,
                  longitude: point.longitude,
                }))}
                strokeColor={theme.colors.primary}
                strokeWidth={4}
              />
            )}
          </MapView>
        ) : (
          <View style={[styles.mapPlaceholder, { backgroundColor: isDark ? theme.colors.surface.dark : theme.colors.surface.light }]}>
            <Ionicons name="map" size={64} color={isDark ? theme.colors.textSecondary.dark : theme.colors.textSecondary.light} />
            <Text style={[styles.mapPlaceholderText, { color: isDark ? theme.colors.textSecondary.dark : theme.colors.textSecondary.light }]}>
              Map view available on mobile
            </Text>
          </View>
        )}
      </View>

      {/* Stats Panel */}
      <View style={[styles.statsPanel, { backgroundColor: isDark ? theme.colors.surface.dark : theme.colors.surface.light }]}>
        <View style={styles.statsGrid}>
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: isDark ? theme.colors.text.dark : theme.colors.text.light }]}>
              {workoutService.formatDistance(distance)}
            </Text>
            <Text style={[styles.statLabel, { color: isDark ? theme.colors.textSecondary.dark : theme.colors.textSecondary.light }]}>
              Kilometers
            </Text>
          </View>

          <View style={styles.statDivider} />

          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: isDark ? theme.colors.text.dark : theme.colors.text.light }]}>
              {workoutService.formatDuration(duration)}
            </Text>
            <Text style={[styles.statLabel, { color: isDark ? theme.colors.textSecondary.dark : theme.colors.textSecondary.light }]}>
              Duration
            </Text>
          </View>

          <View style={styles.statDivider} />

          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: isDark ? theme.colors.text.dark : theme.colors.text.light }]}>
              {currentPace > 0 ? workoutService.formatPace(currentPace) : '--:--'}
            </Text>
            <Text style={[styles.statLabel, { color: isDark ? theme.colors.textSecondary.dark : theme.colors.textSecondary.light }]}>
              Pace (min/km)
            </Text>
          </View>
        </View>

        <View style={styles.statsGrid}>
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: isDark ? theme.colors.text.dark : theme.colors.text.light }]}>
              {currentSpeed > 0 ? (currentSpeed * 3.6).toFixed(1) : '0.0'}
            </Text>
            <Text style={[styles.statLabel, { color: isDark ? theme.colors.textSecondary.dark : theme.colors.textSecondary.light }]}>
              Speed (km/h)
            </Text>
          </View>

          <View style={styles.statDivider} />

          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: isDark ? theme.colors.text.dark : theme.colors.text.light }]}>
              {elevationGain.toFixed(0)}
            </Text>
            <Text style={[styles.statLabel, { color: isDark ? theme.colors.textSecondary.dark : theme.colors.textSecondary.light }]}>
              Elevation (m)
            </Text>
          </View>

          <View style={styles.statDivider} />

          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: isDark ? theme.colors.text.dark : theme.colors.text.light }]}>
              {splits.length}
            </Text>
            <Text style={[styles.statLabel, { color: isDark ? theme.colors.textSecondary.dark : theme.colors.textSecondary.light }]}>
              Laps
            </Text>
          </View>
        </View>
      </View>

      {/* Controls */}
      <View style={styles.controls}>
        {!isActive ? (
          <TouchableOpacity onPress={() => startWorkout()} activeOpacity={0.8}>
            <LinearGradient
              colors={[theme.colors.gradient.start, theme.colors.gradient.end]}
              style={styles.startButton}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Ionicons name="play" size={32} color="#FFF" />
              <Text style={styles.startButtonText}>Start Run</Text>
            </LinearGradient>
          </TouchableOpacity>
        ) : (
          <View style={styles.runningControls}>
            <TouchableOpacity
              onPress={isPaused ? resumeWorkout : pauseWorkout}
              style={[styles.controlButton, { backgroundColor: theme.colors.secondary }]}
            >
              <Ionicons name={isPaused ? 'play' : 'pause'} size={28} color="#FFF" />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleStop}
              style={[styles.controlButton, styles.stopButton, { backgroundColor: theme.colors.error }]}
            >
              <Ionicons name="stop" size={28} color="#FFF" />
            </TouchableOpacity>
          </View>
        )}

        {!hasPermission && (
          <Text style={[styles.permissionText, { color: theme.colors.error }]}>
            Location permission required to track runs
          </Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
  },
  title: {
    fontSize: theme.fontSize.xxl,
    fontWeight: theme.fontWeight.bold,
  },
  statusBadge: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.full,
  },
  statusText: {
    color: '#FFF',
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.semibold,
  },
  mapContainer: {
    flex: 1,
    marginHorizontal: theme.spacing.lg,
    borderRadius: theme.borderRadius.lg,
    overflow: 'hidden',
  },
  map: {
    flex: 1,
  },
  mapPlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: theme.spacing.md,
  },
  mapPlaceholderText: {
    fontSize: theme.fontSize.md,
  },
  statsPanel: {
    marginHorizontal: theme.spacing.lg,
    marginTop: theme.spacing.lg,
    padding: theme.spacing.lg,
    borderRadius: theme.borderRadius.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    gap: theme.spacing.md,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  statItem: {
    alignItems: 'center',
    gap: theme.spacing.xs,
  },
  statValue: {
    fontSize: theme.fontSize.xl,
    fontWeight: theme.fontWeight.bold,
  },
  statLabel: {
    fontSize: theme.fontSize.xs,
    textTransform: 'uppercase',
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: theme.colors.border.light,
    opacity: 0.3,
  },
  controls: {
    padding: theme.spacing.lg,
    gap: theme.spacing.md,
  },
  startButton: {
    height: 64,
    borderRadius: theme.borderRadius.full,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.md,
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  startButtonText: {
    color: '#FFF',
    fontSize: theme.fontSize.xl,
    fontWeight: theme.fontWeight.bold,
  },
  runningControls: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: theme.spacing.lg,
  },
  controlButton: {
    width: 72,
    height: 72,
    borderRadius: theme.borderRadius.full,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  stopButton: {
    width: 80,
    height: 80,
  },
  permissionText: {
    textAlign: 'center',
    fontSize: theme.fontSize.sm,
    marginTop: theme.spacing.sm,
  },
});
