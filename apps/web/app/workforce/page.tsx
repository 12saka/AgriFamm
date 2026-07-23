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
  DollarSign,
  Camera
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

// Initial Mock Data
const INITIAL_STAFF = Array.from({ length: 25 }).map((_, i) => ({
  id: `EMP-${1000 + i}`,
  name: `Worker ${i + 1}`,
  role: i % 3 === 0 ? 'Tractor Operator' : i % 3 === 1 ? 'Field Agronomist' : 'Harvester',
  department: i % 4 === 0 ? 'Crop Management' : i % 4 === 1 ? 'Machinery' : i % 4 === 2 ? 'Livestock' : 'Admin',
  contractType: i % 5 === 0 ? 'Contractor' : i % 2 === 0 ? 'Full-time' : 'Seasonal',
  phone: `+254 700 01${i.toString().padStart(2, '0')}`,
  email: `worker${i+1}@agrifamm.com`,
  status: i % 10 === 0 ? 'On Leave' : i % 4 === 0 ? 'Active' : 'On Field',
  certifications: ['Tractor Permit', 'First Aid'],
  emergencyContact: 'Jane Doe (Wife) - 0711-999999',
  hourlyRate: 18.5 + (i % 10),
  dateHired: '2023-03-15',
  idNumber: `ID-${94000 + i}`,
  assignedField: i % 2 === 0 ? 'Maize Field A' : 'Pasture Field B',
  avatarUrl: null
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
  const [staffList, setStaffList] = useState(INITIAL_STAFF);
  const [selectedRow, setSelectedRow] = useState<any | null>(null);
  const [isDrawerOpen, setDrawerOpen] = useState(false);
  const [isModalOpen, setModalOpen] = useState(false);

  // New Employee Form State
  const [newStaff, setNewStaff] = useState({
    name: '',
    role: 'Tractor Operator',
    department: 'Crop Management',
    contractType: 'Full-time',
    phone: '',
    email: '',
    idNumber: '',
    hourlyRate: '22.50',
    emergencyContact: '',
    certifications: 'Tractor Permit, First Aid',
    assignedField: 'Maize Field A',
    dateHired: new Date().toISOString().split('T')[0],
    avatarUrl: null as string | null
  });

  const handleViewDetails = (row: any) => {
    setSelectedRow(row);
    setDrawerOpen(true);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewStaff(prev => ({ ...prev, avatarUrl: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveStaff = () => {
    if (!newStaff.name || !newStaff.phone) {
      alert('Please fill in employee full name and phone number');
      return;
    }
    const created = {
      id: `EMP-${1000 + staffList.length}`,
      name: newStaff.name,
      role: newStaff.role,
      department: newStaff.department,
      contractType: newStaff.contractType,
      phone: newStaff.phone,
      email: newStaff.email || `${newStaff.name.toLowerCase().replace(/\s+/g, '')}@agrifamm.com`,
      status: 'Active',
      certifications: newStaff.certifications.split(',').map(s => s.trim()),
      emergencyContact: newStaff.emergencyContact || 'Not specified',
      hourlyRate: parseFloat(newStaff.hourlyRate) || 20,
      dateHired: newStaff.dateHired,
      idNumber: newStaff.idNumber || `ID-${Math.floor(10000 + Math.random() * 90000)}`,
      assignedField: newStaff.assignedField,
      avatarUrl: newStaff.avatarUrl
    };
    setStaffList([created, ...staffList]);
    setModalOpen(false);
    alert(`Employee ${newStaff.name} registered successfully!`);
    setNewStaff({
      name: '',
      role: 'Tractor Operator',
      department: 'Crop Management',
      contractType: 'Full-time',
      phone: '',
      email: '',
      idNumber: '',
      hourlyRate: '22.50',
      emergencyContact: '',
      certifications: 'Tractor Permit, First Aid',
      assignedField: 'Maize Field A',
      dateHired: new Date().toISOString().split('T')[0],
      avatarUrl: null
    });
  };

  const tabs = [
    {
      id: 'directory',
      label: 'Staff Directory',
      icon: <Users size={18} />,
      badge: staffList.length,
      content: (
        <DataTable
          columns={COLUMNS}
          data={staffList}
          searchable
          selectable
          pageSize={10}
          onViewDetails={handleViewDetails}
          expandedContent={(row) => (
            <div style={{ padding: '1rem', background: 'var(--bg-surface)', borderRadius: '8px', border: '1px solid var(--border-subtle)' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.75rem', fontSize: '0.875rem' }}>
                <p><strong>Email:</strong> {row.email}</p>
                <p><strong>ID Number:</strong> {row.idNumber}</p>
                <p><strong>Assigned Field:</strong> {row.assignedField}</p>
                <p><strong>Certifications:</strong> {row.certifications?.join(', ')}</p>
                <p><strong>Emergency Contact:</strong> {row.emergencyContact}</p>
                <p><strong>Hourly Wage:</strong> ${row.hourlyRate}/hr</p>
                <p><strong>Date Hired:</strong> {row.dateHired}</p>
              </div>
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
          value={staffList.length}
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
            <div className={styles.avatar} style={{ overflow: 'hidden', background: 'var(--color-primary)' }}>
              {selectedRow.avatarUrl ? (
                <img src={selectedRow.avatarUrl} alt="Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                selectedRow.name.charAt(0)
              )}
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

            <div className={styles.drawerRow}>
              <div className={styles.drawerSection}>
                <span className={styles.drawerLabel}>National ID Number</span>
                <span className={styles.drawerValue}>{selectedRow.idNumber}</span>
              </div>
              <div className={styles.drawerSection}>
                <span className={styles.drawerLabel}>Hourly Rate</span>
                <span className={styles.drawerValue}>${selectedRow.hourlyRate}/hr</span>
              </div>
            </div>

            <div className={styles.drawerSection}>
              <span className={styles.drawerLabel}>Assigned Sector / Field</span>
              <span className={styles.drawerValue}>{selectedRow.assignedField}</span>
            </div>

            <div className={styles.drawerSection}>
              <span className={styles.drawerLabel}>Email & Phone</span>
              <span className={styles.drawerValue}>{selectedRow.email} | {selectedRow.phone}</span>
            </div>
            
            <div className={styles.drawerSection}>
              <span className={styles.drawerLabel}>Emergency Contact</span>
              <span className={styles.drawerValue}>{selectedRow.emergencyContact}</span>
            </div>

            <div className={styles.drawerSection}>
              <span className={styles.drawerLabel}>Certifications & Permits</span>
              <span className={styles.drawerValue}>{selectedRow.certifications?.join(', ')}</span>
            </div>
          </div>
        )}
      </DetailDrawer>

      <ModalForm
        isOpen={isModalOpen}
        onClose={() => setModalOpen(false)}
        title="Add New Staff Member"
        onSubmit={handleSaveStaff}
        submitLabel="Register Employee"
      >
        <p style={{marginBottom: '1rem', color: 'var(--text-secondary)', fontSize: '0.875rem'}}>
          Enter full employee onboarding profile to match workforce directory data.
        </p>

        <div style={{display:'flex', flexDirection:'column', gap:'1rem', maxHeight: '60vh', overflowY: 'auto', paddingRight: '4px'}}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ width: '56px', height: '56px', borderRadius: '50%', background: 'var(--bg-active)', border: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
              {newStaff.avatarUrl ? (
                <img src={newStaff.avatarUrl} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <Users size={24} style={{ color: 'var(--text-muted)' }} />
              )}
            </div>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '6px 12px', background: 'var(--bg-base)', border: '1px solid var(--border-subtle)', borderRadius: '6px', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600 }}>
              <Camera size={14} /> Upload Photo
              <input type="file" accept="image/*" onChange={handlePhotoUpload} style={{ display: 'none' }} />
            </label>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <div>
              <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>Full Name *</label>
              <input 
                type="text" 
                placeholder="e.g. John K. Kiprop" 
                value={newStaff.name} 
                onChange={(e) => setNewStaff({...newStaff, name: e.target.value})}
                style={{width: '100%', padding:'0.6rem', borderRadius:'6px', border:'1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)'}} 
              />
            </div>
            <div>
              <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>Phone Number *</label>
              <input 
                type="tel" 
                placeholder="+254 712 345678" 
                value={newStaff.phone} 
                onChange={(e) => setNewStaff({...newStaff, phone: e.target.value})}
                style={{width: '100%', padding:'0.6rem', borderRadius:'6px', border:'1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)'}} 
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <div>
              <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>Role / Position</label>
              <select 
                value={newStaff.role} 
                onChange={(e) => setNewStaff({...newStaff, role: e.target.value})}
                style={{width: '100%', padding:'0.6rem', borderRadius:'6px', border:'1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)'}}
              >
                <option>Tractor Operator</option>
                <option>Field Agronomist</option>
                <option>Livestock Supervisor</option>
                <option>Irrigation Technician</option>
                <option>Warehouse Manager</option>
                <option>General Farm Worker</option>
              </select>
            </div>
            <div>
              <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>Department</label>
              <select 
                value={newStaff.department} 
                onChange={(e) => setNewStaff({...newStaff, department: e.target.value})}
                style={{width: '100%', padding:'0.6rem', borderRadius:'6px', border:'1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)'}}
              >
                <option>Crop Management</option>
                <option>Livestock</option>
                <option>Machinery</option>
                <option>Warehousing</option>
                <option>Admin</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <div>
              <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>Contract Type</label>
              <select 
                value={newStaff.contractType} 
                onChange={(e) => setNewStaff({...newStaff, contractType: e.target.value})}
                style={{width: '100%', padding:'0.6rem', borderRadius:'6px', border:'1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)'}}
              >
                <option>Full-time</option>
                <option>Seasonal</option>
                <option>Contractor</option>
                <option>Part-time</option>
              </select>
            </div>
            <div>
              <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>National ID Number</label>
              <input 
                type="text" 
                placeholder="ID-39482910" 
                value={newStaff.idNumber} 
                onChange={(e) => setNewStaff({...newStaff, idNumber: e.target.value})}
                style={{width: '100%', padding:'0.6rem', borderRadius:'6px', border:'1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)'}} 
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <div>
              <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>Email Address</label>
              <input 
                type="email" 
                placeholder="worker@agrifamm.com" 
                value={newStaff.email} 
                onChange={(e) => setNewStaff({...newStaff, email: e.target.value})}
                style={{width: '100%', padding:'0.6rem', borderRadius:'6px', border:'1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)'}} 
              />
            </div>
            <div>
              <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>Hourly Rate ($)</label>
              <input 
                type="number" 
                placeholder="22.50" 
                value={newStaff.hourlyRate} 
                onChange={(e) => setNewStaff({...newStaff, hourlyRate: e.target.value})}
                style={{width: '100%', padding:'0.6rem', borderRadius:'6px', border:'1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)'}} 
              />
            </div>
          </div>

          <div>
            <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>Emergency Contact Name & Phone</label>
            <input 
              type="text" 
              placeholder="e.g. Mary Kiprop (Spouse) - 0722-111222" 
              value={newStaff.emergencyContact} 
              onChange={(e) => setNewStaff({...newStaff, emergencyContact: e.target.value})}
              style={{width: '100%', padding:'0.6rem', borderRadius:'6px', border:'1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)'}} 
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <div>
              <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>Assigned Field / Sector</label>
              <input 
                type="text" 
                placeholder="Maize Field A" 
                value={newStaff.assignedField} 
                onChange={(e) => setNewStaff({...newStaff, assignedField: e.target.value})}
                style={{width: '100%', padding:'0.6rem', borderRadius:'6px', border:'1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)'}} 
              />
            </div>
            <div>
              <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>Date Hired</label>
              <input 
                type="date" 
                value={newStaff.dateHired} 
                onChange={(e) => setNewStaff({...newStaff, dateHired: e.target.value})}
                style={{width: '100%', padding:'0.6rem', borderRadius:'6px', border:'1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)'}} 
              />
            </div>
          </div>

          <div>
            <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>Certifications & Permits (comma-separated)</label>
            <input 
              type="text" 
              placeholder="Tractor Permit, First Aid, Chemical Applicator" 
              value={newStaff.certifications} 
              onChange={(e) => setNewStaff({...newStaff, certifications: e.target.value})}
              style={{width: '100%', padding:'0.6rem', borderRadius:'6px', border:'1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)'}} 
            />
          </div>
        </div>
      </ModalForm>
    </div>
  );
}
