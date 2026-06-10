// KaryaSetu TaskCard Component - Premium UI
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Task, CATEGORY_CONFIG, PRIORITY_CONFIG, STATUS_CONFIG } from '../../types';
import { colors } from '../../theme';
import { borderRadius, shadows } from '../../theme/spacing';
import { getRelativeDate, isPast, isToday } from '../../lib/helpers';

interface TaskCardProps {
  task: Task;
  onPress?: () => void;
  onStatusChange?: (status: Task['status']) => void;
  compact?: boolean;
}

export const TaskCard: React.FC<TaskCardProps> = ({
  task,
  onPress,
  onStatusChange,
  compact = false,
}) => {
  const categoryConfig = CATEGORY_CONFIG[task.category];
  const priorityConfig = PRIORITY_CONFIG[task.priority];
  const statusConfig = STATUS_CONFIG[task.status];

  const isOverdue = isPast(task.dueDate) && !isToday(task.dueDate) && task.status !== 'completed';

  if (compact) {
    return (
      <Pressable 
        onPress={onPress} 
        style={({ pressed }) => [
          styles.compactContainer, 
          pressed && styles.pressed,
          isOverdue && styles.compactOverdue,
        ]}
      >
        <View style={[styles.statusDot, { backgroundColor: statusConfig.color }]} />
        <View style={styles.compactContent}>
          <Text 
            style={[
              styles.compactTitle, 
              task.status === 'completed' && styles.compactTitleCompleted
            ]} 
            numberOfLines={1}
          >
            {task.title}
          </Text>
          <View style={styles.compactMeta}>
            <View style={[styles.compactCategoryBadge, { backgroundColor: categoryConfig.color + '15' }]}>
              <Text style={[styles.compactCategoryText, { color: categoryConfig.color }]}>
                {categoryConfig.label}
              </Text>
            </View>
            {task.carryCount > 0 && (
              <View style={styles.carryBadge}>
                <Ionicons name="repeat" size={10} color={colors.primary} />
                <Text style={styles.carryText}>{task.carryCount}</Text>
              </View>
            )}
          </View>
        </View>
        <View style={[styles.priorityDot, { backgroundColor: priorityConfig.color }]} />
      </Pressable>
    );
  }

  return (
    <Pressable 
      onPress={onPress} 
      style={({ pressed }) => [
        styles.container, 
        pressed && styles.pressed,
        isOverdue && styles.containerOverdue,
      ]}
    >
      <View style={styles.header}>
        <View style={[styles.categoryBadge, { backgroundColor: categoryConfig.color + '12' }]}>
          <Ionicons name={categoryConfig.icon as any} size={13} color={categoryConfig.color} />
          <Text style={[styles.categoryText, { color: categoryConfig.color }]}>
            {categoryConfig.label}
          </Text>
        </View>
        <View style={styles.headerRight}>
          <View style={[styles.statusBadge, { backgroundColor: statusConfig.color + '12' }]}>
            <Text style={[styles.statusText, { color: statusConfig.color }]}>
              {statusConfig.label}
            </Text>
          </View>
        </View>
      </View>

      <Text 
        style={[
          styles.title, 
          task.status === 'completed' && styles.titleCompleted
        ]} 
        numberOfLines={2}
      >
        {task.title}
      </Text>
      
      {task.description ? (
        <Text style={styles.description} numberOfLines={2}>{task.description}</Text>
      ) : null}

      <View style={styles.footer}>
        <View style={styles.dateContainer}>
          <Ionicons 
            name="calendar-outline" 
            size={14} 
            color={isOverdue ? colors.error : colors.textTertiary} 
          />
          <Text style={[styles.dateText, isOverdue && styles.overdueText]}>
            {getRelativeDate(task.dueDate)}
          </Text>
          {isOverdue && (
            <View style={styles.overdueBadge}>
              <Text style={styles.overdueLabel}>Overdue</Text>
            </View>
          )}
        </View>

        <View style={styles.footerRight}>
          {task.carryCount > 0 && (
            <View style={styles.carryBadge}>
              <Ionicons name="repeat" size={11} color={colors.primary} />
              <Text style={styles.carryText}>{task.carryCount}</Text>
            </View>
          )}
          <View style={[styles.priorityIndicator, { backgroundColor: priorityConfig.color }]} />
        </View>
      </View>

      {onStatusChange && task.status !== 'completed' && (
        <View style={styles.actions}>
          {task.status === 'pending' && (
            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: colors.info + '12' }]}
              onPress={() => onStatusChange('in_progress')}
            >
              <Ionicons name="play-circle" size={16} color={colors.info} />
              <Text style={[styles.actionButtonText, { color: colors.info }]}>Start</Text>
            </TouchableOpacity>
          )}
          {task.status === 'in_progress' && (
            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: colors.success + '12' }]}
              onPress={() => onStatusChange('completed')}
            >
              <Ionicons name="checkmark-circle" size={16} color={colors.success} />
              <Text style={[styles.actionButtonText, { color: colors.success }]}>Complete</Text>
            </TouchableOpacity>
          )}
          {task.status === 'carried_forward' && (
            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: colors.primary + '12' }]}
              onPress={() => onStatusChange('in_progress')}
            >
              <Ionicons name="refresh-circle" size={16} color={colors.primary} />
              <Text style={[styles.actionButtonText, { color: colors.primary }]}>Resume</Text>
            </TouchableOpacity>
          )}
        </View>
      )}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: 16,
    marginBottom: 12,
    ...shadows.sm,
  },
  containerOverdue: {
    borderLeftWidth: 3,
    borderLeftColor: colors.error,
  },
  pressed: {
    opacity: 0.9,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  categoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: borderRadius.full,
    gap: 5,
  },
  categoryText: {
    fontSize: 12,
    fontWeight: '600',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: borderRadius.full,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '600',
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 6,
    lineHeight: 22,
  },
  titleCompleted: {
    textDecorationLine: 'line-through',
    color: colors.textSecondary,
  },
  description: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 12,
    lineHeight: 20,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  dateText: {
    fontSize: 13,
    color: colors.textTertiary,
  },
  overdueText: {
    color: colors.error,
    fontWeight: '500',
  },
  overdueBadge: {
    backgroundColor: colors.errorLight,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginLeft: 6,
  },
  overdueLabel: {
    fontSize: 10,
    color: colors.error,
    fontWeight: '600',
  },
  footerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  carryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary + '12',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: borderRadius.full,
    gap: 4,
  },
  carryText: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.primary,
  },
  priorityIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 14,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: borderRadius.full,
  },
  actionButtonText: {
    fontSize: 13,
    fontWeight: '600',
  },
  compactContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: 14,
    marginBottom: 10,
    ...shadows.sm,
  },
  compactOverdue: {
    borderLeftWidth: 3,
    borderLeftColor: colors.error,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 12,
  },
  compactContent: {
    flex: 1,
  },
  compactTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 6,
  },
  compactTitleCompleted: {
    textDecorationLine: 'line-through',
    color: colors.textSecondary,
  },
  compactMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  compactCategoryBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  compactCategoryText: {
    fontSize: 11,
    fontWeight: '500',
  },
  priorityDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
});

export default TaskCard;
