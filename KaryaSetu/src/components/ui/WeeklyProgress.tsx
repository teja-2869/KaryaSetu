// KaryaSetu WeeklyProgress Component
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '../../theme';
import { borderRadius } from '../../theme/spacing';
import { WeeklyStats } from '../../types';

interface WeeklyProgressProps {
  stats: WeeklyStats;
  daysData?: { day: string; completed: number; total: number }[];
}

export const WeeklyProgress: React.FC<WeeklyProgressProps> = ({ stats, daysData }) => {
  const defaultDaysData = [
    { day: 'S', completed: 0, total: 0 },
    { day: 'M', completed: 0, total: 0 },
    { day: 'T', completed: 0, total: 0 },
    { day: 'W', completed: 0, total: 0 },
    { day: 'T', completed: 0, total: 0 },
    { day: 'F', completed: 0, total: 0 },
    { day: 'S', completed: 0, total: 0 },
  ];

  const displayData = daysData || defaultDaysData;
  const today = new Date().getDay();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Weekly Progress</Text>
        <View style={styles.statsRow}>
          <Text style={styles.statsText}>{stats.completedTasks}/{stats.totalTasks} tasks</Text>
          <Text style={styles.statsPercent}>{stats.completionRate}%</Text>
        </View>
      </View>

      <View style={styles.progressContainer}>
        <View style={styles.progressBar}>
          <View 
            style={[
              styles.progressFill, 
              { width: `${stats.completionRate}%` }
            ]} 
          />
        </View>
      </View>

      <View style={styles.daysContainer}>
        {displayData.map((day, index) => {
          const isCurrentDay = index === today;
          const hasActivity = day.total > 0;
          const completionPercent = day.total > 0 ? (day.completed / day.total) * 100 : 0;

          return (
            <View key={index} style={styles.dayColumn}>
              <View
                style={[
                  styles.dayCircle,
                  isCurrentDay && styles.currentDayCircle,
                  hasActivity && completionPercent === 100 && styles.completedDay,
                  hasActivity && completionPercent > 0 && completionPercent < 100 && styles.partialDay,
                ]}
              >
                {hasActivity ? (
                  <Text style={[
                    styles.dayCount,
                    isCurrentDay && styles.currentDayText,
                  ]}>
                    {day.completed}
                  </Text>
                ) : (
                  <View style={styles.emptyDot} />
                )}
              </View>
              <Text style={[
                styles.dayLabel,
                isCurrentDay && styles.currentDayLabel,
              ]}>
                {day.day}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statsText: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  statsPercent: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.primary,
  },
  progressContainer: {
    marginBottom: 16,
  },
  progressBar: {
    height: 8,
    backgroundColor: colors.surfaceSecondary,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: 4,
  },
  daysContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  dayColumn: {
    alignItems: 'center',
  },
  dayCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.surfaceSecondary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  currentDayCircle: {
    borderWidth: 2,
    borderColor: colors.primary,
  },
  completedDay: {
    backgroundColor: colors.success,
  },
  partialDay: {
    backgroundColor: colors.primary,
  },
  dayCount: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textInverse,
  },
  currentDayText: {
    color: colors.textPrimary,
  },
  emptyDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.border,
  },
  dayLabel: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  currentDayLabel: {
    color: colors.primary,
    fontWeight: '600',
  },
});

export default WeeklyProgress;
