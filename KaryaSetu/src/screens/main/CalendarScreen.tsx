// KaryaSetu Calendar Screen
import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTasks } from '../../context';
import { colors } from '../../theme';
import { borderRadius, shadows } from '../../theme/spacing';
import { TaskCard, EmptyState } from '../../components/ui';
import { Task, STATUS_CONFIG } from '../../types';
import { getDaysInMonth, getFirstDayOfMonth, getTasksForDate, formatDate, isToday, isPast } from '../../lib/helpers';

type NavigationProp = NativeStackNavigationProp<{ TaskDetail: { taskId: string } }>;

export const CalendarScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const { tasks, updateTaskStatus } = useTasks();
  
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const daysInMonth = getDaysInMonth(year, month);
  const firstDayOfMonth = getFirstDayOfMonth(year, month);

  const monthName = currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  const goToPreviousMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const goToNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const goToToday = () => {
    setCurrentDate(new Date());
    setSelectedDate(new Date());
  };

  const selectedDateTasks = useMemo(() => {
    return getTasksForDate(tasks, selectedDate);
  }, [tasks, selectedDate]);

  const completedTasks = selectedDateTasks.filter(t => t.status === 'completed');
  const pendingTasks = selectedDateTasks.filter(t => t.status === 'pending');
  const inProgressTasks = selectedDateTasks.filter(t => t.status === 'in_progress');
  const carriedForwardTasks = selectedDateTasks.filter(t => t.status === 'carried_forward');

  const renderCalendarDay = (day: number | null, index: number) => {
    if (day === null) {
      return <View key={index} style={styles.emptyDay} />;
    }

    const date = new Date(year, month, day);
    const dateTasks = getTasksForDate(tasks, date);
    const isSelected = date.toDateString() === selectedDate.toDateString();
    const isTodayDate = isToday(date);
    const isPastDate = isPast(date) && !isTodayDate;

    const completedCount = dateTasks.filter(t => t.status === 'completed').length;
    const totalCount = dateTasks.length;
    const hasIncomplete = dateTasks.some(t => t.status !== 'completed');

    return (
      <TouchableOpacity
        key={index}
        style={[
          styles.dayCell,
          isSelected && styles.dayCellSelected,
          isTodayDate && !isSelected && styles.dayCellToday,
        ]}
        onPress={() => setSelectedDate(date)}
      >
        <Text style={[
          styles.dayText,
          isSelected && styles.dayTextSelected,
          isTodayDate && !isSelected && styles.dayTextToday,
          isPastDate && !isSelected && styles.dayTextPast,
        ]}>
          {day}
        </Text>
        {totalCount > 0 && (
          <View style={styles.dayIndicators}>
            {completedCount === totalCount ? (
              <View style={[styles.dayDot, { backgroundColor: colors.success }]} />
            ) : hasIncomplete ? (
              <View style={[styles.dayDot, { backgroundColor: colors.warning }]} />
            ) : (
              <View style={[styles.dayDot, { backgroundColor: colors.primary }]} />
            )}
          </View>
        )}
      </TouchableOpacity>
    );
  };

  const calendarDays = useMemo(() => {
    const days = [];
    // Empty cells for days before the first day of month
    for (let i = 0; i < firstDayOfMonth; i++) {
      days.push(null);
    }
    // Days of the month
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(i);
    }
    return days;
  }, [firstDayOfMonth, daysInMonth]);

  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Calendar</Text>
        <TouchableOpacity style={styles.todayButton} onPress={goToToday}>
          <Text style={styles.todayButtonText}>Today</Text>
        </TouchableOpacity>
      </View>

      {/* Month Navigation */}
      <View style={styles.monthNavigation}>
        <TouchableOpacity style={styles.navButton} onPress={goToPreviousMonth}>
          <Ionicons name="chevron-back" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.monthName}>{monthName}</Text>
        <TouchableOpacity style={styles.navButton} onPress={goToNextMonth}>
          <Ionicons name="chevron-forward" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
      </View>

      {/* Calendar Grid */}
      <View style={styles.calendarContainer}>
        {/* Week day headers */}
        <View style={styles.weekDaysRow}>
          {weekDays.map(day => (
            <Text key={day} style={styles.weekDayText}>{day}</Text>
          ))}
        </View>

        {/* Calendar days */}
        <View style={styles.calendarGrid}>
          {calendarDays.map((day, index) => renderCalendarDay(day, index))}
        </View>
      </View>

      {/* Selected Date Tasks */}
      <View style={styles.selectedDateSection}>
        <View style={styles.selectedDateHeader}>
          <Text style={styles.selectedDateTitle}>
            {isToday(selectedDate) ? 'Today' : formatDate(selectedDate)}
          </Text>
          <Text style={styles.taskCount}>
            {selectedDateTasks.length} task{selectedDateTasks.length !== 1 ? 's' : ''}
          </Text>
        </View>

        {/* Task Status Summary */}
        {selectedDateTasks.length > 0 && (
          <View style={styles.statusSummary}>
            {completedTasks.length > 0 && (
              <View style={[styles.statusBadge, { backgroundColor: colors.successLight }]}>
                <Ionicons name="checkmark-circle" size={14} color={colors.success} />
                <Text style={[styles.statusBadgeText, { color: colors.success }]}>
                  {completedTasks.length} Done
                </Text>
              </View>
            )}
            {inProgressTasks.length > 0 && (
              <View style={[styles.statusBadge, { backgroundColor: colors.infoLight }]}>
                <Ionicons name="play-circle" size={14} color={colors.info} />
                <Text style={[styles.statusBadgeText, { color: colors.info }]}>
                  {inProgressTasks.length} Active
                </Text>
              </View>
            )}
            {pendingTasks.length > 0 && (
              <View style={[styles.statusBadge, { backgroundColor: colors.warningLight }]}>
                <Ionicons name="time" size={14} color={colors.warning} />
                <Text style={[styles.statusBadgeText, { color: colors.warning }]}>
                  {pendingTasks.length} Pending
                </Text>
              </View>
            )}
            {carriedForwardTasks.length > 0 && (
              <View style={[styles.statusBadge, { backgroundColor: STATUS_CONFIG.carried_forward.color + '20' }]}>
                <Ionicons name="repeat" size={14} color={STATUS_CONFIG.carried_forward.color} />
                <Text style={[styles.statusBadgeText, { color: STATUS_CONFIG.carried_forward.color }]}>
                  {carriedForwardTasks.length} Carried
                </Text>
              </View>
            )}
          </View>
        )}

        <ScrollView style={styles.taskList} showsVerticalScrollIndicator={false}>
          {selectedDateTasks.length === 0 ? (
            <View style={styles.emptyDaySection}>
              <Ionicons name="calendar-outline" size={40} color={colors.textTertiary} />
              <Text style={styles.emptyDayTitle}>No tasks</Text>
              <Text style={styles.emptyDayText}>No tasks scheduled for this day</Text>
            </View>
          ) : (
            selectedDateTasks.map(task => (
              <TaskCard
                key={task.id}
                task={task}
                compact
                onPress={() => navigation.navigate('TaskDetail', { taskId: task.id })}
              />
            ))
          )}
        </ScrollView>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.warmWhite,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  todayButton: {
    backgroundColor: colors.primary + '15',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: borderRadius.full,
  },
  todayButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
  },
  monthNavigation: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  navButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    ...shadows.sm,
  },
  monthName: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  calendarContainer: {
    backgroundColor: colors.surface,
    marginHorizontal: 20,
    borderRadius: borderRadius.lg,
    padding: 16,
    ...shadows.sm,
  },
  weekDaysRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 12,
  },
  weekDayText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textTertiary,
    width: 36,
    textAlign: 'center',
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  emptyDay: {
    width: '14.28%',
    aspectRatio: 1,
  },
  dayCell: {
    width: '14.28%',
    aspectRatio: 1,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 18,
  },
  dayCellSelected: {
    backgroundColor: colors.primary,
  },
  dayCellToday: {
    borderWidth: 2,
    borderColor: colors.primary,
  },
  dayText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.textPrimary,
  },
  dayTextSelected: {
    color: colors.textInverse,
    fontWeight: '600',
  },
  dayTextToday: {
    color: colors.primary,
    fontWeight: '600',
  },
  dayTextPast: {
    color: colors.textTertiary,
  },
  dayIndicators: {
    marginTop: 2,
  },
  dayDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  selectedDateSection: {
    flex: 1,
    marginTop: 20,
    paddingHorizontal: 20,
  },
  selectedDateHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  selectedDateTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  taskCount: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  statusSummary: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: borderRadius.full,
    gap: 4,
  },
  statusBadgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  taskList: {
    flex: 1,
  },
  emptyDaySection: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  emptyDayTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textSecondary,
    marginTop: 8,
  },
  emptyDayText: {
    fontSize: 14,
    color: colors.textTertiary,
    marginTop: 4,
  },
});

export default CalendarScreen;
