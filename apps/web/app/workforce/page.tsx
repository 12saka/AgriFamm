'use client';

import React, { useState } from 'react';
import {
  Users,
  Clock,
  Briefcase,
  Award,
  BarChart,
  Download,
  Plus,
  Filter,
  DollarSign
} from 'lucide-react';
import {
  KPICard,
  TabWorkspace,
  DataTable,
  DetailDrawer,
  StatusBadge,
  ModalForm
} from '@farmerp/ui';
import styles from './workforce.module.css';

// Mock Data
const MOCK_STAFF = Array.from({ length: 25 }).map((_, i) => ({
  id: `EMP-${1000 + i}`,
  name: `Worker ${i + 1}`,
  role: i % 3 === 0 ? 'Tractor Operator' : i % 3 === 1 ? 'Field Agronomist' : 'Harvester',
  department: i % 4 === 0 ? 'Crop Management' : i % 4 === 1 ? 'Machinery' : i % 4 === 2 ? 'Livestock' : 'Admin',
  contractType: i % 5 === 0 ? 'Contractor' : i % 2 === 0 ? 'Full-time' : 'Seasonal',
  phone: `+1 (555) 01${i.toString().padStart(2, '0')}`,
  email: `worker${i+1}@agrifamm.com`,
  status: i % 10 === 0 ? 'On Leave' : i % 4 === 0 ? 'Active' : 'On Field',
  certifications: ['Tractor Permit', 'First Aid'],
  emergencyContact: 'Jane Doe (Wife) - 555-9999',
  hourlyRate: 18.5 + (i % 10),
  dateHired: '2022-03-15'
}));

const COLUMNS = [
  { key: 'id', label: 'Emp ID', sortable: true },
  { key: 'name', label: 'Full Name', sortable: true },
  { key: 'role', label: 'Role/Position', sortable: true },
  { key: 'department', label: 'Department', sortable: true },
  { key: 'contractType', label: 'Contract Type' },
  {
    key: 'status',
    label: 'Status',
    render: (val: string) => {
      let statusType: 'success' | 'warning' | 'error' | 'default' = 'default';
      if (val === 'On Field') statusType = 'success';
      if (val === 'Active') statusType = 'success';
      if (val === 'On Leave') statusType = 'warning';
      return <StatusBadge status={statusType} label={val} size="sm" withDot />;
    }
  },
  { key: 'phone', label: 'Phone' }
];

