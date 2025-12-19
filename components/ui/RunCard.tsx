import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, useColorScheme } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { RunData } from '@/types/run';
import { runService } from '@/services/runService';
import { theme } from '@/constants/theme';

interface RunCardProps {
  run: RunData;
  onDelete: (id: string) => void;
}

export function RunCard({ run, onDelete }: RunCardProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const date = new Date(run.date);
  const formattedDate = date.toLocaleDateString('en-US', { 
    month: 'short', 
    day: 'numeric',
    year: 'numeric'
  });
  const formattedTime = date.toLocaleTimeString('en-US', { 
    hour: '2-digit', 
    minute: '2-digit'
  });

  return (
    <View style={[styles.container, { backgroundColor: isDark ? theme.colors.card.dark : theme.colors.card.light }]}>
      <View style={styles.header}>
        <View style={styles.dateContainer}>
          <Text style={[styles.date, { color: isDark ? theme.colors.text.dark : theme.colors.text.light }]}>
            {formattedDate}
          </Text>
          <Text style={[styles.time, { color: isDark ? theme.colors.textSecondary.dark : theme.colors.textSecondary.light }]}>
            {formattedTime}
          </Text>
        </View>
        <TouchableOpacity onPress={() => onDelete(run.id)} style={styles.deleteButton}>
          <Ionicons name="trash-outline" size={20} color={theme.colors.error} />
        </TouchableOpacity>
      </View>

      <View style={styles.statsGrid}>
        <View style={styles.stat}>
          <Ionicons name="navigate" size={20} color={theme.colors.primary} />
          <Text style={[styles.statValue, { color: isDark ? theme.colors.text.dark : theme.colors.text.light }]}>
            {runService.formatDistance(run.distance)}
          </Text>
          <Text style={[styles.statLabel, { color: isDark ? theme.colors.textSecondary.dark : theme.colors.textSecondary.light }]}>
            km
          </Text>
        </View>

        <View style={styles.stat}>
          <Ionicons name="time" size={20} color={theme.colors.secondary} />
          <Text style={[styles.statValue, { color: isDark ? theme.colors.text.dark : theme.colors.text.light }]}>
            {runService.formatDuration(run.duration)}
          </Text>
          <Text style={[styles.statLabel, { color: isDark ? theme.colors.textSecondary.dark : theme.colors.textSecondary.light }]}>
            time
          </Text>
        </View>

        <View style={styles.stat}>
          <Ionicons name="speedometer" size={20} color={theme.colors.warning} />
          <Text style={[styles.statValue, { color: isDark ? theme.colors.text.dark : theme.colors.text.light }]}>
            {runService.formatPace(run.pace)}
          </Text>
          <Text style={[styles.statLabel, { color: isDark ? theme.colors.textSecondary.dark : theme.colors.textSecondary.light }]}>
            min/km
          </Text>
        </View>

        <View style={styles.stat}>
          <Ionicons name="flame" size={20} color={theme.colors.error} />
          <Text style={[styles.statValue, { color: isDark ? theme.colors.text.dark : theme.colors.text.light }]}>
            {run.calories}
          </Text>
          <Text style={[styles.statLabel, { color: isDark ? theme.colors.textSecondary.dark : theme.colors.textSecondary.light }]}>
            kcal
          </Text>
        </View>
      </View>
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
  dateContainer: {
    gap: theme.spacing.xs,
  },
  date: {
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.semibold,
  },
  time: {
    fontSize: theme.fontSize.sm,
  },
  deleteButton: {
    padding: theme.spacing.sm,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  stat: {
    alignItems: 'center',
    gap: theme.spacing.xs,
  },
  statValue: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.bold,
  },
  statLabel: {
    fontSize: theme.fontSize.xs,
  },
});
