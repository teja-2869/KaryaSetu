// KaryaSetu Tasks Screen
import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTasks } from '../../context';
import { colors } from '../../theme';
import { borderRadius, shadows } from '../../theme/spacing';
import { TaskCard, EmptyState, QuickAddTask } from '../../components/ui';
import { Task, TaskStatus, TaskCategory, CATEGORY_CONFIG, STATUS_CONFIG } from '../../types';

type FilterType = 'all' | 'today' | TaskStatus | TaskCategory;
type NavigationProp = NativeStackNavigationProp<{ TaskDetail: { taskId: string } }>;

export const TasksScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RouteProp<{ params?: { filter?: string } }, 'params'>>();
  const { tasks, updateTaskStatus, isLoading } = useTasks();
  
  const [activeFilter, setActiveFilter] = useState<FilterType>(
    (route.params?.filter as FilterType) || 'all'
  );
  const [showFilters, setShowFilters] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [showQuickAdd, setShowQuickAdd] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  };

  const filteredTasks = useMemo(() => {
    let result = [...tasks];

    // Filter by status
    if (['pending', 'in_progress', 'completed', 'carried_forward'].includes(activeFilter)) {
      result = result.filter(t => t.status === activeFilter);
    }
    // Filter by category
    else if (['study', 'career', 'personal', 'health', 'finance', 'family'].includes(activeFilter)) {
      result = result.filter(t => t.category === activeFilter);
    }
    // Filter today
    else if (activeFilter === 'today') {
      const today = new Date().toDateString();
      result = result.filter(t => new Date(t.dueDate).toDateString() === today);
    }

    // Sort by priority (high first) then by due date
    result.sort((a, b) => {
      const priorityOrder = { high: 0, medium: 1, low: 2 };
      const priorityDiff = priorityOrder[a.priority] - priorityOrder[b.priority];
      if (priorityDiff !== 0) return priorityDiff;
      return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
    });

    return result;
  }, [tasks, activeFilter]);

  const handleStatusChange = async (taskId: string, status: TaskStatus) => {
    await updateTaskStatus(taskId, status);
  };

  const filterOptions: { key: FilterType; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
    { key: 'all', label: 'All Tasks', icon: 'list-outline' },
    { key: 'today', label: 'Today', icon: 'today-outline' },
    { key: 'pending', label: 'Pending', icon: 'time-outline' },
    { key: 'in_progress', label: 'In Progress', icon: 'play-circle-outline' },
    { key: 'completed', label: 'Completed', icon: 'checkmark-circle-outline' },
    { key: 'carried_forward', label: 'Carried Forward', icon: 'repeat-outline' },
  ];

  const categoryFilters: { key: TaskCategory; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
    { key: 'study', label: 'Study', icon: 'book-outline' },
    { key: 'career', label: 'Career', icon: 'briefcase-outline' },
    { key: 'personal', label: 'Personal', icon: 'person-outline' },
    { key: 'health', label: 'Health', icon: 'heart-outline' },
    { key: 'finance', label: 'Finance', icon: 'wallet-outline' },
    { key: 'family', label: 'Family', icon: 'people-outline' },
  ];

  const renderTask = ({ item }: { item: Task }) => (
    <TaskCard
      task={item}
      onPress={() => navigation.navigate('TaskDetail', { taskId: item.id })}
      onStatusChange={(status) => handleStatusChange(item.id, status)}
    />
  );

  const renderEmpty = () => (
    <EmptyState
      icon="clipboard-outline"
      title="No Tasks Found"
      message={activeFilter === 'all' 
        ? "You haven't created any tasks yet. Tap the + button to add your first task."
        : `No ${activeFilter.replace('_', ' ')} tasks.`
      }
      action={
        <TouchableOpacity style={styles.emptyButton} onPress={() => setShowQuickAdd(true)}>
          <Text style={styles.emptyButtonText}>Add Task</Text>
        </TouchableOpacity>
      }
    />
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Tasks</Text>
        <TouchableOpacity 
          style={styles.filterButton}
          onPress={() => setShowFilters(true)}
        >
          <Ionicons name="filter" size={20} color={colors.primary} />
          <Text style={styles.filterButtonText}>Filter</Text>
        </TouchableOpacity>
      </View>

      {/* Quick Filters */}
      <View style={styles.quickFilters}>
        <FlatList
          horizontal
          data={filterOptions}
          keyExtractor={item => item.key}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.quickFiltersContent}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[
                styles.quickFilter,
                activeFilter === item.key && styles.quickFilterActive,
              ]}
              onPress={() => setActiveFilter(item.key)}
            >
              <Ionicons
                name={item.icon}
                size={16}
                color={activeFilter === item.key ? colors.textInverse : colors.textSecondary}
              />
              <Text style={[
                styles.quickFilterText,
                activeFilter === item.key && styles.quickFilterTextActive,
              ]}>
                {item.label}
              </Text>
            </TouchableOpacity>
          )}
        />
      </View>

      {/* Task List */}
      <FlatList
        data={filteredTasks}
        keyExtractor={item => item.id}
        renderItem={renderTask}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
        }
        ListEmptyComponent={renderEmpty}
      />

      {/* Filter Modal */}
      <Modal
        visible={showFilters}
        animationType="slide"
        transparent
        onRequestClose={() => setShowFilters(false)}
      >
        <View style={styles.filterModalOverlay}>
          <View style={styles.filterModal}>
            <View style={styles.filterModalHeader}>
              <Text style={styles.filterModalTitle}>Filter Tasks</Text>
              <TouchableOpacity onPress={() => setShowFilters(false)}>
                <Ionicons name="close" size={24} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <View style={styles.filterSection}>
              <Text style={styles.filterSectionTitle}>By Status</Text>
              <View style={styles.filterGrid}>
                {filterOptions.map(option => (
                  <TouchableOpacity
                    key={option.key}
                    style={[
                      styles.filterOption,
                      activeFilter === option.key && styles.filterOptionActive,
                    ]}
                    onPress={() => {
                      setActiveFilter(option.key);
                      setShowFilters(false);
                    }}
                  >
                    <Ionicons
                      name={option.icon}
                      size={18}
                      color={activeFilter === option.key ? colors.primary : colors.textSecondary}
                    />
                    <Text style={[
                      styles.filterOptionText,
                      activeFilter === option.key && styles.filterOptionTextActive,
                    ]}>
                      {option.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.filterSection}>
              <Text style={styles.filterSectionTitle}>By Category</Text>
              <View style={styles.filterGrid}>
                {categoryFilters.map(option => {
                  const config = CATEGORY_CONFIG[option.key];
                  return (
                    <TouchableOpacity
                      key={option.key}
                      style={[
                        styles.filterOption,
                        activeFilter === option.key && { borderColor: config.color, backgroundColor: config.color + '10' },
                      ]}
                      onPress={() => {
                        setActiveFilter(option.key);
                        setShowFilters(false);
                      }}
                    >
                      <Ionicons
                        name={option.icon}
                        size={18}
                        color={activeFilter === option.key ? config.color : colors.textSecondary}
                      />
                      <Text style={[
                        styles.filterOptionText,
                        activeFilter === option.key && { color: config.color },
                      ]}>
                        {option.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          </View>
        </View>
      </Modal>

      {/* FAB */}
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
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary + '15',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: borderRadius.full,
    gap: 6,
  },
  filterButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
  },
  quickFilters: {
    marginBottom: 16,
  },
  quickFiltersContent: {
    paddingHorizontal: 20,
    gap: 8,
  },
  quickFilter: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: borderRadius.full,
    backgroundColor: colors.surface,
    marginRight: 8,
    gap: 6,
    ...shadows.sm,
  },
  quickFilterActive: {
    backgroundColor: colors.primary,
  },
  quickFilterText: {
    fontSize: 13,
    fontWeight: '500',
    color: colors.textSecondary,
  },
  quickFilterTextActive: {
    color: colors.textInverse,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 120,
  },
  emptyButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: borderRadius.lg,
    marginTop: 16,
  },
  emptyButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textInverse,
  },
  filterModalOverlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'flex-end',
  },
  filterModal: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: borderRadius.xxl,
    borderTopRightRadius: borderRadius.xxl,
    padding: 20,
    maxHeight: '80%',
  },
  filterModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  filterModalTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  filterSection: {
    marginBottom: 20,
  },
  filterSectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textSecondary,
    marginBottom: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  filterGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  filterOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: borderRadius.lg,
    backgroundColor: colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 8,
  },
  filterOptionActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primary + '10',
  },
  filterOptionText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.textSecondary,
  },
  filterOptionTextActive: {
    color: colors.primary,
    fontWeight: '600',
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 100,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    ...shadows.lg,
  },
});

export default TasksScreen;
