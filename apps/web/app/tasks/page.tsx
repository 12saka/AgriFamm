'use client';

import React, { useState } from 'react';
import { CheckSquare, Clock, Calendar as CalendarIcon, AlertCircle, ListTodo, Layers, User, Plus, Download, Trash2, CheckCircle2, MapPin, MessageSquare, Paperclip } from 'lucide-react';
import { KPICard, TabWorkspace, DataTable, DetailDrawer, StatusBadge, ModalForm, Input } from '@farmerp/ui';
import { PageHeader, KpiGrid, PageToolbar, DataStateWrapper, ConfirmDialog } from '../../components/page';
import styles from './tasks.module.css';

export default function TasksPage() {
  const [selectedTask, setSelectedTask] = useState<any>(null);
  const [isNewTaskModalOpen, setIsNewTaskModalOpen] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [drawerTab, setDrawerTab] = useState<'overview' | 'checklist' | 'comments' | 'history'>('overview');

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

  const filteredTasks = taskData.filter(t => {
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
          label: 'Create Task',
          icon: <Plus size={16} />,
          onClick: () => setIsNewTaskModalOpen(true),
        }}
        secondaryActions={[
          {
            label: 'Export Calendar Report',
            icon: <Download size={16} />,
            onClick: () => alert('Exporting task calendar...'),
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
            <button
              onClick={() => setDeleteConfirmOpen(true)}
              style={{ background: 'rgba(239, 68, 68, 0.15)', color: '#EF4444', border: '1px solid rgba(239, 68, 68, 0.3)', padding: '6px 12px', borderRadius: '8px', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
            >
              <Trash2 size={14} /> Delete Task
            </button>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button onClick={() => setSelectedTask(null)} style={{ padding: '6px 12px', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)', cursor: 'pointer', fontSize: '0.8rem' }}>
                Close
              </button>
              <button onClick={() => alert('Task Marked Complete')} style={{ padding: '6px 14px', borderRadius: '8px', background: 'var(--color-primary)', color: 'white', border: 'none', fontWeight: 700, cursor: 'pointer', fontSize: '0.8rem' }}>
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

      {/* CREATE MODAL */}
      <ModalForm
        isOpen={isNewTaskModalOpen}
        onClose={() => setIsNewTaskModalOpen(false)}
        title="Create Operational Task"
        onSubmit={() => {
          setIsNewTaskModalOpen(false);
          alert('Task created!');
        }}
        submitLabel="Create Task"
      >
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <Input id="tsk-title" label="Task Title" placeholder="e.g. Fertilizer application" />
          <Input id="tsk-cat" label="Category" placeholder="Crops / Livestock / Equipment" />
          <Input id="tsk-worker" label="Assigned Worker" placeholder="Select Worker" />
          <Input id="tsk-due" label="Due Date" placeholder="2026-08-15" />
          <Input id="tsk-prio" label="Priority (High/Medium/Low)" placeholder="High" />
          <Input id="tsk-loc" label="Field Location Sector" placeholder="North Field Sector A" />
        </div>
      </ModalForm>

      <ConfirmDialog
        isOpen={deleteConfirmOpen}
        onClose={() => setDeleteConfirmOpen(false)}
        onConfirm={() => {
          if (selectedTask) {
            setSelectedTask(null);
            alert(`Task ${selectedTask.id} deleted.`);
          }
        }}
        title="Delete Task Record?"
        description="Are you sure you want to delete this task assignment?"
        confirmLabel="Delete Task"
      />
    </div>
  );
}
