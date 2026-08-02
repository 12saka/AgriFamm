'use client';

import React, { useState } from 'react';
import { Users, Clock, Briefcase, Award, Download, Plus, DollarSign, Camera, Trash2, Calendar, Phone, Mail, CheckCircle2 } from 'lucide-react';
import { KPICard, TabWorkspace, DataTable, DetailDrawer, StatusBadge, ModalForm, Input } from '@farmerp/ui';
import { PageHeader, KpiGrid, PageToolbar, DataStateWrapper, ConfirmDialog } from '../../components/page';
import styles from './workforce.module.css';

interface StaffItem {
  id: string;
  name: string;
  role: string;
  department: string;
  contractType: string;
  phone: string;
  email: string;
  status: string;
  certifications: string[];
  emergencyContact: string;
  hourlyRate: number;
  dateHired: string;
  idNumber: string;
  assignedField: string;
  avatarUrl: string | null;
}

const INITIAL_STAFF: StaffItem[] = Array.from({ length: 25 }).map((_, i) => ({
  id: `EMP-${1000 + i}`,
  name: i % 2 === 0 ? `Timothy W. Kiprop #${i + 1}` : `Sarah N. Wanjiku #${i + 1}`,
  role: i % 3 === 0 ? 'Tractor Operator' : i % 3 === 1 ? 'Field Agronomist' : 'Harvester',
  department: i % 4 === 0 ? 'Crop Management' : i % 4 === 1 ? 'Machinery' : i % 4 === 2 ? 'Livestock' : 'Admin',
  contractType: i % 5 === 0 ? 'Contractor' : i % 2 === 0 ? 'Full-time' : 'Seasonal',
  phone: `+254 700 01${i.toString().padStart(2, '0')}`,
  email: `worker${i + 1}@agrifamm.com`,
  status: i % 10 === 0 ? 'On Leave' : i % 4 === 0 ? 'Active' : 'On Field',
  certifications: ['Tractor License Class C', 'Agrochemical Spraying Cert', 'First Aid'],
  emergencyContact: 'Jane Doe (Spouse) - 0711-999999',
  hourlyRate: 18.5 + (i % 10),
  dateHired: '2023-03-15',
  idNumber: `ID-${94000 + i}`,
  assignedField: i % 2 === 0 ? 'North Field Alpha' : 'Pasture Field B',
  avatarUrl: null,
}));