export default function WorkforcePage() {
  const [selectedRow, setSelectedRow] = useState<any | null>(null);
  const [isDrawerOpen, setDrawerOpen] = useState(false);
  const [isModalOpen, setModalOpen] = useState(false);

  const handleViewDetails = (row: any) => {
    setSelectedRow(row);
    setDrawerOpen(true);
  };

  const tabs = [
    {
      id: 'directory',
      label: 'Staff Directory',
      icon: <Users size={18} />,
      badge: 42,
      content: (
        <DataTable
          columns={COLUMNS}
          data={MOCK_STAFF}
          searchable
          selectable
          pageSize={10}
          onViewDetails={handleViewDetails}
          expandedContent={(row) => (
            <div style={{ padding: '1rem', background: 'var(--bg-surface)' }}>
              <p><strong>Email:</strong> {row.email}</p>
              <p><strong>Certifications:</strong> {row.certifications.join(', ')}</p>
              <p><strong>Emergency Contact:</strong> {row.emergencyContact}</p>
              <p><strong>Hourly Rate:</strong> ${row.hourlyRate}/hr</p>
              <p><strong>Date Hired:</strong> {row.dateHired}</p>
            </div>
          )}
        />
      )
    },
    {
      id: 'attendance',
      label: 'Daily Attendance & GPS',
      icon: <Clock size={18} />,
      content: (
        <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          Clock-in/out log table with GPS check-in coordinates, shift start/end, total hours.
        </div>
      )
    },
    {
      id: 'payroll',
      label: 'Payroll & Compensation',
      icon: <DollarSign size={18} />,
      content: (
        <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          Monthly wage calculations, overtime bonuses, tax deductions, payment status.
        </div>
      )
    },
    {
      id: 'tasks',
      label: 'Task Assignments',
      icon: <Briefcase size={18} />,
      content: (
        <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          Daily task distribution per employee, completion progress bars.
        </div>
      )
    },
    {
      id: 'certifications',
      label: 'Certifications & Training',
      icon: <Award size={18} />,
      content: (
        <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          License and permit tracking with expiry alerts.
        </div>
      )
    },
    {
      id: 'analytics',
      label: 'Performance & Analytics',
      icon: <BarChart size={18} />,
      content: (
        <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          Worker productivity scores, task completion speed, attendance reliability metrics.
        </div>
      )
    }
  ];

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Workforce & HR</h1>
          <p className={styles.subtitle}>Manage farm staff, daily attendance, payroll, and tasks.</p>
        </div>
        <div className={styles.actions}>
          <button className={styles.actionBtn}>
            <Filter size={16} /> Filter
          </button>
          <button className={styles.actionBtn}>
            <Download size={16} /> Export CSV
          </button>
          <button className={`${styles.actionBtn} ${styles.primaryBtn}`} onClick={() => setModalOpen(true)}>
            <Plus size={16} /> Add Staff Member
          </button>
        </div>
      </header>

      <div className={styles.kpiGrid}>
        <KPICard
          title="Total Headcount"
          value="42"
          icon={<Users size={20} />}
        />
        <KPICard
          title="On Duty Today"
          value="36"
          icon={<Clock size={20} />}
        />
        <KPICard
          title="On Leave"
          value="4"
          icon={<Users size={20} />}
        />
        <KPICard
          title="Monthly Payroll"
          value="$64,500"
          icon={<DollarSign size={20} />}
        />
        <KPICard
          title="Avg Productivity"
          value="92%"
          icon={<BarChart size={20} />}
          trend={{ value: '+3%', label: 'vs last month', isPositive: true }}
        />
      </div>

      <TabWorkspace tabs={tabs} defaultTabId="directory" />

      <DetailDrawer
        isOpen={isDrawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="Employee Profile Dashboard"
        footer={<button className={`${styles.actionBtn} ${styles.primaryBtn}`} style={{width:'100%', justifyContent:'center'}}>Assign Task</button>}
      >
        {selectedRow && (
          <div className={styles.drawerContent}>
            <div className={styles.avatar}>
              {selectedRow.name.charAt(0)}
            </div>
            
            <div className={styles.drawerRow}>
              <div className={styles.drawerSection}>
                <span className={styles.drawerLabel}>Full Name</span>
                <span className={styles.drawerValue}>{selectedRow.name}</span>
              </div>
              <div className={styles.drawerSection}>
                <span className={styles.drawerLabel}>Employee ID</span>
                <span className={styles.drawerValue}>{selectedRow.id}</span>
              </div>
            </div>

            <div className={styles.drawerRow}>
              <div className={styles.drawerSection}>
                <span className={styles.drawerLabel}>Role/Position</span>
                <span className={styles.drawerValue}>{selectedRow.role}</span>
              </div>
              <div className={styles.drawerSection}>
                <span className={styles.drawerLabel}>Department</span>
                <span className={styles.drawerValue}>{selectedRow.department}</span>
              </div>
            </div>

            <div className={styles.drawerRow}>
              <div className={styles.drawerSection}>
                <span className={styles.drawerLabel}>Contract Type</span>
                <span className={styles.drawerValue}>{selectedRow.contractType}</span>
              </div>
              <div className={styles.drawerSection}>
                <span className={styles.drawerLabel}>Status</span>
                <span className={styles.drawerValue}>{selectedRow.status}</span>
              </div>
            </div>

            <div className={styles.drawerSection}>
              <span className={styles.drawerLabel}>Email & Phone</span>
              <span className={styles.drawerValue}>{selectedRow.email} | {selectedRow.phone}</span>
            </div>
            
            <div className={styles.drawerSection}>
              <span className={styles.drawerLabel}>Emergency Contact</span>
              <span className={styles.drawerValue}>{selectedRow.emergencyContact}</span>
            </div>
          </div>
        )}
      </DetailDrawer>

      <ModalForm
        isOpen={isModalOpen}
        onClose={() => setModalOpen(false)}
        title="Add New Staff Member"
        onSubmit={() => {
          setModalOpen(false);
          alert('Saved successfully!');
        }}
        submitLabel="Save Employee"
      >
        <p style={{marginBottom: '1rem', color: 'var(--text-secondary)'}}>Enter the employee details below to register them in the system.</p>
        <div style={{display:'flex', flexDirection:'column', gap:'1rem'}}>
          <input type="text" placeholder="Full Name" style={{padding:'0.5rem', borderRadius:'0.375rem', border:'1px solid var(--border-subtle)'}} />
          <input type="text" placeholder="Role / Position" style={{padding:'0.5rem', borderRadius:'0.375rem', border:'1px solid var(--border-subtle)'}} />
          <input type="text" placeholder="Department" style={{padding:'0.5rem', borderRadius:'0.375rem', border:'1px solid var(--border-subtle)'}} />
          <input type="email" placeholder="Email Address" style={{padding:'0.5rem', borderRadius:'0.375rem', border:'1px solid var(--border-subtle)'}} />
        </div>
      </ModalForm>
    </div>
  );
}
