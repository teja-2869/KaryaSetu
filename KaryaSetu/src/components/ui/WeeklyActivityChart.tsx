// KaryaSetu Weekly Activity Chart
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '../../theme';
import { borderRadius } from '../../theme/spacing';

interface DayActivity {
  day: string;
  date: Date;
  completed: number;
  total: number;
}

interface WeeklyActivityChartProps {
  activities: DayActivity[];
}

export const WeeklyActivityChart: React.FC<WeeklyActivityChartProps> = ({ activities }) => {
  const today = new Date();
  const todayStr = today.toDateString();

  const maxTasks = Math.max(...activities.map(a => a.total), 1);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Weekly Activity</Text>
        <Text style={styles.subtitle}>Your task completion this week</Text>
      </View>

      <View style={styles.chartContainer}>
        {activities.map((activity, index) => {
          const isToday = activity.date.toDateString() === todayStr;
          const completionHeight = activity.total > 0 
            ? (activity.completed / maxTasks) * 100 
            : 0;
          const hasActivity = activity.total > 0;

          return (
            <View key={index} style={styles.dayColumn}>
              <View style={styles.barContainer}>
                {/* Background bar */}
                <View style={styles.barBackground} />
                
                {/* Completed bar */}
                {hasActivity && (
                  <View 
                    style={[
                      styles.barFill, 
                      { 
                        height: `${completionHeight}%`,
                        backgroundColor: activity.completed === activity.total 
                          ? colors.success 
                          : colors.primary,
                      }
                    ]} 
                  />
                )}
                
                {/* Today indicator */}
                {isToday && <View style={styles.todayIndicator} />}
              </View>
              
              {/* Task count */}
              {hasActivity && (
                <Text style={styles.taskCount}>
                  {activity.completed}/{activity.total}
                </Text>
              )}
              
              {/* Day label */}
              <Text style={[styles.dayLabel, isToday && styles.todayLabel]}>
                {activity.day}
              </Text>
            </View>
          );
        })}
      </View>

      {/* Legend */}
      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: colors.success }]} />
          <Text style={styles.legendText}>Fully completed</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: colors.primary }]} />
          <Text style={styles.legendText}>Partially completed</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: 20,
    marginBottom: 20,
  },
  header: {
    marginBottom: 20,
  },
  title: {
    fontSize: 17,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  chartContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 140,
    marginBottom: 12,
  },
  dayColumn: {
    flex: 1,
    alignItems: 'center',
  },
  barContainer: {
    width: 28,
    height: 100,
    position: 'relative',
    justifyContent: 'flex-end',
  },
  barBackground: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '100%',
    backgroundColor: colors.surfaceSecondary,
    borderRadius: 6,
  },
  barFill: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    borderRadius: 6,
    minHeight: 4,
  },
  todayIndicator: {
    position: 'absolute',
    top: -8,
    left: '50%',
    marginLeft: -4,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary,
  },
  taskCount: {
    fontSize: 10,
    fontWeight: '600',
    color: colors.textTertiary,
    marginTop: 6,
  },
  dayLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 4,
    fontWeight: '500',
  },
  todayLabel: {
    color: colors.primary,
    fontWeight: '600',
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 20,
    marginTop: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendText: {
    fontSize: 11,
    color: colors.textTertiary,
  },
});

export default WeeklyActivityChart;