export default function WorkforcePage() {
  const [staffList, setStaffList] = useState(INITIAL_STAFF);
  const [selectedRow, setSelectedRow] = useState<any | null>(null);
  const [isDrawerOpen, setDrawerOpen] = useState(false);
  const [isModalOpen, setModalOpen] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [deptFilter, setDeptFilter] = useState('All');
  const [drawerTab, setDrawerTab] = useState<'overview' | 'tasks' | 'payroll' | 'safety'>('overview');

  const filteredStaff = staffList.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || item.id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDept = deptFilter === 'All' || item.department === deptFilter;
    return matchesSearch && matchesDept;
  });

  const handleViewDetails = (row: any) => {
    setSelectedRow(row);
    setDrawerOpen(true);
    setDrawerTab('overview');
  };

  const columns: any[] = [
    { id: 'id', label: 'Emp ID', accessor: (row: any) => row.id, sortable: true },
    { id: 'name', label: 'Full Name', accessor: (row: any) => row.name, sortable: true },
    { id: 'role', label: 'Role/Position', accessor: (row: any) => row.role, sortable: true },
    { id: 'department', label: 'Department', accessor: (row: any) => row.department, sortable: true },
    { id: 'contractType', label: 'Contract Type', accessor: (row: any) => row.contractType },
    {
      id: 'status',
      label: 'Status',
      accessor: (row: any) => row.status,
      render: (val: string) => {
        let statusType: 'success' | 'warning' | 'neutral' = 'neutral';
        if (val === 'On Field' || val === 'Active') statusType = 'success';
        if (val === 'On Leave') statusType = 'warning';
        return <StatusBadge status={statusType} label={val} size="sm" withDot />;
      },
    },
    { id: 'phone', label: 'Phone', accessor: (row: any) => row.phone },
  ];

  const mainTabs = [
    {
      id: 'all',
      label: 'Active Personnel Roster',
      icon: <Users size={16} />,
      badge: filteredStaff.length,
      content: (
        <DataStateWrapper isEmpty={filteredStaff.length === 0} emptyTitle="No workforce personnel found">
          <DataTable
            columns={columns}
            data={filteredStaff}
            searchable={false}
            onViewDetails={handleViewDetails}
            pageSize={10}
          />
        </DataStateWrapper>
      ),
    },
    {
      id: 'onfield',
      label: 'On Field Duty Now',
      icon: <Briefcase size={16} />,
      badge: staffList.filter(s => s.status === 'On Field').length,
      content: (
        <DataTable
          columns={columns}
          data={staffList.filter(s => s.status === 'On Field')}
          searchable={false}
          onViewDetails={handleViewDetails}
          pageSize={10}
        />
      ),
    },
  ];

  return (
    <div className={styles.container}>
      <PageHeader
        title="Workforce & HR Management"
        subtitle="Farm personnel management, shift assignments, labor costs, and task dispatching."
        primaryAction={{
          label: 'Register Employee',
          icon: <Plus size={16} />,
          onClick: () => setModalOpen(true),
        }}
        secondaryActions={[
          {
            label: 'Export Payroll Report',
            icon: <Download size={16} />,
            onClick: () => alert('Exporting payroll report...'),
          },
        ]}
      />

      <KpiGrid columns={5}>
        <KPICard title="Total Headcount" value={`${staffList.length} Staff`} icon={<Users size={20} />} trend={{ value: 3, label: 'Joined this month', isPositive: true }} />
        <KPICard title="On Field Active" value={`${staffList.filter(s => s.status === 'On Field').length} On Field`} icon={<Briefcase size={20} />} trend={{ value: 88, label: 'Attendance %', isPositive: true }} />
        <KPICard title="On Leave" value={`${staffList.filter(s => s.status === 'On Leave').length} Staff`} icon={<Clock size={20} />} trend={{ value: 0, label: 'Scheduled', isPositive: true }} />
        <KPICard title="Avg Hourly Rate" value="$22.50 / hr" icon={<DollarSign size={20} />} trend={{ value: 2, label: 'Competitive', isPositive: true }} />
        <KPICard title="Safety Compliance" value="100%" icon={<Award size={20} />} trend={{ value: 0, label: 'Fully Certified', isPositive: true }} />
      </KpiGrid>

      <PageToolbar
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder="Search staff member name or ID..."
        filters={[
          {
            id: 'dept',
            label: 'Department',
            value: deptFilter,
            onChange: setDeptFilter,
            options: [
              { value: 'All', label: 'All Departments' },
              { value: 'Crop Management', label: 'Crop Management' },
              { value: 'Machinery', label: 'Machinery' },
              { value: 'Livestock', label: 'Livestock' },
              { value: 'Admin', label: 'Admin' },
            ],
          },
        ]}
      />

      <TabWorkspace tabs={mainTabs} />

      {/* STRUCTURED WORKFORCE DETAIL DRAWER */}
      <DetailDrawer
        isOpen={isDrawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={selectedRow ? selectedRow.name : 'Worker Profile'}
        footer={
          <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
            <button
              onClick={() => setDeleteConfirmOpen(true)}
              style={{ background: 'rgba(239, 68, 68, 0.15)', color: '#EF4444', border: '1px solid rgba(239, 68, 68, 0.3)', padding: '6px 12px', borderRadius: '8px', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
            >
              <Trash2 size={14} /> Terminate Record
            </button>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button onClick={() => setDrawerOpen(false)} style={{ padding: '6px 12px', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)', cursor: 'pointer', fontSize: '0.8rem' }}>
                Close
              </button>
              <button onClick={() => alert('Task Dispatched to Worker')} style={{ padding: '6px 14px', borderRadius: '8px', background: 'var(--color-primary)', color: 'white', border: 'none', fontWeight: 700, cursor: 'pointer', fontSize: '0.8rem' }}>
                Dispatch Task
              </button>
            </div>
          </div>
        }
      >
        {selectedRow && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {/* Header Card */}
            <div style={{ background: 'var(--bg-base)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--border-subtle)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>ID: {selectedRow.id}</span>
                <StatusBadge status={selectedRow.status === 'On Field' || selectedRow.status === 'Active' ? 'success' : 'warning'} label={selectedRow.status} />
              </div>
              <h3 style={{ margin: '0 0 4px 0', fontSize: '1.2rem', color: 'var(--text-primary)', fontWeight: 800 }}>{selectedRow.name}</h3>
              <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{selectedRow.role} • {selectedRow.department}</p>
            </div>

            {/* KPI Cards Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <div style={{ background: 'var(--bg-surface)', padding: '0.85rem', borderRadius: '10px', border: '1px solid var(--border-subtle)' }}>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Hourly Rate</span>
                <strong style={{ display: 'block', fontSize: '1.1rem', color: 'var(--text-primary)', marginTop: '2px' }}>${selectedRow.hourlyRate} / hr</strong>
              </div>
              <div style={{ background: 'var(--bg-surface)', padding: '0.85rem', borderRadius: '10px', border: '1px solid var(--border-subtle)' }}>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Assigned Field</span>
                <strong style={{ display: 'block', fontSize: '0.95rem', color: 'var(--color-primary-light)', marginTop: '2px' }}>{selectedRow.assignedField}</strong>
              </div>
              <div style={{ background: 'var(--bg-surface)', padding: '0.85rem', borderRadius: '10px', border: '1px solid var(--border-subtle)' }}>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Contract Type</span>
                <strong style={{ display: 'block', fontSize: '0.95rem', color: 'var(--text-primary)', marginTop: '2px' }}>{selectedRow.contractType}</strong>
              </div>
              <div style={{ background: 'var(--bg-surface)', padding: '0.85rem', borderRadius: '10px', border: '1px solid var(--border-subtle)' }}>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Date Hired</span>
                <strong style={{ display: 'block', fontSize: '0.95rem', color: 'var(--text-primary)', marginTop: '2px' }}>{selectedRow.dateHired}</strong>
              </div>
            </div>

            {/* Sub-Tabs */}
            <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '8px' }}>
              {(['overview', 'tasks', 'payroll', 'safety'] as const).map(tab => (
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
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.85rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--border-subtle)' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Phone Contact:</span>
                  <strong style={{ color: 'var(--text-primary)' }}>{selectedRow.phone}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--border-subtle)' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Email Address:</span>
                  <strong style={{ color: 'var(--text-primary)' }}>{selectedRow.email}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--border-subtle)' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Emergency Contact:</span>
                  <strong style={{ color: 'var(--text-primary)' }}>{selectedRow.emergencyContact}</strong>
                </div>
              </div>
            )}

            {drawerTab === 'tasks' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>ASSIGNED FIELD TASKS</span>
                <div style={{ background: 'var(--bg-base)', padding: '10px', borderRadius: '8px', borderLeft: '3px solid var(--color-primary)', fontSize: '0.8rem' }}>
                  <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>Fertilizer Application - North Field Alpha</div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '2px' }}>Due Today 05:00 PM • Priority: High</div>
                </div>
              </div>
            )}

            {drawerTab === 'payroll' && (
              <div style={{ background: 'var(--bg-base)', padding: '1rem', borderRadius: '10px', border: '1px solid var(--border-subtle)', fontSize: '0.85rem' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>WEEKLY PAYROLL SUMMARY</span>
                <p style={{ margin: '6px 0', color: 'var(--text-primary)' }}>Hours Worked This Week: <strong>42.5 hrs</strong></p>
                <p style={{ margin: 0, color: 'var(--color-primary-light)', fontWeight: 700 }}>Estimated Gross Pay: ${(42.5 * selectedRow.hourlyRate).toFixed(2)}</p>
              </div>
            )}

            {drawerTab === 'safety' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.85rem' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>SAFETY CERTIFICATIONS</span>
                {selectedRow.certifications.map((cert: string, idx: number) => (
                  <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'var(--bg-base)', padding: '6px 10px', borderRadius: '6px' }}>
                    <CheckCircle2 size={14} style={{ color: 'var(--color-primary-light)' }} />
                    <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{cert}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </DetailDrawer>

      {/* CREATE MODAL */}
      <ModalForm
        isOpen={isModalOpen}
        onClose={() => setModalOpen(false)}
        title="Register Farm Employee"
        onSubmit={() => {
          setModalOpen(false);
          alert('Employee registered!');
        }}
        submitLabel="Register Personnel"
      >
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <Input id="emp-name" label="Full Name" placeholder="e.g. Timothy Kiprop" />
          <Input id="emp-id" label="National ID #" placeholder="ID-994820" />
          <Input id="emp-role" label="Role / Title" placeholder="Tractor Operator / Agronomist" />
          <Input id="emp-dept" label="Department" placeholder="Crop Management" />
          <Input id="emp-phone" label="Phone Number" placeholder="+254 700 000000" />
          <Input id="emp-rate" label="Hourly Pay Rate ($)" placeholder="22.50" />
        </div>
      </ModalForm>

      <ConfirmDialog
        isOpen={deleteConfirmOpen}
        onClose={() => setDeleteConfirmOpen(false)}
        onConfirm={() => {
          if (selectedRow) {
            setStaffList(prev => prev.filter(s => s.id !== selectedRow.id));
            setDrawerOpen(false);
            alert(`Worker ${selectedRow.name} terminated.`);
          }
        }}
        title="Terminate Personnel Record?"
        description="Are you sure you want to terminate this workforce personnel record?"
        confirmLabel="Terminate Record"
      />
    </div>
  );
}
