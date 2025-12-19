import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, useColorScheme } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { ExerciseCard } from '@/components/ui/ExerciseCard';
import { exerciseLibrary, workoutPrograms } from '@/services/workoutService';
import { theme } from '@/constants/theme';
import { WorkoutType } from '@/types/workout';

export default function WorkoutsScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [selectedCategory, setSelectedCategory] = useState<WorkoutType>('yoga');

  const categories: { type: WorkoutType; icon: string; color: string }[] = [
    { type: 'yoga', icon: 'fitness', color: '#A78BFA' },
    { type: 'training', icon: 'barbell', color: '#F59E0B' },
    { type: 'meditation', icon: 'leaf', color: '#8B5CF6' },
  ];

  const filteredExercises = exerciseLibrary.filter(e => e.type === selectedCategory);
  const filteredPrograms = workoutPrograms.filter(p => p.type === selectedCategory);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.title, { color: isDark ? theme.colors.text.dark : theme.colors.text.light }]}>
          Workouts & Training
        </Text>
        <Text style={[styles.subtitle, { color: isDark ? theme.colors.textSecondary.dark : theme.colors.textSecondary.light }]}>
          Choose your workout type
        </Text>
      </View>

      {/* Category Tabs */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.categoriesContainer}
        contentContainerStyle={styles.categoriesContent}
      >
        {categories.map(cat => (
          <TouchableOpacity
            key={cat.type}
            onPress={() => setSelectedCategory(cat.type)}
            activeOpacity={0.7}
          >
            <LinearGradient
              colors={selectedCategory === cat.type ? [cat.color, cat.color] : [isDark ? theme.colors.card.dark : theme.colors.card.light, isDark ? theme.colors.card.dark : theme.colors.card.light]}
              style={styles.categoryCard}
            >
              <Ionicons
                name={cat.icon as any}
                size={28}
                color={selectedCategory === cat.type ? '#FFF' : (isDark ? theme.colors.text.dark : theme.colors.text.light)}
              />
              <Text style={[
                styles.categoryText,
                {
                  color: selectedCategory === cat.type ? '#FFF' : (isDark ? theme.colors.text.dark : theme.colors.text.light)
                }
              ]}>
                {cat.type.charAt(0).toUpperCase() + cat.type.slice(1)}
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView style={styles.content} contentContainerStyle={styles.scrollContent}>
        {/* Quick Start */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: isDark ? theme.colors.text.dark : theme.colors.text.light }]}>
            Quick Start
          </Text>
          <TouchableOpacity
            onPress={() => router.push(`/workout-session?type=${selectedCategory}` as unknown as any)}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={[theme.colors.gradient.start, theme.colors.gradient.end]}
              style={styles.quickStartButton}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Ionicons name="play-circle" size={32} color="#FFF" />
              <Text style={styles.quickStartText}>
                Start {selectedCategory.charAt(0).toUpperCase() + selectedCategory.slice(1)} Session
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {/* Programs */}
        {filteredPrograms.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: isDark ? theme.colors.text.dark : theme.colors.text.light }]}>
              Programs
            </Text>
            {filteredPrograms.map(program => (
              <View
                key={program.id}
                style={[styles.programCard, { backgroundColor: isDark ? theme.colors.card.dark : theme.colors.card.light }]}
              >
                <View style={styles.programHeader}>
                  <Text style={[styles.programName, { color: isDark ? theme.colors.text.dark : theme.colors.text.light }]}>
                    {program.name}
                  </Text>
                  <View style={[styles.difficultyBadge, { backgroundColor: `${theme.colors.primary}20` }]}>
                    <Text style={[styles.difficultyText, { color: theme.colors.primary }]}>
                      {program.difficulty}
                    </Text>
                  </View>
                </View>
                <Text style={[styles.programDescription, { color: isDark ? theme.colors.textSecondary.dark : theme.colors.textSecondary.light }]}>
                  {program.description}
                </Text>
                <View style={styles.programDetails}>
                  <View style={styles.programDetail}>
                    <Ionicons name="calendar-outline" size={16} color={theme.colors.primary} />
                    <Text style={[styles.programDetailText, { color: isDark ? theme.colors.text.dark : theme.colors.text.light }]}>
                      {program.durationWeeks} weeks
                    </Text>
                  </View>
                  <View style={styles.programDetail}>
                    <Ionicons name="fitness-outline" size={16} color={theme.colors.primary} />
                    <Text style={[styles.programDetailText, { color: isDark ? theme.colors.text.dark : theme.colors.text.light }]}>
                      {program.workoutsPerWeek}x per week
                    </Text>
                  </View>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Exercise Library */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: isDark ? theme.colors.text.dark : theme.colors.text.light }]}>
            Exercise Library
          </Text>
          {filteredExercises.map(exercise => (
            <ExerciseCard
              key={exercise.id}
              exercise={exercise}
              onPress={() => {}}
            />
          ))}
        </View>
      </ScrollView>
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
  categoriesContainer: {
    maxHeight: 100,
  },
  categoriesContent: {
    paddingHorizontal: theme.spacing.lg,
    gap: theme.spacing.md,
  },
  categoryCard: {
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.lg,
    borderRadius: theme.borderRadius.lg,
    alignItems: 'center',
    gap: theme.spacing.sm,
    minWidth: 100,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  categoryText: {
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.semibold,
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    padding: theme.spacing.lg,
  },
  section: {
    marginBottom: theme.spacing.xl,
  },
  sectionTitle: {
    fontSize: theme.fontSize.xl,
    fontWeight: theme.fontWeight.bold,
    marginBottom: theme.spacing.md,
  },
  quickStartButton: {
    height: 64,
    borderRadius: theme.borderRadius.lg,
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
  quickStartText: {
    color: '#FFF',
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.bold,
  },
  programCard: {
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.lg,
    marginBottom: theme.spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  programHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  programName: {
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
  programDescription: {
    fontSize: theme.fontSize.sm,
    lineHeight: 20,
    marginBottom: theme.spacing.md,
  },
  programDetails: {
    flexDirection: 'row',
    gap: theme.spacing.lg,
  },
  programDetail: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
  },
  programDetailText: {
    fontSize: theme.fontSize.sm,
  },
});
