'use client';

import React, { useState, useEffect } from 'react';
import { CheckSquare, Clock, Calendar as CalendarIcon, AlertCircle, ListTodo, Layers, User, Plus, Download, Trash2, CheckCircle2, MapPin, MessageSquare, Paperclip } from 'lucide-react';
import { KPICard, TabWorkspace, DataTable, DetailDrawer, StatusBadge, ModalForm, Input, useToast } from '@farmerp/ui';
import { PageHeader, KpiGrid, PageToolbar, DataStateWrapper, ConfirmDialog, ModalShell } from '../../components/page';
import { api } from '../../services/api';
import styles from './tasks.module.css';

export default function TasksPage() {
  const toast = useToast();
  const [tasksList, setTasksList] = useState<any[]>([]);
  const [selectedTask, setSelectedTask] = useState<any>(null);
  const [isNewTaskModalOpen, setIsNewTaskModalOpen] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [drawerTab, setDrawerTab] = useState<'overview' | 'checklist' | 'comments' | 'history'>('overview');
  const [loading, setLoading] = useState(false);
  // Task Form State for Autopick & Clear
  const [editingTask, setEditingTask] = useState<any | null>(null);
  const [taskForm, setTaskForm] = useState({
    title: '',
    category: 'Crops',
    priority: 'High',
    assignedTo: 'Timothy Kiprop',
    fieldSector: 'North Field Sector A',
    dueDate: new Date().toISOString().substring(0, 10),
    status: 'In Progress',
    notes: 'Ensure protective equipment is worn.',
  });

  const handleOpenCreateTaskModal = () => {
    setEditingTask(null);
    setTaskForm({
      title: '',
      category: 'Crops',
      priority: 'High',
      assignedTo: 'Timothy Kiprop',
      fieldSector: 'North Field Sector A',
      dueDate: new Date().toISOString().substring(0, 10),
      status: 'In Progress',
      notes: 'Ensure protective equipment is worn.',
    });
    setIsNewTaskModalOpen(true);
  };

  const handleOpenEditTaskModal = (task: any) => {
    setEditingTask(task);
    setTaskForm({
      title: task.title,
      category: task.category,
      priority: task.priority,
      assignedTo: task.assignedTo,
      fieldSector: task.fieldSector,
      dueDate: task.dueDate,
      status: task.status,
      notes: task.notes || 'Ensure protective equipment is worn.',
    });
    setIsNewTaskModalOpen(true);
  };

  const handleSaveTaskSubmit = async () => {
    if (!taskForm.title.trim()) {
      toast.error('Task Title is required.');
      return;
    }

    if (editingTask) {
      try {
        if (editingTask.id && !editingTask.id.startsWith('TSK-')) {
          await api.patch(`tasks/${editingTask.id}`, {
            title: taskForm.title,
            category: taskForm.category,
            priority: taskForm.priority,
            dueDate: taskForm.dueDate,
            status: taskForm.status,
          });
        }

        const updatedTask = {
          ...editingTask,
          title: taskForm.title,
          category: taskForm.category,
          priority: taskForm.priority,
          assignedTo: taskForm.assignedTo,
          fieldSector: taskForm.fieldSector,
          dueDate: taskForm.dueDate,
          status: taskForm.status,
          notes: taskForm.notes,
        };

        setTasksList(prev => prev.map(t => (t.id === editingTask.id ? updatedTask : t)));
        if (selectedTask?.id === editingTask.id) setSelectedTask(updatedTask);
        setIsNewTaskModalOpen(false);
        toast.success(`Task "${updatedTask.title}" updated successfully!`);
      } catch (e: any) {
        toast.error('Failed to update task: ' + (e.message || 'Error'));
      }
    } else {
      try {
        const created: any = await api.post('tasks', {
          title: taskForm.title,
          category: taskForm.category,
          priority: taskForm.priority,
          dueDate: taskForm.dueDate,
          status: taskForm.status,
        });

        const newTask = {
          id: created?.id || `TSK-${Math.floor(1000 + Math.random() * 9000)}`,
          title: taskForm.title,
          category: taskForm.category,
          priority: taskForm.priority,
          assignedTo: taskForm.assignedTo,
          fieldSector: taskForm.fieldSector,
          dueDate: taskForm.dueDate,
          recurring: 'No',
          status: taskForm.status,
          notes: taskForm.notes,
        };

        setTasksList(prev => [newTask, ...prev]);
        setIsNewTaskModalOpen(false);
        toast.success(`Task "${newTask.title}" created successfully!`);
      } catch (e: any) {
        toast.error('Failed to create task: ' + (e.message || 'Error'));
      }
    }
  };

  useEffect(() => {
    async function loadTasks() {
      setLoading(true);
      try {
        const res: any = await api.get('tasks');
        const list = Array.isArray(res) ? res : Array.isArray(res?.data) ? res.data : null;
        if (list) {
          const mapped = list.map((t: any) => ({
            id: t.id,
            title: t.title || 'Operational Task',
            category: t.category || 'Crops',
            priority: t.priority || 'Medium',
            assignedTo: t.assignedTo?.name || t.assignedTo || 'Worker',
            fieldSector: t.fieldSector || 'Farm Field Sector',
            dueDate: t.dueDate ? new Date(t.dueDate).toISOString().substring(0, 10) : '2026-08-15',
            recurring: t.recurring ? 'Yes' : 'No',
            status: t.status || 'In Progress',
            notes: t.notes || 'Operational notes.',
          }));
          setTasksList(mapped);
        }
      } catch (e) {
        console.warn('Backend fetch tasks failed, using client defaults:', e);
      } finally {
        setLoading(false);
      }
    }
    loadTasks();
  }, []);

  const taskData = Array.from({ length: 25 }).map((_, i) => {
    const categories = ['Crops', 'Livestock', 'Equipment', 'Admin'];
    const priorities = ['High', 'Medium', 'Low'];
    const statuses = ['Backlog', 'Scheduled', 'In Progress', 'Under Review', 'Completed'];
    return {
      id: `TSK-${1000 + i}`,
      title: i % 2 === 0 ? `Apply DAP Fertilizer to Maize Block #${i + 1}` : `Routine Health Check for Dairy Cattle Herd`,
      category: categories[i % 4],
      priority: priorities[i % 3],
      assignedTo: `Timothy Kiprop (Worker #${i + 1})`,
      fieldSector: `North Field Sector ${String.fromCharCode(65 + (i % 5))}`,
      dueDate: `2026-08-${String((i % 28) + 1).padStart(2, '0')}`,
      recurring: i % 7 === 0 ? 'Yes' : 'No',
      status: statuses[i % 5],
      notes: 'Ensure all protective equipment and safety boots are worn before entering field boundary.',
    };
  });

  const activeTaskData = tasksList.length > 0 ? tasksList : taskData;
  const filteredTasks = activeTaskData.filter(t => {
    const matchesSearch = t.title.toLowerCase().includes(searchQuery.toLowerCase()) || t.id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesPrio = priorityFilter === 'All' || t.priority === priorityFilter;
    return matchesSearch && matchesPrio;
  });

  const columns = [
    { id: 'id', label: 'Task ID', accessor: (item: any) => item.id, sortable: true },
    { id: 'title', label: 'Task Title', accessor: (item: any) => item.title },
    { id: 'category', label: 'Category', accessor: (item: any) => item.category, sortable: true },
    {
      id: 'priority',
      label: 'Priority',
      sortable: true,
      accessor: (item: any) => (
        <StatusBadge status={item.priority === 'High' ? 'danger' : item.priority === 'Medium' ? 'warning' : 'info'} label={item.priority} />
      ),
    },
    { id: 'assignedTo', label: 'Assigned Worker', accessor: (item: any) => item.assignedTo },
    { id: 'dueDate', label: 'Due Date', accessor: (item: any) => item.dueDate, sortable: true },
    {
      id: 'status',
      label: 'Status',
      sortable: true,
      accessor: (item: any) => (
        <StatusBadge status={item.status === 'Completed' ? 'success' : item.status === 'In Progress' ? 'info' : 'neutral'} label={item.status} />
      ),
    },
  ];

  const mainTabs = [
    {
      id: 'list',
      label: 'Task Directory',
      icon: <ListTodo size={18} />,
      badge: filteredTasks.length,
      content: (
        <DataStateWrapper isEmpty={filteredTasks.length === 0} emptyTitle="No tasks found">
          <DataTable
            columns={columns}
            data={filteredTasks}
            searchable={false}
            onViewDetails={(item: any) => {
              setSelectedTask(item);
              setDrawerTab('overview');
            }}
            pageSize={10}
          />
        </DataStateWrapper>
      ),
    },
    {
      id: 'kanban',
      label: 'Kanban Workflow Board',
      icon: <Layers size={18} />,
      content: (
        <div className={styles.kanbanBoard}>
          {['Backlog', 'Scheduled', 'In Progress', 'Under Review', 'Completed'].map(col => (
            <div key={col} className={styles.kanbanColumn}>
              <div className={styles.columnHeader}>
                <span>{col}</span>
                <StatusBadge status="neutral" label={taskData.filter(t => t.status === col).length.toString()} />
              </div>
              {taskData.filter(t => t.status === col).slice(0, 5).map(task => (
                <div key={task.id} className={styles.taskCard} onClick={() => { setSelectedTask(task); setDrawerTab('overview'); }}>
                  <div className={styles.taskTitle}>{task.title}</div>
                  <div className={styles.taskMeta}>
                    <StatusBadge status={task.priority === 'High' ? 'danger' : 'info'} label={task.priority} size="sm" />
                    <span><CalendarIcon size={12} /> {task.dueDate.substring(5)}</span>
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      ),
    },
  ];

  return (
    <div className={styles.container}>
      <PageHeader
        title="Tasks & Calendar Schedule"
        subtitle="Operational task assignments, field work schedule, and priority activity tracking."
        primaryAction={{
          label: 'Create New Task',
          icon: <Plus size={16} />,
          onClick: handleOpenCreateTaskModal,
        }}
        secondaryActions={[
          {
            label: 'Export Calendar Report',
            icon: <Download size={16} />,
            onClick: () => toast.success('Exporting task calendar schedule to iCal / PDF...'),
          },
        ]}
      />

      <KpiGrid columns={5}>
        <KPICard title="Total Active Tasks" value="86 Tasks" icon={<ListTodo size={20} />} trend={{ value: 12, label: 'vs last week', isPositive: true }} />
        <KPICard title="In Progress" value="24 Active" icon={<Clock size={20} />} trend={{ value: 2, label: 'On Schedule', isPositive: true }} />
        <KPICard title="Completed This Week" value="48 Done" icon={<CheckSquare size={20} />} trend={{ value: 15, label: 'High Velocity', isPositive: true }} />
        <KPICard title="Overdue Tasks" value="3 Overdue" icon={<AlertCircle size={20} />} trend={{ value: 1, label: 'Requires Attention', isPositive: false }} />
        <KPICard title="High Priority" value="12 Urgent" icon={<Layers size={20} />} trend={{ value: 0, label: 'Allocated', isPositive: true }} />
      </KpiGrid>

      <PageToolbar
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder="Search task title or ID..."
        filters={[
          {
            id: 'priority',
            label: 'Priority',
            value: priorityFilter,
            onChange: setPriorityFilter,
            options: [
              { value: 'All', label: 'All Priorities' },
              { value: 'High', label: 'High Priority' },
              { value: 'Medium', label: 'Medium Priority' },
              { value: 'Low', label: 'Low Priority' },
            ],
          },
        ]}
      />

      <TabWorkspace tabs={mainTabs} />

      {/* RICH STRUCTURED TASK DETAIL DRAWER */}
      <DetailDrawer
        isOpen={Boolean(selectedTask)}
        onClose={() => setSelectedTask(null)}
        title={selectedTask ? `Task ${selectedTask.id}` : 'Task Workspace'}
        footer={
          <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
            <div style={{ display: 'flex', gap: '10px', marginTop: '1rem' }}>
              <button
                onClick={() => { setSelectedTask(null); handleOpenEditTaskModal(selectedTask); }}
                style={{ flex: 1, background: 'var(--color-primary)', color: 'white', border: 'none', padding: '8px 14px', borderRadius: '8px', fontWeight: 700, cursor: 'pointer' }}
              >
                Edit Task Credentials
              </button>
              <button
                onClick={() => setDeleteConfirmOpen(true)}
                style={{ background: 'rgba(239, 68, 68, 0.15)', color: '#EF4444', border: 'none', padding: '8px 14px', borderRadius: '8px', fontWeight: 700, cursor: 'pointer' }}
              >
                Delete
              </button>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button onClick={() => setSelectedTask(null)} style={{ padding: '6px 12px', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)', cursor: 'pointer', fontSize: '0.8rem' }}>
                Close
              </button>
              <button onClick={() => { setSelectedTask(null); toast.success('Task marked as completed!'); }} style={{ padding: '6px 14px', borderRadius: '8px', background: 'var(--color-primary)', color: 'white', border: 'none', fontWeight: 700, cursor: 'pointer', fontSize: '0.8rem' }}>
                Mark Complete
              </button>
            </div>
          </div>
        }
      >
        {selectedTask && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {/* Header Card */}
            <div style={{ background: 'var(--bg-base)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--border-subtle)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <StatusBadge status={selectedTask.priority === 'High' ? 'danger' : 'warning'} label={`${selectedTask.priority} Priority`} />
                <StatusBadge status={selectedTask.status === 'Completed' ? 'success' : 'info'} label={selectedTask.status} />
              </div>
              <h3 style={{ margin: '0 0 6px 0', fontSize: '1.2rem', color: 'var(--text-primary)', fontWeight: 800 }}>{selectedTask.title}</h3>
              <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Assigned to {selectedTask.assignedTo} • Due {selectedTask.dueDate}</p>
            </div>

            {/* Sub-Tabs */}
            <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '8px' }}>
              {(['overview', 'checklist', 'comments', 'history'] as const).map(tab => (
                <button
                  key={tab}
                  onClick={() => setDrawerTab(tab)}
                  style={{
                    padding: '4px 10px',
                    borderRadius: '6px',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    border: 'none',
                    background: drawerTab === tab ? 'var(--color-primary)' : 'transparent',
                    color: drawerTab === tab ? 'white' : 'var(--text-muted)',
                    cursor: 'pointer',
                    textTransform: 'capitalize',
                  }}
                >
                  {tab}
                </button>
              ))}
            </div>

            {drawerTab === 'overview' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.85rem' }}>
                <div style={{ background: 'var(--bg-surface)', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-subtle)' }}>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Location Sector</span>
                  <strong style={{ display: 'block', color: 'var(--color-primary-light)', marginTop: '2px' }}>{selectedTask.fieldSector}</strong>
                </div>
                <div style={{ background: 'var(--bg-surface)', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-subtle)' }}>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Operational Instructions</span>
                  <p style={{ margin: '4px 0 0 0', color: 'var(--text-primary)' }}>{selectedTask.notes}</p>
                </div>
              </div>
            )}

            {drawerTab === 'checklist' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.85rem' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>TASK EXECUTION CHECKLIST</span>
                {['Inspect soil moisture before application', 'Calibrate boom sprayer to 2.5 bar', 'Verify field boundary GPS fence'].map((chk, idx) => (
                  <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'var(--bg-base)', padding: '8px 12px', borderRadius: '8px' }}>
                    <input type="checkbox" defaultChecked={idx === 0} style={{ cursor: 'pointer' }} />
                    <span style={{ color: 'var(--text-primary)' }}>{chk}</span>
                  </div>
                ))}
              </div>
            )}

            {drawerTab === 'comments' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.85rem' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>FIELD ACTIVITY LOG & COMMENTS</span>
                <div style={{ background: 'var(--bg-base)', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-subtle)' }}>
                  <strong style={{ color: 'var(--text-primary)', display: 'block' }}>Field Supervisor Timothy K.</strong>
                  <p style={{ margin: '2px 0 0 0', color: 'var(--text-secondary)', fontSize: '0.8rem' }}>Weather condition optimal. Started sector A spraying at 08:30 AM.</p>
                </div>
              </div>
            )}

            {drawerTab === 'history' && (
              <div style={{ background: 'var(--bg-base)', padding: '1rem', borderRadius: '10px', border: '1px solid var(--border-subtle)', fontSize: '0.85rem' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>TASK HISTORY & AUDIT TRAIL</span>
                <p style={{ margin: '6px 0 0 0', color: 'var(--text-primary)' }}>Task created by AgriCoPilot AI telemetry trigger on 2026-08-01.</p>
              </div>
            )}
          </div>
        )}
      </DetailDrawer>

      {/* CENTERED EDIT / CREATE TASK MODAL */}
      <ModalShell
        isOpen={isNewTaskModalOpen}
        onClose={() => setIsNewTaskModalOpen(false)}
        title={editingTask ? `Edit Task: ${editingTask.id}` : "Create Operational Task"}
        subtitle={editingTask ? "Update priority, assigned worker, and field sector." : "Assign field activities to workforce personnel."}
        footer={
          <>
            <button onClick={() => setIsNewTaskModalOpen(false)} style={{ padding: '8px 16px', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)', cursor: 'pointer' }}>
              Cancel
            </button>
            <button onClick={handleSaveTaskSubmit} style={{ padding: '8px 18px', borderRadius: '8px', background: 'var(--color-primary)', color: 'white', border: 'none', fontWeight: 700, cursor: 'pointer' }}>
              {editingTask ? 'Save Changes' : 'Create Task'}
            </button>
          </>
        }
      >
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <div>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px', display: 'block' }}>Task Title *</label>
            <input 
              type="text" 
              value={taskForm.title} 
              onChange={e => setTaskForm({ ...taskForm, title: e.target.value })}
              placeholder="e.g. Fertilizer application"
              style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)', fontSize: '0.875rem' }}
            />
          </div>

          <div>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px', display: 'block' }}>Category</label>
            <select 
              value={taskForm.category} 
              onChange={e => setTaskForm({ ...taskForm, category: e.target.value })}
              style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)', fontSize: '0.875rem' }}
            >
              <option value="Crops">Crops & Fields</option>
              <option value="Livestock">Livestock & Dairy</option>
              <option value="Equipment">Equipment & Fleet</option>
              <option value="Admin">Admin & HR</option>
            </select>
          </div>

          <div>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px', display: 'block' }}>Assigned Worker</label>
            <input 
              type="text" 
              value={taskForm.assignedTo} 
              onChange={e => setTaskForm({ ...taskForm, assignedTo: e.target.value })}
              placeholder="Timothy Kiprop"
              style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)', fontSize: '0.875rem' }}
            />
          </div>

          <div>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px', display: 'block' }}>Priority</label>
            <select 
              value={taskForm.priority} 
              onChange={e => setTaskForm({ ...taskForm, priority: e.target.value })}
              style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)', fontSize: '0.875rem' }}
            >
              <option value="High">High Priority</option>
              <option value="Medium">Medium Priority</option>
              <option value="Low">Low Priority</option>
            </select>
          </div>

          <div>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px', display: 'block' }}>Due Date</label>
            <input 
              type="date" 
              value={taskForm.dueDate} 
              onChange={e => setTaskForm({ ...taskForm, dueDate: e.target.value })}
              style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)', fontSize: '0.875rem' }}
            />
          </div>

          <div>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px', display: 'block' }}>Field Location Sector</label>
            <input 
              type="text" 
              value={taskForm.fieldSector} 
              onChange={e => setTaskForm({ ...taskForm, fieldSector: e.target.value })}
              placeholder="North Field Sector A"
              style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)', fontSize: '0.875rem' }}
            />
          </div>
        </div>
      </ModalShell>

      <ConfirmDialog
        isOpen={deleteConfirmOpen}
        onClose={() => setDeleteConfirmOpen(false)}
        onConfirm={() => {
          if (selectedTask) {
            setSelectedTask(null);
            toast.success(`Task ${selectedTask.id} deleted.`);
          }
        }}
        title="Delete Task Record?"
        description="Are you sure you want to delete this task assignment?"
        confirmLabel="Delete Task"
      />
    </div>
  );
}
