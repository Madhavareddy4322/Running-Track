import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, useColorScheme, Platform, Alert } from 'react-native';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as Clipboard from 'expo-clipboard';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { workoutService } from '@/services/workoutService';
import { WorkoutData } from '@/types/workout';
import { theme } from '@/constants/theme';

// Conditionally import MapView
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

export default function RunSummaryScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const router = useRouter();
  const params = useLocalSearchParams();
  const workoutId = params.id as string;

  const [workout, setWorkout] = useState<WorkoutData | null>(null);

  useEffect(() => {
    const loadWorkout = async () => {
      const workouts = await workoutService.getWorkouts();
      const found = workouts.find(w => w.id === workoutId);
      if (found) {
        setWorkout(found);
      }
    };

    loadWorkout();
  }, [workoutId]);

  if (!workout) {
    return (
      <View style={[styles.container, { backgroundColor: isDark ? theme.colors.background.dark : theme.colors.background.light }]}>
        <Text style={{ color: isDark ? theme.colors.text.dark : theme.colors.text.light }}>Loading...</Text>
      </View>
    );
  }

  const getMapRegion = () => {
    if (workout.route && workout.route.length > 0) {
      const lats = workout.route.map(p => p.latitude);
      const lons = workout.route.map(p => p.longitude);
      const minLat = Math.min(...lats);
      const maxLat = Math.max(...lats);
      const minLon = Math.min(...lons);
      const maxLon = Math.max(...lons);
      
      return {
        latitude: (minLat + maxLat) / 2,
        longitude: (minLon + maxLon) / 2,
        latitudeDelta: (maxLat - minLat) * 1.5 || 0.01,
        longitudeDelta: (maxLon - minLon) * 1.5 || 0.01,
      };
    }
    return {
      latitude: 37.78825,
      longitude: -122.4324,
      latitudeDelta: 0.01,
      longitudeDelta: 0.01,
    };
  };

  const movingTime = workout.duration - (workout.pausedDuration || 0);

  const exportToFile = async (content: string, filename: string) => {
    try {
      if (Platform.OS === 'web') {
        await Clipboard.setStringAsync(content);
        Alert.alert('Copied', `${filename} copied to clipboard.`);
        return;
      }

      const fileUri = FileSystem.cacheDirectory + filename;
      await FileSystem.writeAsStringAsync(fileUri, content, { encoding: FileSystem.EncodingType.UTF8 });
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(fileUri);
      } else {
        Alert.alert('Saved', `File saved to: ${fileUri}`);
      }
    } catch (error) {
      console.error('Export error', error);
      Alert.alert('Export failed', String(error));
    }
  };

  const handleExportGPX = async () => {
    if (!workout) return;
    const content = workoutService.generateGPX(workout);
    await exportToFile(content, `workout-${workout.id}.gpx`);
  };

  const handleExportCSV = async () => {
    if (!workout) return;
    const content = workoutService.generateCSV(workout);
    await exportToFile(content, `workout-${workout.id}.csv`);
  };

  return (
    <View style={[styles.container, { backgroundColor: isDark ? theme.colors.background.dark : theme.colors.background.light }]}>
      {/* Header */}
      <LinearGradient
        colors={[theme.colors.gradient.start, theme.colors.gradient.end]}
        style={styles.header}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="close" size={28} color="#FFF" />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <Ionicons name="trophy" size={64} color="#FFF" />
          <Text style={styles.headerTitle}>Run Complete!</Text>
          <Text style={styles.headerSubtitle}>
            {new Date(workout.date).toLocaleDateString('en-US', { 
              month: 'long', 
              day: 'numeric',
              year: 'numeric'
            })}
          </Text>
        </View>

        {/* Export buttons */}
        <View style={styles.exportButtons}>
          <TouchableOpacity onPress={handleExportGPX} style={styles.exportButton}>
            <Ionicons name="cloud-download-outline" size={20} color="#FFF" />
          </TouchableOpacity>
          <TouchableOpacity onPress={handleExportCSV} style={[styles.exportButton, { marginLeft: 10 }]}>
            <Ionicons name="document-text-outline" size={20} color="#FFF" />
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <ScrollView style={styles.content} contentContainerStyle={styles.scrollContent}>
        {/* Main Stats */}
        <View style={styles.mainStatsGrid}>
          <View style={[styles.mainStatCard, { backgroundColor: isDark ? theme.colors.card.dark : theme.colors.card.light }]}>
            <Text style={[styles.mainStatValue, { color: theme.colors.primary }]}>
              {workoutService.formatDistance(workout.distance || 0)}
            </Text>
            <Text style={[styles.mainStatLabel, { color: isDark ? theme.colors.textSecondary.dark : theme.colors.textSecondary.light }]}>
              Kilometers
            </Text>
          </View>

          <View style={[styles.mainStatCard, { backgroundColor: isDark ? theme.colors.card.dark : theme.colors.card.light }]}>
            <Text style={[styles.mainStatValue, { color: theme.colors.secondary }]}>
              {workoutService.formatDuration(movingTime)}
            </Text>
            <Text style={[styles.mainStatLabel, { color: isDark ? theme.colors.textSecondary.dark : theme.colors.textSecondary.light }]}>
              Moving Time
            </Text>
          </View>

          <View style={[styles.mainStatCard, { backgroundColor: isDark ? theme.colors.card.dark : theme.colors.card.light }]}>
            <Text style={[styles.mainStatValue, { color: theme.colors.warning }]}>
              {workout.pace ? workoutService.formatPace(workout.pace) : '--:--'}
            </Text>
            <Text style={[styles.mainStatLabel, { color: isDark ? theme.colors.textSecondary.dark : theme.colors.textSecondary.light }]}>
              Avg Pace (min/km)
            </Text>
          </View>
        </View>

        {/* Additional Stats */}
        <View style={[styles.statsCard, { backgroundColor: isDark ? theme.colors.card.dark : theme.colors.card.light }]}>
          <Text style={[styles.sectionTitle, { color: isDark ? theme.colors.text.dark : theme.colors.text.light }]}>
            Performance
          </Text>
          <View style={styles.statRow}>
            <View style={styles.statItem}>
              <Ionicons name="speedometer" size={24} color={theme.colors.primary} />
              <View style={styles.statTextContainer}>
                <Text style={[styles.statValue, { color: isDark ? theme.colors.text.dark : theme.colors.text.light }]}>
                  {workout.avgSpeed ? (workout.avgSpeed * 3.6).toFixed(1) : '0.0'} km/h
                </Text>
                <Text style={[styles.statLabel, { color: isDark ? theme.colors.textSecondary.dark : theme.colors.textSecondary.light }]}>
                  Avg Speed
                </Text>
              </View>
            </View>

            <View style={styles.statItem}>
              <Ionicons name="flash" size={24} color={theme.colors.error} />
              <View style={styles.statTextContainer}>
                <Text style={[styles.statValue, { color: isDark ? theme.colors.text.dark : theme.colors.text.light }]}>
                  {workout.maxSpeed ? (workout.maxSpeed * 3.6).toFixed(1) : '0.0'} km/h
                </Text>
                <Text style={[styles.statLabel, { color: isDark ? theme.colors.textSecondary.dark : theme.colors.textSecondary.light }]}>
                  Max Speed
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.statRow}>
            <View style={styles.statItem}>
              <Ionicons name="trending-up" size={24} color={theme.colors.success} />
              <View style={styles.statTextContainer}>
                <Text style={[styles.statValue, { color: isDark ? theme.colors.text.dark : theme.colors.text.light }]}>
                  {workout.elevationGain?.toFixed(0) || '0'} m
                </Text>
                <Text style={[styles.statLabel, { color: isDark ? theme.colors.textSecondary.dark : theme.colors.textSecondary.light }]}>
                  Elevation Gain
                </Text>
              </View>
            </View>

            <View style={styles.statItem}>
              <Ionicons name="flame" size={24} color={theme.colors.warning} />
              <View style={styles.statTextContainer}>
                <Text style={[styles.statValue, { color: isDark ? theme.colors.text.dark : theme.colors.text.light }]}>
                  {workout.calories} kcal
                </Text>
                <Text style={[styles.statLabel, { color: isDark ? theme.colors.textSecondary.dark : theme.colors.textSecondary.light }]}>
                  Calories
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Lap Splits */}
        {workout.splits && workout.splits.length > 0 && (
          <View style={[styles.splitsCard, { backgroundColor: isDark ? theme.colors.card.dark : theme.colors.card.light }]}>
            <Text style={[styles.sectionTitle, { color: isDark ? theme.colors.text.dark : theme.colors.text.light }]}>
              Lap Splits
            </Text>
            {workout.splits.map(split => (
              <View key={split.lapNumber} style={styles.splitRow}>
                <View style={[styles.lapBadge, { backgroundColor: `${theme.colors.primary}20` }]}>
                  <Text style={[styles.lapNumber, { color: theme.colors.primary }]}>
                    {split.lapNumber}
                  </Text>
                </View>
                <View style={styles.splitInfo}>
                  <Text style={[styles.splitPace, { color: isDark ? theme.colors.text.dark : theme.colors.text.light }]}>
                    {workoutService.formatPace(split.pace)} /km
                  </Text>
                  <Text style={[styles.splitTime, { color: isDark ? theme.colors.textSecondary.dark : theme.colors.textSecondary.light }]}>
                    {workoutService.formatDuration(split.duration)}
                  </Text>
                </View>
                <Ionicons 
                  name={split.pace < (workout.pace || 999) ? 'trending-up' : 'trending-down'} 
                  size={20} 
                  color={split.pace < (workout.pace || 999) ? theme.colors.success : theme.colors.error} 
                />
              </View>
            ))}
          </View>
        )}

        {/* Route Map */}
        {workout.route && workout.route.length > 1 && (
          <View style={[styles.mapCard, { backgroundColor: isDark ? theme.colors.card.dark : theme.colors.card.light }]}>
            <Text style={[styles.sectionTitle, { color: isDark ? theme.colors.text.dark : theme.colors.text.light }]}>
              Route
            </Text>
            <View style={styles.mapContainer}>
              {Platform.OS !== 'web' ? (
                <MapView
                  provider={PROVIDER_GOOGLE}
                  style={styles.map}
                  region={getMapRegion()}
                  scrollEnabled={true}
                  zoomEnabled={true}
                  mapType="standard"
                >
                  {workout.route.length > 1 && (
                    <Polyline
                      coordinates={workout.route.map(point => ({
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
                  <Ionicons name="map" size={48} color={isDark ? theme.colors.textSecondary.dark : theme.colors.textSecondary.light} />
                  <Text style={[styles.mapPlaceholderText, { color: isDark ? theme.colors.textSecondary.dark : theme.colors.textSecondary.light }]}>
                    Map view available on mobile
                  </Text>
                </View>
              )}
            </View>
          </View>
        )}

        {/* Notes */}
        {workout.notes && (
          <View style={[styles.notesCard, { backgroundColor: isDark ? theme.colors.card.dark : theme.colors.card.light }]}>
            <Text style={[styles.sectionTitle, { color: isDark ? theme.colors.text.dark : theme.colors.text.light }]}>
              Notes
            </Text>
            <Text style={[styles.notesText, { color: isDark ? theme.colors.textSecondary.dark : theme.colors.textSecondary.light }]}>
              {workout.notes}
            </Text>
          </View>
        )}
      </ScrollView>

      {/* Done Button */}
      <View style={styles.footer}>
        <TouchableOpacity onPress={() => router.push('/(tabs)')} activeOpacity={0.8}>
          <LinearGradient
            colors={[theme.colors.gradient.start, theme.colors.gradient.end]}
            style={styles.doneButton}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            <Text style={styles.doneButtonText}>Done</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingTop: 60,
    paddingBottom: theme.spacing.xl,
    paddingHorizontal: theme.spacing.lg,
  },
  backButton: {
    padding: theme.spacing.sm,
    alignSelf: 'flex-start',
  },
  headerContent: {
    alignItems: 'center',
    gap: theme.spacing.md,
    marginTop: theme.spacing.md,
  },
  headerTitle: {
    color: '#FFF',
    fontSize: theme.fontSize.xxl,
    fontWeight: theme.fontWeight.bold,
  },
  headerSubtitle: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: theme.fontSize.md,
  },
  exportButtons: {
    position: 'absolute',
    right: theme.spacing.lg,
    top: theme.spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
  },
  exportButton: {
    backgroundColor: 'rgba(255,255,255,0.12)',
    padding: 8,
    borderRadius: 8,
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    padding: theme.spacing.lg,
    gap: theme.spacing.lg,
  },
  mainStatsGrid: {
    flexDirection: 'row',
    gap: theme.spacing.md,
  },
  mainStatCard: {
    flex: 1,
    padding: theme.spacing.lg,
    borderRadius: theme.borderRadius.lg,
    alignItems: 'center',
    gap: theme.spacing.sm,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  mainStatValue: {
    fontSize: theme.fontSize.xxl,
    fontWeight: theme.fontWeight.bold,
  },
  mainStatLabel: {
    fontSize: theme.fontSize.xs,
    textAlign: 'center',
  },
  statsCard: {
    padding: theme.spacing.lg,
    borderRadius: theme.borderRadius.lg,
    gap: theme.spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.bold,
  },
  statRow: {
    flexDirection: 'row',
    gap: theme.spacing.lg,
  },
  statItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  statTextContainer: {
    flex: 1,
  },
  statValue: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.semibold,
  },
  statLabel: {
    fontSize: theme.fontSize.xs,
  },
  splitsCard: {
    padding: theme.spacing.lg,
    borderRadius: theme.borderRadius.lg,
    gap: theme.spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  splitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
  },
  lapBadge: {
    width: 40,
    height: 40,
    borderRadius: theme.borderRadius.full,
    justifyContent: 'center',
    alignItems: 'center',
  },
  lapNumber: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.bold,
  },
  splitInfo: {
    flex: 1,
  },
  splitPace: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.semibold,
  },
  splitTime: {
    fontSize: theme.fontSize.sm,
  },
  mapCard: {
    padding: theme.spacing.lg,
    borderRadius: theme.borderRadius.lg,
    gap: theme.spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  mapContainer: {
    height: 300,
    borderRadius: theme.borderRadius.md,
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
    fontSize: theme.fontSize.sm,
  },
  notesCard: {
    padding: theme.spacing.lg,
    borderRadius: theme.borderRadius.lg,
    gap: theme.spacing.sm,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  notesText: {
    fontSize: theme.fontSize.md,
    lineHeight: 22,
  },
  footer: {
    padding: theme.spacing.lg,
  },
  doneButton: {
    height: 56,
    borderRadius: theme.borderRadius.full,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  doneButtonText: {
    color: '#FFF',
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.bold,
  },
});
