import React from 'react';
import { View, Text, StyleSheet, ScrollView, useColorScheme } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useWorkoutHistory } from '@/hooks/useWorkoutHistory';
import { workoutService } from '@/services/workoutService';
import { StatCard } from '@/components/ui/StatCard';
import { theme } from '@/constants/theme';

export default function ProfileScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const insets = useSafeAreaInsets();

  const { stats } = useWorkoutHistory();

  return (
    <ScrollView 
      style={styles.container}
      contentContainerStyle={[styles.content, { paddingTop: insets.top }]}
    >
      {/* Profile Header */}
      <LinearGradient
        colors={[theme.colors.gradient.start, theme.colors.gradient.end]}
        style={styles.profileHeader}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.avatarContainer}>
          <Ionicons name="person" size={48} color="#FFF" />
        </View>
        <Text style={styles.name}>Runner</Text>
        <Text style={styles.tagline}>Keep pushing forward</Text>
      </LinearGradient>

      {/* Stats Overview */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: isDark ? theme.colors.text.dark : theme.colors.text.light }]}>
          Your Stats
        </Text>

        <View style={styles.statsRow}>
          <StatCard
            icon="trophy"
            label="Total Workouts"
            value={stats.totalWorkouts.toString()}
          />
          <StatCard
            icon="time"
            label="Total Time"
            value={workoutService.formatDuration(stats.totalDuration)}
          />
        </View>

        <View style={styles.statsRow}>
          <StatCard
            icon="flame"
            label="Calories"
            value={stats.totalCalories.toString()}
            unit="kcal"
          />
          <StatCard
            icon="footsteps"
            label="Runs"
            value={(stats.byType.running?.count || 0).toString()}
          />
        </View>

        <View style={styles.statsRow}>
          <StatCard
            icon="fitness"
            label="Yoga Sessions"
            value={(stats.byType.yoga?.count || 0).toString()}
          />
          <StatCard
            icon="barbell"
            label="Training"
            value={(stats.byType.training?.count || 0).toString()}
          />
        </View>
      </View>

      {/* Achievements */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: isDark ? theme.colors.text.dark : theme.colors.text.light }]}>
          Achievements
        </Text>
        
        <View style={[styles.achievementCard, { backgroundColor: isDark ? theme.colors.card.dark : theme.colors.card.light }]}>
          <Ionicons name="medal" size={32} color={theme.colors.warning} />
          <View style={styles.achievementContent}>
            <Text style={[styles.achievementTitle, { color: isDark ? theme.colors.text.dark : theme.colors.text.light }]}>
              {stats.totalWorkouts >= 10 ? 'Fitness Enthusiast' : 'Getting Started'}
            </Text>
            <Text style={[styles.achievementText, { color: isDark ? theme.colors.textSecondary.dark : theme.colors.textSecondary.light }]}>
              {stats.totalWorkouts >= 10 
                ? 'Completed 10+ workouts!' 
                : `${Math.max(0, 10 - stats.totalWorkouts)} more workouts to unlock`}
            </Text>
          </View>
        </View>

        <View style={[styles.achievementCard, { backgroundColor: isDark ? theme.colors.card.dark : theme.colors.card.light }]}>
          <Ionicons name="flash" size={32} color={theme.colors.primary} />
          <View style={styles.achievementContent}>
            <Text style={[styles.achievementTitle, { color: isDark ? theme.colors.text.dark : theme.colors.text.light }]}>
              {stats.totalCalories >= 5000 ? 'Calorie Crusher' : 'Building Momentum'}
            </Text>
            <Text style={[styles.achievementText, { color: isDark ? theme.colors.textSecondary.dark : theme.colors.textSecondary.light }]}>
              {stats.totalCalories >= 5000 
                ? 'Burned 5000+ calories!' 
                : `${Math.max(0, 5000 - stats.totalCalories)} kcal to go`}
            </Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingBottom: theme.spacing.xl,
  },
  profileHeader: {
    alignItems: 'center',
    paddingVertical: theme.spacing.xl,
    paddingHorizontal: theme.spacing.lg,
    gap: theme.spacing.md,
  },
  avatarContainer: {
    width: 96,
    height: 96,
    borderRadius: theme.borderRadius.full,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#FFF',
  },
  name: {
    fontSize: theme.fontSize.xxl,
    fontWeight: theme.fontWeight.bold,
    color: '#FFF',
  },
  tagline: {
    fontSize: theme.fontSize.md,
    color: 'rgba(255, 255, 255, 0.9)',
  },
  section: {
    padding: theme.spacing.lg,
    gap: theme.spacing.md,
  },
  sectionTitle: {
    fontSize: theme.fontSize.xl,
    fontWeight: theme.fontWeight.bold,
    marginBottom: theme.spacing.sm,
  },
  statsRow: {
    flexDirection: 'row',
    gap: theme.spacing.md,
  },
  achievementCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.lg,
    gap: theme.spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  achievementContent: {
    flex: 1,
    gap: theme.spacing.xs,
  },
  achievementTitle: {
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.semibold,
  },
  achievementText: {
    fontSize: theme.fontSize.sm,
  },
});
