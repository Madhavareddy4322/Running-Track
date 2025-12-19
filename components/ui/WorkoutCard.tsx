import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, useColorScheme } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { WorkoutData } from '@/types/workout';
import { workoutService } from '@/services/workoutService';
import { theme } from '@/constants/theme';

interface WorkoutCardProps {
  workout: WorkoutData;
  onDelete: (id: string) => void;
}

export function WorkoutCard({ workout, onDelete }: WorkoutCardProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const date = new Date(workout.date);
  const formattedDate = date.toLocaleDateString('en-US', { 
    month: 'short', 
    day: 'numeric',
    year: 'numeric'
  });
  const formattedTime = date.toLocaleTimeString('en-US', { 
    hour: '2-digit', 
    minute: '2-digit'
  });

  const workoutColor = workoutService.getWorkoutColor(workout.type);
  const workoutIcon = workoutService.getWorkoutIcon(workout.type);

  return (
    <View style={[styles.container, { backgroundColor: isDark ? theme.colors.card.dark : theme.colors.card.light }]}>
      <View style={styles.header}>
        <View style={styles.typeContainer}>
          <View style={[styles.iconBadge, { backgroundColor: `${workoutColor}20` }]}>
            <Ionicons name={workoutIcon as any} size={24} color={workoutColor} />
          </View>
          <View>
            <Text style={[styles.type, { color: isDark ? theme.colors.text.dark : theme.colors.text.light }]}>
              {workout.type.charAt(0).toUpperCase() + workout.type.slice(1)}
            </Text>
            <Text style={[styles.time, { color: isDark ? theme.colors.textSecondary.dark : theme.colors.textSecondary.light }]}>
              {formattedDate} • {formattedTime}
            </Text>
          </View>
        </View>
        <TouchableOpacity onPress={() => onDelete(workout.id)} style={styles.deleteButton}>
          <Ionicons name="trash-outline" size={20} color={theme.colors.error} />
        </TouchableOpacity>
      </View>

      <View style={styles.statsGrid}>
        <View style={styles.stat}>
          <Ionicons name="time" size={18} color={theme.colors.primary} />
          <Text style={[styles.statValue, { color: isDark ? theme.colors.text.dark : theme.colors.text.light }]}>
            {workoutService.formatDuration(workout.duration)}
          </Text>
          <Text style={[styles.statLabel, { color: isDark ? theme.colors.textSecondary.dark : theme.colors.textSecondary.light }]}>
            Duration
          </Text>
        </View>

        {workout.distance !== undefined && (
          <View style={styles.stat}>
            <Ionicons name="navigate" size={18} color={theme.colors.secondary} />
            <Text style={[styles.statValue, { color: isDark ? theme.colors.text.dark : theme.colors.text.light }]}>
              {workoutService.formatDistance(workout.distance)}
            </Text>
            <Text style={[styles.statLabel, { color: isDark ? theme.colors.textSecondary.dark : theme.colors.textSecondary.light }]}>
              km
            </Text>
          </View>
        )}

        {workout.pace !== undefined && (
          <View style={styles.stat}>
            <Ionicons name="speedometer" size={18} color={theme.colors.warning} />
            <Text style={[styles.statValue, { color: isDark ? theme.colors.text.dark : theme.colors.text.light }]}>
              {workoutService.formatPace(workout.pace)}
            </Text>
            <Text style={[styles.statLabel, { color: isDark ? theme.colors.textSecondary.dark : theme.colors.textSecondary.light }]}>
              pace
            </Text>
          </View>
        )}

        <View style={styles.stat}>
          <Ionicons name="flame" size={18} color={theme.colors.error} />
          <Text style={[styles.statValue, { color: isDark ? theme.colors.text.dark : theme.colors.text.light }]}>
            {workout.calories}
          </Text>
          <Text style={[styles.statLabel, { color: isDark ? theme.colors.textSecondary.dark : theme.colors.textSecondary.light }]}>
            kcal
          </Text>
        </View>
      </View>

      {workout.notes && (
        <View style={styles.notesContainer}>
          <Text style={[styles.notes, { color: isDark ? theme.colors.textSecondary.dark : theme.colors.textSecondary.light }]}>
            {workout.notes}
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.lg,
    marginBottom: theme.spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  typeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
  },
  iconBadge: {
    width: 48,
    height: 48,
    borderRadius: theme.borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  type: {
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.bold,
  },
  time: {
    fontSize: theme.fontSize.sm,
    marginTop: theme.spacing.xs,
  },
  deleteButton: {
    padding: theme.spacing.sm,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: theme.spacing.md,
  },
  stat: {
    alignItems: 'center',
    gap: theme.spacing.xs,
    minWidth: 60,
  },
  statValue: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.bold,
  },
  statLabel: {
    fontSize: theme.fontSize.xs,
  },
  notesContainer: {
    marginTop: theme.spacing.md,
    paddingTop: theme.spacing.md,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border.light,
  },
  notes: {
    fontSize: theme.fontSize.sm,
    fontStyle: 'italic',
  },
});
