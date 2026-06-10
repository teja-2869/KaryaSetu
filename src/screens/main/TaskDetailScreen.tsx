// KaryaSetu Task Detail Screen
import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Modal, TextInput } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { useTasks } from '../../context';
import { colors } from '../../theme';
import { borderRadius, shadows } from '../../theme/spacing';
import { Task, TaskStatus, TaskPriority, TaskCategory, CATEGORY_CONFIG, PRIORITY_CONFIG, STATUS_CONFIG } from '../../types';
import { formatDate, formatTime, getRelativeDate, isPast, isToday } from '../../lib/helpers';

export const TaskDetailScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute<RouteProp<{ params: { taskId: string } }, 'params'>>();
  const { tasks, updateTask, updateTaskStatus, deleteTask } = useTasks();

  const task = useMemo(() => {
    return tasks.find(t => t.id === route.params.taskId);
  }, [tasks, route.params.taskId]);

  const [showEditModal, setShowEditModal] = useState(false);
  const [editTitle, setEditTitle] = useState(task?.title || '');
  const [editDescription, setEditDescription] = useState(task?.description || '');

  if (!task) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
          </TouchableOpacity>
        </View>
        <View style={styles.notFound}>
          <Text style={styles.notFoundText}>Task not found</Text>
        </View>
      </View>
    );
  }

  const categoryConfig = CATEGORY_CONFIG[task.category];
  const priorityConfig = PRIORITY_CONFIG[task.priority];
  const statusConfig = STATUS_CONFIG[task.status];

  const handleDelete = () => {
    Alert.alert(
      'Delete Task',
      'Are you sure you want to delete this task?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await deleteTask(task.id);
            navigation.goBack();
          },
        },
      ]
    );
  };

  const handleStatusChange = async (status: TaskStatus) => {
    await updateTaskStatus(task.id, status);
  };

  const handleSaveEdit = async () => {
    if (editTitle.trim()) {
      await updateTask({
        ...task,
        title: editTitle.trim(),
        description: editDescription.trim(),
      });
      setShowEditModal(false);
    }
  };

  const isOverdue = isPast(task.dueDate) && !isToday(task.dueDate) && task.status !== 'completed';

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <View style={styles.headerActions}>
          <TouchableOpacity onPress={() => setShowEditModal(true)} style={styles.actionButton}>
            <Ionicons name="pencil" size={20} color={colors.primary} />
          </TouchableOpacity>
          <TouchableOpacity onPress={handleDelete} style={styles.actionButton}>
            <Ionicons name="trash" size={20} color={colors.error} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Status Badge */}
        <View style={styles.statusRow}>
          <View style={[styles.statusBadge, { backgroundColor: statusConfig.color + '15' }]}>
            <Text style={[styles.statusText, { color: statusConfig.color }]}>
              {statusConfig.label}
            </Text>
          </View>
          {isOverdue && (
            <View style={styles.overdueBadge}>
              <Ionicons name="warning" size={14} color={colors.error} />
              <Text style={styles.overdueText}>Overdue</Text>
            </View>
          )}
        </View>

        {/* Title */}
        <Text style={styles.title}>{task.title}</Text>

        {/* Description */}
        {task.description ? (
          <Text style={styles.description}>{task.description}</Text>
        ) : null}

        {/* Meta Info */}
        <View style={styles.metaSection}>
          {/* Category */}
          <View style={styles.metaItem}>
            <View style={styles.metaLabel}>
              <Ionicons name="folder-outline" size={18} color={colors.textSecondary} />
              <Text style={styles.metaLabelText}>Category</Text>
            </View>
            <View style={[styles.categoryBadge, { backgroundColor: categoryConfig.color + '15' }]}>
              <Ionicons name={categoryConfig.icon as any} size={16} color={categoryConfig.color} />
              <Text style={[styles.categoryText, { color: categoryConfig.color }]}>
                {categoryConfig.label}
              </Text>
            </View>
          </View>

          {/* Priority */}
          <View style={styles.metaItem}>
            <View style={styles.metaLabel}>
              <Ionicons name="flag-outline" size={18} color={colors.textSecondary} />
              <Text style={styles.metaLabelText}>Priority</Text>
            </View>
            <View style={[styles.priorityBadge, { backgroundColor: priorityConfig.color + '15' }]}>
              <View style={[styles.priorityDot, { backgroundColor: priorityConfig.color }]} />
              <Text style={[styles.priorityText, { color: priorityConfig.color }]}>
                {priorityConfig.label}
              </Text>
            </View>
          </View>

          {/* Due Date */}
          <View style={styles.metaItem}>
            <View style={styles.metaLabel}>
              <Ionicons name="calendar-outline" size={18} color={colors.textSecondary} />
              <Text style={styles.metaLabelText}>Due Date</Text>
            </View>
            <Text style={[
              styles.metaValue,
              isOverdue && styles.overdueMetaValue,
            ]}>
              {getRelativeDate(task.dueDate)}
            </Text>
          </View>

          {/* Created */}
          <View style={styles.metaItem}>
            <View style={styles.metaLabel}>
              <Ionicons name="time-outline" size={18} color={colors.textSecondary} />
              <Text style={styles.metaLabelText}>Created</Text>
            </View>
            <Text style={styles.metaValue}>
              {formatDate(task.createdAt)} at {formatTime(task.createdAt)}
            </Text>
          </View>

          {/* Carry Count */}
          {task.carryCount > 0 && (
            <View style={styles.metaItem}>
              <View style={styles.metaLabel}>
                <Ionicons name="repeat" size={18} color={colors.textSecondary} />
                <Text style={styles.metaLabelText}>Carried Forward</Text>
              </View>
              <Text style={styles.metaValue}>
                {task.carryCount} time{task.carryCount > 1 ? 's' : ''}
              </Text>
            </View>
          )}

          {/* Completed At */}
          {task.completedAt && (
            <View style={styles.metaItem}>
              <View style={styles.metaLabel}>
                <Ionicons name="checkmark-circle-outline" size={18} color={colors.success} />
                <Text style={styles.metaLabelText}>Completed</Text>
              </View>
              <Text style={[styles.metaValue, { color: colors.success }]}>
                {formatDate(task.completedAt)} at {formatTime(task.completedAt)}
              </Text>
            </View>
          )}
        </View>

        {/* Status Actions */}
        {task.status !== 'completed' && (
          <View style={styles.statusActions}>
            <Text style={styles.statusActionsTitle}>Update Status</Text>
            <View style={styles.statusButtons}>
              {task.status === 'pending' && (
                <TouchableOpacity
                  style={[styles.statusButton, { backgroundColor: colors.infoLight }]}
                  onPress={() => handleStatusChange('in_progress')}
                >
                  <Ionicons name="play-circle" size={20} color={colors.info} />
                  <Text style={[styles.statusButtonText, { color: colors.info }]}>Start Task</Text>
                </TouchableOpacity>
              )}
              {task.status === 'in_progress' && (
                <TouchableOpacity
                  style={[styles.statusButton, { backgroundColor: colors.successLight }]}
                  onPress={() => handleStatusChange('completed')}
                >
                  <Ionicons name="checkmark-circle" size={20} color={colors.success} />
                  <Text style={[styles.statusButtonText, { color: colors.success }]}>Complete</Text>
                </TouchableOpacity>
              )}
              {task.status === 'carried_forward' && (
                <TouchableOpacity
                  style={[styles.statusButton, { backgroundColor: colors.primary + '15' }]}
                  onPress={() => handleStatusChange('in_progress')}
                >
                  <Ionicons name="refresh-circle" size={20} color={colors.primary} />
                  <Text style={[styles.statusButtonText, { color: colors.primary }]}>Resume</Text>
                </TouchableOpacity>
              )}
              {(task.status === 'pending' || task.status === 'in_progress') && (
                <TouchableOpacity
                  style={[styles.statusButton, { backgroundColor: STATUS_CONFIG.carried_forward.color + '20' }]}
                  onPress={() => handleStatusChange('carried_forward')}
                >
                  <Ionicons name="repeat" size={20} color={STATUS_CONFIG.carried_forward.color} />
                  <Text style={[styles.statusButtonText, { color: STATUS_CONFIG.carried_forward.color }]}>Carry Forward</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        )}

        <View style={styles.bottomPadding} />
      </ScrollView>

      {/* Edit Modal */}
      <Modal
        visible={showEditModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowEditModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Edit Task</Text>
              <TouchableOpacity onPress={() => setShowEditModal(false)}>
                <Ionicons name="close" size={24} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>
            <TextInput
              style={styles.modalInput}
              value={editTitle}
              onChangeText={setEditTitle}
              placeholder="Task title"
              placeholderTextColor={colors.textTertiary}
            />
            <TextInput
              style={[styles.modalInput, styles.modalTextArea]}
              value={editDescription}
              onChangeText={setEditDescription}
              placeholder="Description (optional)"
              placeholderTextColor={colors.textTertiary}
              multiline
              numberOfLines={4}
            />
            <TouchableOpacity style={styles.modalSaveButton} onPress={handleSaveEdit}>
              <Text style={styles.modalSaveText}>Save Changes</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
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
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    ...shadows.sm,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    ...shadows.sm,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  statusBadge: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: borderRadius.full,
  },
  statusText: {
    fontSize: 13,
    fontWeight: '600',
  },
  overdueBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.errorLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: borderRadius.full,
    gap: 4,
  },
  overdueText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.error,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 12,
    lineHeight: 32,
  },
  description: {
    fontSize: 16,
    color: colors.textSecondary,
    lineHeight: 24,
    marginBottom: 24,
  },
  metaSection: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: 16,
    marginBottom: 24,
    ...shadows.sm,
  },
  metaItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  metaLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  metaLabelText: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  metaValue: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.textPrimary,
  },
  overdueMetaValue: {
    color: colors.error,
  },
  categoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: borderRadius.full,
    gap: 4,
  },
  categoryText: {
    fontSize: 13,
    fontWeight: '600',
  },
  priorityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: borderRadius.full,
    gap: 4,
  },
  priorityDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  priorityText: {
    fontSize: 13,
    fontWeight: '600',
  },
  statusActions: {
    marginBottom: 24,
  },
  statusActionsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 12,
  },
  statusButtons: {
    gap: 10,
  },
  statusButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 14,
    borderRadius: borderRadius.lg,
    gap: 8,
  },
  statusButtonText: {
    fontSize: 15,
    fontWeight: '600',
  },
  bottomPadding: {
    height: 40,
  },
  notFound: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  notFoundText: {
    fontSize: 16,
    color: colors.textSecondary,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: borderRadius.xxl,
    borderTopRightRadius: borderRadius.xxl,
    padding: 24,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  modalInput: {
    backgroundColor: colors.surfaceSecondary,
    borderRadius: borderRadius.md,
    padding: 14,
    fontSize: 16,
    color: colors.textPrimary,
    marginBottom: 12,
  },
  modalTextArea: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  modalSaveButton: {
    backgroundColor: colors.primary,
    paddingVertical: 16,
    borderRadius: borderRadius.lg,
    alignItems: 'center',
    marginTop: 8,
  },
  modalSaveText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textInverse,
  },
});

export default TaskDetailScreen;
