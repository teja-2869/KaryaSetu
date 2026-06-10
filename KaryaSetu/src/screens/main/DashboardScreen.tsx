// KaryaSetu Dashboard Screen - Premium UI
import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useAuth, useTasks } from '../../context';
import { colors } from '../../theme';
import { borderRadius, shadows } from '../../theme/spacing';
import { TaskCard, QuickAddTask } from '../../components/ui';
import { getGreeting } from '../../lib/helpers';
import { Task, TaskStatus } from '../../types';

const { width } = Dimensions.get('window');

type NavigationProp = NativeStackNavigationProp<{ 
  TaskDetail: { taskId: string };
  Tasks: { filter?: string };
  Profile: undefined;
}>;

export const DashboardScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const { user } = useAuth();
  const {
    tasks,
    todaysTasks,
    completedToday,
    carryForwardTasksList,
    inProgressTasks,
    overdueTasks,
    weeklyStats,
    updateTaskStatus,
    isLoading,
  } = useTasks();

  const [refreshing, setRefreshing] = useState(false);
  const [showQuickAdd, setShowQuickAdd] = useState(false);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  }, []);

  const handleStatusChange = async (taskId: string, status: TaskStatus) => {
    await updateTaskStatus(taskId, status);
  };

  const pendingToday = todaysTasks.filter(t => t.status === 'pending');
  const inProgressToday = todaysTasks.filter(t => t.status === 'in_progress');
  const activeToday = pendingToday.length + inProgressToday.length;

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
        }
      >
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Text style={styles.greeting}>{getGreeting()}</Text>
            <Text style={styles.userName}>{user?.name || 'User'}</Text>
          </View>
          <TouchableOpacity 
            style={styles.profileButton}
            onPress={() => navigation.navigate('Profile')}
          >
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{user?.name?.charAt(0) || 'U'}</Text>
            </View>
          </TouchableOpacity>
        </View>

        <View style={styles.statsCard}>
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <View style={[styles.statIconBg, { backgroundColor: colors.success + '15' }]}>
                <Ionicons name="checkmark-done" size={18} color={colors.success} />
              </View>
              <Text style={styles.statValue}>{completedToday.length}</Text>
              <Text style={styles.statLabel}>Completed</Text>
            </View>
            
            <View style={styles.statDivider} />
            
            <View style={styles.statItem}>
              <View style={[styles.statIconBg, { backgroundColor: colors.warning + '15' }]}>
                <Ionicons name="time" size={18} color={colors.warning} />
              </View>
              <Text style={styles.statValue}>{activeToday}</Text>
              <Text style={styles.statLabel}>Active</Text>
            </View>
            
            <View style={styles.statDivider} />
            
            <View style={styles.statItem}>
              <View style={[styles.statIconBg, { backgroundColor: colors.primary + '15' }]}>
                <Ionicons name="repeat" size={18} color={colors.primary} />
              </View>
              <Text style={styles.statValue}>{carryForwardTasksList.length}</Text>
              <Text style={styles.statLabel}>Carried</Text>
            </View>
          </View>
        </View>

        {inProgressTasks.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleRow}>
                <View style={styles.sectionIcon}>
                  <Ionicons name="play-circle" size={18} color={colors.primary} />
                </View>
                <View>
                  <Text style={styles.sectionTitle}>Continue Where You Left Off</Text>
                  <Text style={styles.sectionSubtitle}>Resume your in-progress tasks</Text>
                </View>
              </View>
              <View style={styles.countBadge}>
                <Text style={styles.countText}>{inProgressTasks.length}</Text>
              </View>
            </View>
            {inProgressTasks.slice(0, 2).map(task => (
              <TaskCard
                key={task.id}
                task={task}
                onPress={() => navigation.navigate('TaskDetail', { taskId: task.id })}
                onStatusChange={(status) => handleStatusChange(task.id, status)}
              />
            ))}
          </View>
        )}

        {carryForwardTasksList.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleRow}>
                <View style={styles.sectionIcon}>
                  <Ionicons name="repeat" size={18} color={colors.primary} />
                </View>
                <View>
                  <Text style={styles.sectionTitle}>Carry Forward Tasks</Text>
                  <Text style={styles.sectionSubtitle}>Tasks from previous days</Text>
                </View>
              </View>
              <TouchableOpacity onPress={() => navigation.navigate('Tasks', { filter: 'carried_forward' })}>
                <Text style={styles.viewAllText}>View All</Text>
              </TouchableOpacity>
            </View>
            {carryForwardTasksList.slice(0, 2).map(task => (
              <TaskCard
                key={task.id}
                task={task}
                onPress={() => navigation.navigate('TaskDetail', { taskId: task.id })}
                onStatusChange={(status) => handleStatusChange(task.id, status)}
              />
            ))}
          </View>
        )}

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionTitleRow}>
              <View style={styles.sectionIcon}>
                <Ionicons name="today" size={18} color={colors.primary} />
              </View>
              <View>
                <Text style={styles.sectionTitle}>Today's Tasks</Text>
                <Text style={styles.sectionSubtitle}>
                  {todaysTasks.length === 0 
                    ? 'No tasks planned'
                    : `${todaysTasks.length} task${todaysTasks.length !== 1 ? 's' : ''} for today`
                  }
                </Text>
              </View>
            </View>
            {todaysTasks.length > 3 && (
              <TouchableOpacity onPress={() => navigation.navigate('Tasks', { filter: 'today' })}>
                <Text style={styles.viewAllText}>View All</Text>
              </TouchableOpacity>
            )}
          </View>
          
          {todaysTasks.length === 0 ? (
            <View style={styles.emptyState}>
              <View style={styles.emptyIcon}>
                <Ionicons name="checkmark-circle" size={36} color={colors.success} />
              </View>
              <Text style={styles.emptyTitle}>All Clear!</Text>
              <Text style={styles.emptyMessage}>No tasks for today. Tap the + button to add one.</Text>
            </View>
          ) : (
            todaysTasks.slice(0, 3).map(task => (
              <TaskCard
                key={task.id}
                task={task}
                onPress={() => navigation.navigate('TaskDetail', { taskId: task.id })}
                onStatusChange={(status) => handleStatusChange(task.id, status)}
              />
            ))
          )}
        </View>

        {completedToday.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleRow}>
                <View style={[styles.sectionIcon, { backgroundColor: colors.success + '15' }]}>
                  <Ionicons name="checkmark-done" size={18} color={colors.success} />
                </View>
                <View>
                  <Text style={styles.sectionTitle}>Completed Today</Text>
                  <Text style={styles.sectionSubtitle}>Great progress!</Text>
                </View>
              </View>
              <View style={[styles.countBadge, { backgroundColor: colors.success + '15' }]}>
                <Text style={[styles.countText, { color: colors.success }]}>{completedToday.length}</Text>
              </View>
            </View>
            {completedToday.slice(0, 3).map(task => (
              <TaskCard
                key={task.id}
                task={task}
                compact
                onPress={() => navigation.navigate('TaskDetail', { taskId: task.id })}
              />
            ))}
          </View>
        )}

        {overdueTasks.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleRow}>
                <View style={[styles.sectionIcon, { backgroundColor: colors.error + '15' }]}>
                  <Ionicons name="warning" size={18} color={colors.error} />
                </View>
                <View>
                  <Text style={styles.sectionTitle}>Overdue Tasks</Text>
                  <Text style={styles.sectionSubtitle}>Need your attention</Text>
                </View>
              </View>
              <View style={[styles.countBadge, { backgroundColor: colors.error + '15' }]}>
                <Text style={[styles.countText, { color: colors.error }]}>{overdueTasks.length}</Text>
              </View>
            </View>
            {overdueTasks.slice(0, 2).map(task => (
              <TaskCard
                key={task.id}
                task={task}
                onPress={() => navigation.navigate('TaskDetail', { taskId: task.id })}
                onStatusChange={(status) => handleStatusChange(task.id, status)}
              />
            ))}
          </View>
        )}

        <View style={styles.bottomPadding} />
      </ScrollView>

      <TouchableOpacity
        style={styles.fab}
        onPress={() => setShowQuickAdd(true)}
        activeOpacity={0.8}
      >
        <Ionicons name="add" size={28} color={colors.textInverse} />
      </TouchableOpacity>

      <QuickAddTask
        visible={showQuickAdd}
        onClose={() => setShowQuickAdd(false)}
      />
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 28,
  },
  headerLeft: {
    flex: 1,
  },
  greeting: {
    fontSize: 14,
    color: colors.textSecondary,
    fontWeight: '500',
    marginBottom: 4,
  },
  userName: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.textPrimary,
    letterSpacing: 0.3,
  },
  profileButton: {
    padding: 4,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    ...shadows.md,
  },
  avatarText: {
    fontSize: 22,
    fontWeight: '600',
    color: colors.textInverse,
  },
  statsCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    marginBottom: 28,
    ...shadows.sm,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statIconBg: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  statValue: {
    fontSize: 26,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  statLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
    fontWeight: '500',
  },
  statDivider: {
    width: 1,
    height: 50,
    backgroundColor: colors.border,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  sectionIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: colors.primary + '15',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 2,
  },
  sectionSubtitle: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  countBadge: {
    backgroundColor: colors.primary + '15',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  countText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
  },
  viewAllText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
  },
  emptyState: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: 32,
    alignItems: 'center',
    ...shadows.sm,
  },
  emptyIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.successLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.success,
    marginBottom: 8,
  },
  emptyMessage: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  bottomPadding: {
    height: 120,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 100,
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    ...shadows.lg,
  },
});

export default DashboardScreen;
