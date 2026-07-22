'use client';

import React, { useState } from 'react';
import { 
  CheckSquare, Clock, Calendar as CalendarIcon, AlertCircle, 
  ListTodo, Layers, Repeat, User
} from 'lucide-react';
import { 
  KPICard, TabWorkspace, DataTable, DetailDrawer, 
  StatusBadge, ModalForm, EmptyState 
} from '@farmerp/ui';
import styles from './tasks.module.css';

export default function TasksPage() {
  const [selectedTask, setSelectedTask] = useState<any>(null);
  const [isNewTaskModalOpen, setIsNewTaskModalOpen] = useState(false);

  const kpis = [
    { title: "Total Tasks", value: "86", icon: <ListTodo size={20} />, trend: { value: 12, isPositive: true }, sparklineData: [70, 75, 80, 82, 85, 86, 86] },
    { title: "In Progress", value: "24", icon: <Clock size={20} />, trend: { value: 2, isPositive: true }, sparklineData: [20, 22, 23, 24, 25, 24, 24] },
    { title: "Completed This Week", value: "48", icon: <CheckSquare size={20} />, trend: { value: 15, isPositive: true }, sparklineData: [30, 35, 38, 40, 45, 47, 48] },
    { title: "Overdue Tasks", value: "3", icon: <AlertCircle size={20} color="var(--color-danger)" />, trend: { value: 1, isPositive: false }, sparklineData: [1, 2, 2, 3, 4, 3, 3] },
    { title: "High Priority", value: "12", icon: <Layers size={20} color="var(--color-warning)" />, trend: { value: 0, isPositive: true }, sparklineData: [10, 11, 12, 12, 12, 12, 12] },
  ];

  const taskData = Array.from({ length: 25 }).map((_, i) => {
    const categories = ['Crops', 'Livestock', 'Equipment', 'Admin'];
    const priorities = ['High', 'Medium', 'Low'];
    const statuses = ['Backlog', 'Scheduled', 'In Progress', 'Under Review', 'Completed'];
    return {
      id: `TSK-${1000 + i}`,
      title: `Task for ${categories[i % 4]} operation`,
      category: categories[i % 4],
      priority: priorities[i % 3],
      assignedTo: `Worker ${i % 5 + 1}`,
      fieldSector: `Sector ${String.fromCharCode(65 + (i % 5))}`,
      dueDate: `2024-05-${String(i%30 + 1).padStart(2, '0')}`,
      recurring: i % 7 === 0 ? 'Yes' : 'No',
      status: statuses[i % 5],
    };
  });

  const columns = [
    { id: 'id', label: 'Task ID', accessor: (item: any) => item.id, sortable: true },
    { id: 'title', label: 'Title', accessor: (item: any) => item.title },
    { id: 'category', label: 'Category', accessor: (item: any) => item.category, sortable: true },
    { 
      id: 'priority', 
      label: 'Priority',
      sortable: true,
      accessor: (item: any) => <StatusBadge status={item.priority === 'High' ? 'danger' : item.priority === 'Medium' ? 'warning' : 'info'} label={item.priority} />
    },
    { id: 'assignedTo', label: 'Assigned To', accessor: (item: any) => item.assignedTo },
    { id: 'dueDate', label: 'Due Date', accessor: (item: any) => item.dueDate, sortable: true },
    { 
      id: 'status', 
      label: 'Status',
      sortable: true,
      accessor: (item: any) => <StatusBadge status={item.status === 'Completed' ? 'success' : item.status === 'In Progress' ? 'info' : 'neutral'} label={item.status} />
    },
  ];

  const tabs = [
    {
      id: 'kanban',
      label: 'Kanban Board',
      icon: <Layers size={18} />,
      content: (
        <div className={styles.kanbanBoard}>
          {['Backlog', 'Scheduled', 'In Progress', 'Under Review', 'Completed'].map(col => (
            <div key={col} className={styles.kanbanColumn}>
              <div className={styles.columnHeader}>
                <span>{col}</span>
                <StatusBadge status="default" label={taskData.filter(t => t.status === col).length.toString()} />
              </div>
              {taskData.filter(t => t.status === col).slice(0, 5).map(task => (
                <div key={task.id} className={styles.taskCard} onClick={() => setSelectedTask(task)}>
                  <div className={styles.taskTitle}>{task.title}</div>
                  <div className={styles.taskMeta}>
                    <StatusBadge status={task.priority === 'High' ? 'danger' : 'info'} label={task.priority} size="sm" />
                    <span><CalendarIcon size={12}/> {task.dueDate.substring(5)}</span>
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      )
    },
    {
      id: 'list',
      label: 'Task Directory',
      icon: <ListTodo size={18} />,
      badge: 86,
      content: (
        <DataTable
          columns={columns}
          data={taskData}
          searchable
          onViewDetails={setSelectedTask}
        />
      )
    },
    {
      id: 'calendar',
      label: 'Calendar View',
      icon: <CalendarIcon size={18} />,
      content: <EmptyState icon={<CalendarIcon size={48} />} title="Calendar Integration" description="View operations in a monthly layout." actionLabel="Sync Calendar" onAction={() => {}} />
    },
    {
      id: 'recurring',
      label: 'Recurring Schedules',
      icon: <Repeat size={18} />,
      content: <DataTable columns={columns} data={taskData.filter(t => t.recurring === 'Yes')} searchable />
    }
  ];

  return (
    <div className={styles.pageContainer}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.headerTitle}>Tasks & Calendar</h1>
          <p className={styles.headerSubtitle}>Agricultural Operations Task Management Workspace</p>
        </div>
        <div className={styles.headerActions}>
          <button className={styles.actionButton}><CalendarIcon size={18} /> Export Schedule</button>
          <button className={`${styles.actionButton} ${styles.primaryAction}`} onClick={() => setIsNewTaskModalOpen(true)}>
            <CheckSquare size={18} /> + Create New Task
          </button>
        </div>
      </header>

      <div className={styles.kpiRow}>
        {kpis.map((kpi, i) => (
          <KPICard key={i} {...kpi} />
        ))}
      </div>

      <div className={styles.contentArea}>
        <TabWorkspace tabs={tabs} defaultTab="kanban" />
      </div>

      <DetailDrawer 
        isOpen={!!selectedTask} 
        onClose={() => setSelectedTask(null)}
        title={selectedTask?.title || "Task Detail"}
      >
        <div style={{ padding: '2rem' }}>
          <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
            <StatusBadge status="info" label={selectedTask?.category} />
            <StatusBadge status={selectedTask?.priority === 'High' ? 'danger' : 'warning'} label={`${selectedTask?.priority} Priority`} />
          </div>
          <p><strong>Assigned To:</strong> {selectedTask?.assignedTo}</p>
          <p><strong>Due Date:</strong> {selectedTask?.dueDate}</p>
          <p><strong>Sector:</strong> {selectedTask?.fieldSector}</p>
          <hr style={{ margin: '2rem 0', borderColor: 'var(--border-subtle)' }}/>
          <h3>Checklist Items</h3>
          <ul>
            <li><input type="checkbox" /> Verify equipment readiness</li>
            <li><input type="checkbox" /> Complete operation</li>
            <li><input type="checkbox" /> Log resource usage</li>
          </ul>
        </div>
      </DetailDrawer>

      <ModalForm 
        isOpen={isNewTaskModalOpen} 
        onClose={() => setIsNewTaskModalOpen(false)}
        title="Create New Task"
        onSubmit={() => setIsNewTaskModalOpen(false)}
        submitLabel="Create Task"
      >
        <p>Assign standard or recurring tasks to workers or machinery.</p>
      </ModalForm>
    </div>
  );
}
