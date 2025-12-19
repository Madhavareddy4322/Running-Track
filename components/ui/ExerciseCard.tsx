import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, useColorScheme } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Exercise } from '@/types/workout';
import { theme } from '@/constants/theme';

interface ExerciseCardProps {
  exercise: Exercise;
  onPress?: () => void;
}

export function ExerciseCard({ exercise, onPress }: ExerciseCardProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner':
        return theme.colors.success;
      case 'intermediate':
        return theme.colors.warning;
      case 'advanced':
        return theme.colors.error;
      default:
        return theme.colors.primary;
    }
  };

  return (
    <TouchableOpacity
      style={[styles.container, { backgroundColor: isDark ? theme.colors.card.dark : theme.colors.card.light }]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={[styles.name, { color: isDark ? theme.colors.text.dark : theme.colors.text.light }]}>
            {exercise.name}
          </Text>
          <View style={[styles.difficultyBadge, { backgroundColor: `${getDifficultyColor(exercise.difficulty)}20` }]}>
            <Text style={[styles.difficultyText, { color: getDifficultyColor(exercise.difficulty) }]}>
              {exercise.difficulty}
            </Text>
          </View>
        </View>

        <Text style={[styles.category, { color: isDark ? theme.colors.textSecondary.dark : theme.colors.textSecondary.light }]}>
          {exercise.category}
        </Text>

        <Text style={[styles.description, { color: isDark ? theme.colors.textSecondary.dark : theme.colors.textSecondary.light }]}>
          {exercise.description}
        </Text>

        <View style={styles.details}>
          {exercise.duration && (
            <View style={styles.detail}>
              <Ionicons name="time-outline" size={16} color={theme.colors.primary} />
              <Text style={[styles.detailText, { color: isDark ? theme.colors.text.dark : theme.colors.text.light }]}>
                {Math.floor(exercise.duration / 60)} min
              </Text>
            </View>
          )}
          {exercise.sets && exercise.reps && (
            <View style={styles.detail}>
              <Ionicons name="fitness-outline" size={16} color={theme.colors.primary} />
              <Text style={[styles.detailText, { color: isDark ? theme.colors.text.dark : theme.colors.text.light }]}>
                {exercise.sets}x{exercise.reps}
              </Text>
            </View>
          )}
          <View style={styles.detail}>
            <Ionicons name="flame-outline" size={16} color={theme.colors.error} />
            <Text style={[styles.detailText, { color: isDark ? theme.colors.text.dark : theme.colors.text.light }]}>
              ~{exercise.caloriesPerMinute * (exercise.duration ? Math.floor(exercise.duration / 60) : 5)} kcal
            </Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: theme.borderRadius.lg,
    marginBottom: theme.spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  content: {
    padding: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  name: {
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.bold,
    flex: 1,
  },
  difficultyBadge: {
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.sm,
  },
  difficultyText: {
    fontSize: theme.fontSize.xs,
    fontWeight: theme.fontWeight.semibold,
    textTransform: 'uppercase',
  },
  category: {
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.medium,
  },
  description: {
    fontSize: theme.fontSize.sm,
    lineHeight: 20,
  },
  details: {
    flexDirection: 'row',
    gap: theme.spacing.md,
    marginTop: theme.spacing.xs,
  },
  detail: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
  },
  detailText: {
    fontSize: theme.fontSize.sm,
  },
});
