import React from 'react';
import { View, Text, StyleSheet, FlatList, useColorScheme, RefreshControl } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useWorkoutHistory } from '@/hooks/useWorkoutHistory';
import { WorkoutCard } from '@/components/ui/WorkoutCard';
import { theme } from '@/constants/theme';
import { useAlert } from '@/template';

export default function HistoryScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const insets = useSafeAreaInsets();
  const { showAlert } = useAlert();

  const { workouts, loading, refreshWorkouts, deleteWorkout } = useWorkoutHistory();

  const handleDelete = (id: string) => {
    showAlert(
      'Delete Workout',
      'Are you sure you want to delete this workout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: () => deleteWorkout(id)
        }
      ]
    );
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.title, { color: isDark ? theme.colors.text.dark : theme.colors.text.light }]}>
          Workout History
        </Text>
        <Text style={[styles.subtitle, { color: isDark ? theme.colors.textSecondary.dark : theme.colors.textSecondary.light }]}>
          {workouts.length} {workouts.length === 1 ? 'workout' : 'workouts'}
        </Text>
      </View>

      {/* List */}
      {workouts.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons 
            name="footsteps-outline" 
            size={64} 
            color={isDark ? theme.colors.textSecondary.dark : theme.colors.textSecondary.light} 
          />
          <Text style={[styles.emptyText, { color: isDark ? theme.colors.textSecondary.dark : theme.colors.textSecondary.light }]}>
            No workouts yet
          </Text>
          <Text style={[styles.emptySubtext, { color: isDark ? theme.colors.textSecondary.dark : theme.colors.textSecondary.light }]}>
            Start tracking your workouts to see them here
          </Text>
        </View>
      ) : (
        <FlatList
          data={workouts}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <WorkoutCard workout={item} onDelete={handleDelete} />}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl
              refreshing={loading}
              onRefresh={refreshWorkouts}
              tintColor={theme.colors.primary}
            />
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
    gap: theme.spacing.xs,
  },
  title: {
    fontSize: theme.fontSize.xxl,
    fontWeight: theme.fontWeight.bold,
  },
  subtitle: {
    fontSize: theme.fontSize.md,
  },
  list: {
    paddingHorizontal: theme.spacing.lg,
    paddingBottom: theme.spacing.lg,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: theme.spacing.md,
    paddingHorizontal: theme.spacing.xl,
  },
  emptyText: {
    fontSize: theme.fontSize.xl,
    fontWeight: theme.fontWeight.semibold,
  },
  emptySubtext: {
    fontSize: theme.fontSize.md,
    textAlign: 'center',
  },
});
