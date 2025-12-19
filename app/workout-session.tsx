import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, useColorScheme, ScrollView, TextInput } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useWorkoutTracker } from '@/hooks/useWorkoutTracker';
import { workoutService } from '@/services/workoutService';
import { theme } from '@/constants/theme';
import { useAlert } from '@/template';
import { WorkoutType } from '@/types/workout';

export default function WorkoutSessionScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const router = useRouter();
  const { showAlert } = useAlert();
  const params = useLocalSearchParams();
  const workoutType = (params.type as WorkoutType) || 'yoga';

  const [notes, setNotes] = useState('');

  const {
    isActive,
    isPaused,
    duration,
    startWorkout,
    pauseWorkout,
    resumeWorkout,
    stopWorkout,
  } = useWorkoutTracker(workoutType);

  const handleStop = () => {
    showAlert(
      'End Workout',
      'Are you sure you want to end this workout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'End', 
          style: 'destructive',
          onPress: async () => {
            await stopWorkout(notes);
            router.back();
          }
        }
      ]
    );
  };

  const workoutColor = workoutService.getWorkoutColor(workoutType);
  const workoutIcon = workoutService.getWorkoutIcon(workoutType);
  const estimatedCalories = workoutService.calculateCalories(workoutType, duration);

  return (
    <View style={styles.container}>
      {/* Header */}
      <LinearGradient
        colors={[workoutColor, `${workoutColor}CC`]}
        style={styles.header}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#FFF" />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <Ionicons name={workoutIcon as any} size={48} color="#FFF" />
          <Text style={styles.headerTitle}>
            {workoutType.charAt(0).toUpperCase() + workoutType.slice(1)} Session
          </Text>
        </View>
      </LinearGradient>

      <ScrollView style={styles.content} contentContainerStyle={styles.scrollContent}>
        {/* Timer */}
        <View style={[styles.timerCard, { backgroundColor: isDark ? theme.colors.card.dark : theme.colors.card.light }]}>
          <Text style={[styles.timerLabel, { color: isDark ? theme.colors.textSecondary.dark : theme.colors.textSecondary.light }]}>
            Duration
          </Text>
          <Text style={[styles.timer, { color: isDark ? theme.colors.text.dark : theme.colors.text.light }]}>
            {workoutService.formatDuration(duration)}
          </Text>
          <View style={styles.statsRow}>
            <View style={styles.miniStat}>
              <Ionicons name="flame" size={20} color={theme.colors.error} />
              <Text style={[styles.miniStatValue, { color: isDark ? theme.colors.text.dark : theme.colors.text.light }]}>
                ~{estimatedCalories} kcal
              </Text>
            </View>
          </View>
        </View>

        {/* Notes */}
        <View style={[styles.notesCard, { backgroundColor: isDark ? theme.colors.card.dark : theme.colors.card.light }]}>
          <Text style={[styles.notesLabel, { color: isDark ? theme.colors.text.dark : theme.colors.text.light }]}>
            Notes (Optional)
          </Text>
          <TextInput
            style={[
              styles.notesInput,
              {
                color: isDark ? theme.colors.text.dark : theme.colors.text.light,
                backgroundColor: isDark ? theme.colors.surface.dark : theme.colors.surface.light,
              }
            ]}
            placeholder="How did you feel during this workout?"
            placeholderTextColor={isDark ? theme.colors.textSecondary.dark : theme.colors.textSecondary.light}
            value={notes}
            onChangeText={setNotes}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </View>

        {/* Tips */}
        <View style={[styles.tipsCard, { backgroundColor: `${workoutColor}15` }]}>
          <Ionicons name="information-circle" size={24} color={workoutColor} />
          <View style={styles.tipsContent}>
            <Text style={[styles.tipsTitle, { color: workoutColor }]}>
              Tips for {workoutType}
            </Text>
            <Text style={[styles.tipsText, { color: isDark ? theme.colors.text.dark : theme.colors.text.light }]}>
              {workoutType === 'yoga' && 'Focus on your breath and listen to your body'}
              {workoutType === 'training' && 'Maintain proper form and stay hydrated'}
              {workoutType === 'meditation' && 'Find a quiet space and be present in the moment'}
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Controls */}
      <View style={styles.controls}>
        {!isActive ? (
          <TouchableOpacity onPress={() => startWorkout()} activeOpacity={0.8}>
            <LinearGradient
              colors={[workoutColor, `${workoutColor}DD`]}
              style={styles.startButton}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Ionicons name="play" size={32} color="#FFF" />
              <Text style={styles.startButtonText}>Start Workout</Text>
            </LinearGradient>
          </TouchableOpacity>
        ) : (
          <View style={styles.activeControls}>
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
  content: {
    flex: 1,
  },
  scrollContent: {
    padding: theme.spacing.lg,
    gap: theme.spacing.lg,
  },
  timerCard: {
    padding: theme.spacing.xl,
    borderRadius: theme.borderRadius.lg,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  timerLabel: {
    fontSize: theme.fontSize.md,
    marginBottom: theme.spacing.sm,
  },
  timer: {
    fontSize: theme.fontSize.xxxl,
    fontWeight: theme.fontWeight.bold,
    fontVariant: ['tabular-nums'],
  },
  statsRow: {
    flexDirection: 'row',
    gap: theme.spacing.lg,
    marginTop: theme.spacing.md,
  },
  miniStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
  },
  miniStatValue: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.semibold,
  },
  notesCard: {
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  notesLabel: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.semibold,
    marginBottom: theme.spacing.sm,
  },
  notesInput: {
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    fontSize: theme.fontSize.md,
    minHeight: 100,
  },
  tipsCard: {
    flexDirection: 'row',
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.lg,
    gap: theme.spacing.md,
  },
  tipsContent: {
    flex: 1,
    gap: theme.spacing.xs,
  },
  tipsTitle: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.bold,
  },
  tipsText: {
    fontSize: theme.fontSize.sm,
    lineHeight: 20,
  },
  controls: {
    padding: theme.spacing.lg,
  },
  startButton: {
    height: 64,
    borderRadius: theme.borderRadius.full,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.md,
    shadowColor: '#000',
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
  activeControls: {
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
});
