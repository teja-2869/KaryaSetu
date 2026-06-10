// KaryaSetu Statistics Screen - Premium UI Redesign
import React, { useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTasks } from '../../context';
import { colors } from '../../theme';
import { borderRadius, shadows } from '../../theme/spacing';
import { CATEGORY_CONFIG } from '../../types';

const { width } = Dimensions.get('window');
const CARD_GAP = 12;
const CARD_WIDTH = (width - 40 - CARD_GAP) / 2;

export const StatsScreen: React.FC = () => {
  const { tasks } = useTasks();

  // Keep all existing calculations unchanged
  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter(t => t.status === 'completed').length;
    const pending = tasks.filter(t => t.status === 'pending').length;
    const inProgress = tasks.filter(t => t.status === 'in_progress').length;
    const carriedForward = tasks.filter(t => t.status === 'carried_forward').length;
    const activeTasks = pending + inProgress + carriedForward;

    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

    const today = new Date();
    let streak = 0;
    
    for (let i = 0; i < 30; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);
      const dateStr = date.toDateString();
      
      const dayCompletedTasks = tasks.filter(t => {
        if (!t.completedAt) return false;
        return new Date(t.completedAt).toDateString() === dateStr;
      });
      
      if (dayCompletedTasks.length > 0) {
        streak++;
      } else if (i > 0) {
        break;
      }
    }

    const categoryBreakdown = Object.entries(CATEGORY_CONFIG)
      .map(([key, config]) => {
        const categoryTasks = tasks.filter(t => t.category === key);
        const completedCount = categoryTasks.filter(t => t.status === 'completed').length;
        return {
          category: key,
          total: categoryTasks.length,
          completed: completedCount,
          percentage: categoryTasks.length > 0 ? Math.round((completedCount / categoryTasks.length) * 100) : 0,
          config,
        };
      })
      .filter(c => c.total > 0)
      .sort((a, b) => b.total - a.total);

    const weekActivities = [];
    const dayNames = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);
      const dateStr = date.toDateString();
      const dayIndex = date.getDay();
      
      const dayTasks = tasks.filter(t => {
        const taskDate = new Date(t.dueDate).toDateString();
        return taskDate === dateStr;
      });
      
      const completedOnDay = dayTasks.filter(t => t.status === 'completed').length;
      
      weekActivities.push({
        day: dayNames[dayIndex],
        date: date,
        completed: completedOnDay,
        total: dayTasks.length,
      });
    }

    // Check if there's any activity this week
    const hasWeeklyActivity = weekActivities.some(a => a.total > 0);

    return {
      total,
      completed,
      pending,
      inProgress,
      carriedForward,
      activeTasks,
      completionRate,
      categoryBreakdown,
      streak,
      weekActivities,
      hasWeeklyActivity,
    };
  }, [tasks]);

  const hasAnyData = stats.total > 0;

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Page Header */}
        <View style={styles.pageHeader}>
          <Text style={styles.pageTitle}>Statistics</Text>
          <Text style={styles.pageSubtitle}>Your productivity at a glance</Text>
        </View>

        {/* HERO: Productivity Overview */}
        <View style={styles.heroCard}>
          <View style={styles.heroTop}>
            <View style={styles.heroCircleOuter}>
              <View style={styles.heroCircleInner}>
                <Text style={styles.heroPercentage}>{stats.completionRate}%</Text>
              </View>
            </View>
            <View style={styles.heroInfo}>
              <Text style={styles.heroTitle}>Productivity Overview</Text>
              <Text style={styles.heroDescription}>
                {hasAnyData 
                  ? `${stats.completed} of ${stats.total} tasks completed`
                  : 'Start adding tasks to track your progress'
                }
              </Text>
            </View>
          </View>

          {/* Horizontal Progress Bar */}
          <View style={styles.progressSection}>
            <View style={styles.progressHeader}>
              <Text style={styles.progressLabel}>Completion Rate</Text>
              <Text style={styles.progressValue}>{stats.completionRate}%</Text>
            </View>
            <View style={styles.progressBar}>
              <View 
                style={[
                  styles.progressFill, 
                  { width: `${stats.completionRate}%` }
                ]} 
              />
            </View>
          </View>

          {/* Quick Stats Row */}
          <View style={styles.heroStatsRow}>
            <View style={styles.heroStatItem}>
              <Text style={styles.heroStatValue}>{stats.completed}</Text>
              <Text style={styles.heroStatLabel}>Completed</Text>
            </View>
            <View style={styles.heroStatDivider} />
            <View style={styles.heroStatItem}>
              <Text style={styles.heroStatValue}>{stats.activeTasks}</Text>
              <Text style={styles.heroStatLabel}>Active</Text>
            </View>
            <View style={styles.heroStatDivider} />
            <View style={styles.heroStatItem}>
              <Text style={styles.heroStatValue}>{stats.streak}</Text>
              <Text style={styles.heroStatLabel}>Day Streak</Text>
            </View>
          </View>
        </View>

        {/* 2x2 Metric Grid */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Task Metrics</Text>
        </View>
        
        <View style={styles.metricsGrid}>
          {/* Total Tasks */}
          <View style={styles.metricCard}>
            <View style={[styles.metricIconBg, { backgroundColor: colors.info + '15' }]}>
              <Ionicons name="layers-outline" size={22} color={colors.info} />
            </View>
            <Text style={styles.metricValue}>{stats.total}</Text>
            <Text style={styles.metricLabel}>Total Tasks</Text>
          </View>

          {/* Completed */}
          <View style={styles.metricCard}>
            <View style={[styles.metricIconBg, { backgroundColor: colors.success + '15' }]}>
              <Ionicons name="checkmark-circle-outline" size={22} color={colors.success} />
            </View>
            <Text style={styles.metricValue}>{stats.completed}</Text>
            <Text style={styles.metricLabel}>Completed</Text>
          </View>

          {/* Active */}
          <View style={styles.metricCard}>
            <View style={[styles.metricIconBg, { backgroundColor: colors.warning + '15' }]}>
              <Ionicons name="time-outline" size={22} color={colors.warning} />
            </View>
            <Text style={styles.metricValue}>{stats.activeTasks}</Text>
            <Text style={styles.metricLabel}>Active</Text>
          </View>

          {/* Carried Forward */}
          <View style={styles.metricCard}>
            <View style={[styles.metricIconBg, { backgroundColor: colors.primary + '15' }]}>
              <Ionicons name="repeat-outline" size={22} color={colors.primary} />
            </View>
            <Text style={styles.metricValue}>{stats.carriedForward}</Text>
            <Text style={styles.metricLabel}>Carried Forward</Text>
          </View>
        </View>

        {/* Weekly Activity Section */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Weekly Activity</Text>
          <Text style={styles.sectionSubtitle}>Last 7 days</Text>
        </View>

        <View style={styles.weeklyCard}>
          {stats.hasWeeklyActivity ? (
            <>
              <View style={styles.weeklyBarsContainer}>
                {stats.weekActivities.map((activity, index) => {
                  const isToday = index === 6;
                  const hasTasks = activity.total > 0;
                  const barHeight = hasTasks 
                    ? Math.max((activity.completed / Math.max(activity.total, 1)) * 100, 8)
                    : 8;

                  return (
                    <View key={index} style={styles.weeklyBarColumn}>
                      <View style={styles.weeklyBarWrapper}>
                        <View 
                          style={[
                            styles.weeklyBar, 
                            { 
                              height: barHeight,
                              backgroundColor: hasTasks 
                                ? (activity.completed === activity.total ? colors.success : colors.primary)
                                : colors.surfaceSecondary
                            }
                          ]} 
                        />
                      </View>
                      <Text style={[styles.weeklyDayLabel, isToday && styles.weeklyDayLabelToday]}>
                        {activity.day}
                      </Text>
                    </View>
                  );
                })}
              </View>

              {/* Legend */}
              <View style={styles.weeklyLegend}>
                <View style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: colors.success }]} />
                  <Text style={styles.legendText}>Fully completed</Text>
                </View>
                <View style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: colors.primary }]} />
                  <Text style={styles.legendText}>Partially completed</Text>
                </View>
              </View>
            </>
          ) : (
            <View style={styles.weeklyEmpty}>
              <Ionicons name="calendar-outline" size={32} color={colors.textTertiary} />
              <Text style={styles.weeklyEmptyTitle}>No activity recorded yet</Text>
              <Text style={styles.weeklyEmptyText}>Complete tasks to see your weekly progress</Text>
            </View>
          )}
        </View>

        {/* Category Breakdown Section */}
        {stats.categoryBreakdown.length > 0 && (
          <>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Category Breakdown</Text>
            </View>

            <View style={styles.categoryContainer}>
              {stats.categoryBreakdown.map(item => (
                <View key={item.category} style={styles.categoryCard}>
                  <View style={styles.categoryRow}>
                    <View style={styles.categoryLeft}>
                      <View style={[styles.categoryIconCircle, { backgroundColor: item.config.color + '15' }]}>
                        <Ionicons name={item.config.icon as any} size={18} color={item.config.color} />
                      </View>
                      <View>
                        <Text style={styles.categoryName}>{item.config.label}</Text>
                        <Text style={styles.categoryCount}>{item.completed} of {item.total} completed</Text>
                      </View>
                    </View>
                    <Text style={[styles.categoryPercent, { color: item.config.color }]}>
                      {item.percentage}%
                    </Text>
                  </View>
                  <View style={styles.categoryProgressBar}>
                    <View 
                      style={[
                        styles.categoryProgressFill, 
                        { width: `${item.percentage}%`, backgroundColor: item.config.color }
                      ]} 
                    />
                  </View>
                </View>
              ))}
            </View>
          </>
        )}

        {/* Empty State - Only when no tasks exist */}
        {!hasAnyData && (
          <View style={styles.emptyState}>
            <View style={styles.emptyIconCircle}>
              <Ionicons name="analytics-outline" size={48} color={colors.textTertiary} />
            </View>
            <Text style={styles.emptyTitle}>No Statistics Yet</Text>
            <Text style={styles.emptyMessage}>
              Add your first task to start tracking your productivity
            </Text>
          </View>
        )}

        <View style={styles.bottomPadding} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.warmWhite,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 60,
  },

  // Page Header
  pageHeader: {
    marginBottom: 24,
  },
  pageTitle: {
    fontSize: 34,
    fontWeight: '700',
    color: colors.textPrimary,
    letterSpacing: 0.3,
  },
  pageSubtitle: {
    fontSize: 15,
    color: colors.textSecondary,
    marginTop: 4,
  },

  // HERO Card - Productivity Overview
  heroCard: {
    backgroundColor: colors.surface,
    borderRadius: 24,
    padding: 24,
    marginBottom: 28,
    ...shadows.md,
  },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  heroCircleOuter: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: colors.primary + '10',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 20,
  },
  heroCircleInner: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.primary + '15',
    justifyContent: 'center',
    alignItems: 'center',
  },
  heroPercentage: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.primary,
  },
  heroInfo: {
    flex: 1,
  },
  heroTitle: {
    fontSize: 22,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 6,
  },
  heroDescription: {
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 20,
  },

  // Progress Section
  progressSection: {
    marginBottom: 24,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  progressLabel: {
    fontSize: 13,
    fontWeight: '500',
    color: colors.textSecondary,
  },
  progressValue: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.primary,
  },
  progressBar: {
    height: 12,
    backgroundColor: colors.surfaceSecondary,
    borderRadius: 6,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: 6,
  },

  // Hero Stats Row
  heroStatsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  heroStatItem: {
    flex: 1,
    alignItems: 'center',
  },
  heroStatValue: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  heroStatLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 4,
  },
  heroStatDivider: {
    width: 1,
    height: 36,
    backgroundColor: colors.border,
  },

  // Section Headers
  sectionHeader: {
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  sectionSubtitle: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 2,
  },

  // 2x2 Metrics Grid
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: CARD_GAP,
    marginBottom: 28,
  },
  metricCard: {
    width: CARD_WIDTH,
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: 18,
    ...shadows.sm,
  },
  metricIconBg: {
    width: 44,
    height: 44,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  metricValue: {
    fontSize: 32,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 4,
  },
  metricLabel: {
    fontSize: 13,
    color: colors.textSecondary,
    fontWeight: '500',
  },

  // Weekly Activity Card
  weeklyCard: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: 20,
    marginBottom: 28,
    ...shadows.sm,
  },
  weeklyBarsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 120,
    marginBottom: 16,
  },
  weeklyBarColumn: {
    flex: 1,
    alignItems: 'center',
  },
  weeklyBarWrapper: {
    width: 24,
    height: 100,
    justifyContent: 'flex-end',
  },
  weeklyBar: {
    width: '100%',
    borderRadius: 6,
    minHeight: 8,
  },
  weeklyDayLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 8,
    fontWeight: '500',
  },
  weeklyDayLabelToday: {
    color: colors.primary,
    fontWeight: '600',
  },
  weeklyLegend: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 24,
    paddingTop: 16,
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
    fontSize: 12,
    color: colors.textTertiary,
  },
  weeklyEmpty: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  weeklyEmptyTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
    marginTop: 12,
  },
  weeklyEmptyText: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 4,
  },

  // Category Breakdown
  categoryContainer: {
    marginBottom: 20,
  },
  categoryCard: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 10,
    ...shadows.sm,
  },
  categoryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  categoryLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  categoryIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  categoryName: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 2,
  },
  categoryCount: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  categoryPercent: {
    fontSize: 18,
    fontWeight: '700',
  },
  categoryProgressBar: {
    height: 6,
    backgroundColor: colors.surfaceSecondary,
    borderRadius: 3,
    overflow: 'hidden',
  },
  categoryProgressFill: {
    height: '100%',
    borderRadius: 3,
  },

  // Empty State
  emptyState: {
    alignItems: 'center',
    paddingVertical: 48,
    paddingHorizontal: 24,
  },
  emptyIconCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: colors.surfaceSecondary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 8,
  },
  emptyMessage: {
    fontSize: 15,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },

  bottomPadding: {
    height: 120,
  },
});

export default StatsScreen;
