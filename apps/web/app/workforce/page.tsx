'use client';

import React, { useState, useEffect } from 'react';
import { Users, Clock, Briefcase, Award, Download, Plus, DollarSign, Camera, Trash2, Calendar, Phone, Mail, CheckCircle2 } from 'lucide-react';
import { KPICard, TabWorkspace, DataTable, DetailDrawer, StatusBadge, ModalForm, Input, useToast } from '@farmerp/ui';
import { PageHeader, KpiGrid, PageToolbar, DataStateWrapper, ConfirmDialog, ModalShell } from '../../components/page';
import { api } from '../../services/api';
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

const INITIAL_STAFF: StaffItem[] = Array.from({ length: 18 }).map((_, i) => ({
  id: `EMP-${1000 + i}`,
  name: i % 3 === 0 ? 'Timothy Kiprop' : i % 3 === 1 ? 'Sarah Connor' : 'John Smith',
  role: i % 4 === 0 ? 'Senior Agronomist' : i % 4 === 1 ? 'Heavy Machinery Operator' : i % 4 === 2 ? 'Livestock Supervisor' : 'General Field Hand',
  department: i % 2 === 0 ? 'Crop Operations' : 'Livestock & Dairy',
  contractType: i % 3 === 0 ? 'Permanent' : 'Seasonal Contract',
  phone: `+254 7${Math.floor(10000000 + Math.random() * 90000000)}`,
  email: `worker${i + 1}@agrifamm.com`,
  status: i % 5 === 0 ? 'On Leave' : i % 7 === 0 ? 'Off Duty' : 'On Field',
  certifications: ['Agrochemical Spraying Cert', 'Heavy Equipment License KE-994'],
  emergencyContact: 'Next of Kin - +254 711 000000',
  hourlyRate: 15 + (i % 5) * 2.5,
  dateHired: '2023-03-15',
  idNumber: `ID-${94000 + i}`,
  assignedField: i % 2 === 0 ? 'North Field Alpha' : 'Pasture Field B',
  avatarUrl: null,
}));

export default function WorkforcePage() {
  const toast = useToast();
  const [staffList, setStaffList] = useState(INITIAL_STAFF);
  const [selectedRow, setSelectedRow] = useState<any | null>(null);
  const [isDrawerOpen, setDrawerOpen] = useState(false);
  const [isModalOpen, setModalOpen] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [deptFilter, setDeptFilter] = useState('All');
  const [drawerTab, setDrawerTab] = useState<'overview' | 'tasks' | 'payroll' | 'safety'>('overview');
  // Workforce Form State for Autopick & Clear
  const [editingStaff, setEditingStaff] = useState<StaffItem | null>(null);
  const [staffForm, setStaffForm] = useState({
    name: '',
    role: 'Field Agronomist',
    department: 'Crop Management',
    contractType: 'Full-time',
    phone: '+254 700 000000',
    email: 'worker@agrifamm.com',
    status: 'Active',
    hourlyRate: 18.5,
    idNumber: 'ID-994820',
    assignedField: 'North Field Alpha',
  });

  const handleOpenCreateStaffModal = () => {
    setEditingStaff(null);
    setStaffForm({
      name: '',
      role: 'Field Agronomist',
      department: 'Crop Management',
      contractType: 'Full-time',
      phone: '+254 700 000000',
      email: 'worker@agrifamm.com',
      status: 'Active',
      hourlyRate: 18.5,
      idNumber: `ID-${Math.floor(100000 + Math.random() * 900000)}`,
      assignedField: 'North Field Alpha',
    });
    setModalOpen(true);
  };

  const handleOpenEditStaffModal = (staff: StaffItem) => {
    setEditingStaff(staff);
    setStaffForm({
      name: staff.name,
      role: staff.role,
      department: staff.department,
      contractType: staff.contractType,
      phone: staff.phone,
      email: staff.email,
      status: staff.status,
      hourlyRate: staff.hourlyRate,
      idNumber: staff.idNumber,
      assignedField: staff.assignedField,
    });
    setModalOpen(true);
  };

  const handleSaveStaffSubmit = async () => {
    if (!staffForm.name.trim()) {
      toast.error('Employee Full Name is required.');
      return;
    }

    if (editingStaff) {
      try {
        if (editingStaff.id && !editingStaff.id.startsWith('EMP-')) {
          await api.patch(`workforce/${editingStaff.id}`, {
            name: staffForm.name,
            role: staffForm.role,
            department: staffForm.department,
            phone: staffForm.phone,
            hourlyRate: Number(staffForm.hourlyRate) || 18.5,
          });
        }

        const updatedStaff: StaffItem = {
          ...editingStaff,
          name: staffForm.name,
          role: staffForm.role,
          department: staffForm.department,
          contractType: staffForm.contractType,
          phone: staffForm.phone,
          email: staffForm.email,
          status: staffForm.status,
          hourlyRate: Number(staffForm.hourlyRate) || 18.5,
          idNumber: staffForm.idNumber,
          assignedField: staffForm.assignedField,
        };

        setStaffList(prev => prev.map(s => (s.id === editingStaff.id ? updatedStaff : s)));
        if (selectedRow?.id === editingStaff.id) setSelectedRow(updatedStaff);
        setModalOpen(false);
        toast.success(`Personnel record "${updatedStaff.name}" updated successfully!`);
      } catch (e: any) {
        toast.error('Failed to update employee: ' + (e.message || 'Error'));
      }
    } else {
      try {
        const created: any = await api.post('workforce', {
          name: staffForm.name,
          role: staffForm.role,
          department: staffForm.department,
          phone: staffForm.phone,
          hourlyRate: Number(staffForm.hourlyRate) || 18.5,
        });

        const newStaff: StaffItem = {
          id: created?.id || `EMP-${Math.floor(1000 + Math.random() * 9000)}`,
          name: staffForm.name,
          role: staffForm.role,
          department: staffForm.department,
          contractType: staffForm.contractType,
          phone: staffForm.phone,
          email: staffForm.email,
          status: staffForm.status,
          certifications: ['Agrochemical Spraying Cert', 'First Aid'],
          emergencyContact: 'Next of Kin - 0700000000',
          hourlyRate: Number(staffForm.hourlyRate) || 18.5,
          dateHired: new Date().toISOString().substring(0, 10),
          idNumber: staffForm.idNumber,
          assignedField: staffForm.assignedField,
          avatarUrl: null,
        };

        setStaffList(prev => [newStaff, ...prev]);
        setModalOpen(false);
        toast.success(`Employee "${newStaff.name}" registered successfully!`);
      } catch (e: any) {
        toast.error('Failed to register employee: ' + (e.message || 'Error'));
      }
    }
  };

  useEffect(() => {
    async function loadWorkforce() {
      try {
        const res: any = await api.get('workforce');
        const list = Array.isArray(res) ? res : Array.isArray(res?.data) ? res.data : null;
        if (list) {
          const mapped = list.map((w: any) => ({
            id: w.id,
            name: w.name || w.fullName || 'Worker',
            role: w.role || w.position || 'Field Agronomist',
            department: w.department || 'Crop Management',
            contractType: w.contractType || 'Full-time',
            phone: w.phone || '+254 700 000000',
            email: w.email || 'worker@agrifamm.com',
            status: w.status || 'Active',
            certifications: w.certifications || ['Agrochemical Spraying Cert', 'First Aid'],
            emergencyContact: w.emergencyContact || 'Next of Kin',
            hourlyRate: w.hourlyRate || 18.5,
            dateHired: w.hiredDate ? new Date(w.hiredDate).toISOString().substring(0, 10) : '2024-01-15',
            idNumber: w.idNumber || `ID-${w.id.substring(0, 6)}`,
            assignedField: w.assignedField || 'Main Estate',
            avatarUrl: w.avatarUrl || null,
          }));
          setStaffList(mapped);
        }
      } catch (e) {
        console.warn('Backend fetch workforce failed, using client defaults:', e);
      }
    }
    loadWorkforce();
  }, []);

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
          onClick: handleOpenCreateStaffModal,
        }}
        secondaryActions={[
          {
            label: 'Export Payroll Report',
            icon: <Download size={16} />,
            onClick: () => toast.success('Exporting monthly payroll summary report to PDF...'),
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
            <div style={{ display: 'flex', gap: '10px', marginTop: '1rem' }}>
              <button
                onClick={() => { setDrawerOpen(false); handleOpenEditStaffModal(selectedRow); }}
                style={{ flex: 1, background: 'var(--color-primary)', color: 'white', border: 'none', padding: '8px 14px', borderRadius: '8px', fontWeight: 700, cursor: 'pointer' }}
              >
                Edit Personnel Credentials
              </button>
              <button
                onClick={() => setDeleteConfirmOpen(true)}
                style={{ background: 'rgba(239, 68, 68, 0.15)', color: '#EF4444', border: 'none', padding: '8px 14px', borderRadius: '8px', fontWeight: 700, cursor: 'pointer' }}
              >
                Terminate
              </button>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button onClick={() => setDrawerOpen(false)} style={{ padding: '6px 12px', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)', cursor: 'pointer', fontSize: '0.8rem' }}>
                Close
              </button>
              <button onClick={() => { setDrawerOpen(false); toast.success(`Task dispatch notification sent to ${selectedRow?.name}!`); }} style={{ padding: '6px 14px', borderRadius: '8px', background: 'var(--color-primary)', color: 'white', border: 'none', fontWeight: 700, cursor: 'pointer', fontSize: '0.8rem' }}>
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

      {/* CENTERED EDIT / REGISTER WORKFORCE PERSONNEL MODAL */}
      <ModalShell
        isOpen={isModalOpen}
        onClose={() => setModalOpen(false)}
        title={editingStaff ? `Edit Employee: ${editingStaff.name}` : "Register Farm Employee"}
        subtitle={editingStaff ? "Update role, contact info, and hourly pay rate credentials." : "Add agronomists, machine operators, or harvesters to active workforce roster."}
        footer={
          <>
            <button onClick={() => setModalOpen(false)} style={{ padding: '8px 16px', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)', cursor: 'pointer' }}>
              Cancel
            </button>
            <button onClick={handleSaveStaffSubmit} style={{ padding: '8px 18px', borderRadius: '8px', background: 'var(--color-primary)', color: 'white', border: 'none', fontWeight: 700, cursor: 'pointer' }}>
              {editingStaff ? 'Save Changes' : 'Register Personnel'}
            </button>
          </>
        }
      >
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <div>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px', display: 'block' }}>Full Name *</label>
            <input 
              type="text" 
              value={staffForm.name} 
              onChange={e => setStaffForm({ ...staffForm, name: e.target.value })}
              placeholder="e.g. Timothy Kiprop"
              style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)', fontSize: '0.875rem' }}
            />
          </div>

          <div>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px', display: 'block' }}>National ID #</label>
            <input 
              type="text" 
              value={staffForm.idNumber} 
              onChange={e => setStaffForm({ ...staffForm, idNumber: e.target.value })}
              placeholder="ID-994820"
              style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)', fontSize: '0.875rem' }}
            />
          </div>

          <div>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px', display: 'block' }}>Role / Position</label>
            <input 
              type="text" 
              value={staffForm.role} 
              onChange={e => setStaffForm({ ...staffForm, role: e.target.value })}
              placeholder="Tractor Operator / Agronomist"
              style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)', fontSize: '0.875rem' }}
            />
          </div>

          <div>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px', display: 'block' }}>Department</label>
            <input 
              type="text" 
              value={staffForm.department} 
              onChange={e => setStaffForm({ ...staffForm, department: e.target.value })}
              placeholder="Crop Management"
              style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)', fontSize: '0.875rem' }}
            />
          </div>

          <div>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px', display: 'block' }}>Phone Number</label>
            <input 
              type="text" 
              value={staffForm.phone} 
              onChange={e => setStaffForm({ ...staffForm, phone: e.target.value })}
              placeholder="+254 700 000000"
              style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)', fontSize: '0.875rem' }}
            />
          </div>

          <div>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px', display: 'block' }}>Hourly Pay Rate ($)</label>
            <input 
              type="number" 
              value={staffForm.hourlyRate} 
              onChange={e => setStaffForm({ ...staffForm, hourlyRate: parseFloat(e.target.value) || 0 })}
              placeholder="18.50"
              style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)', fontSize: '0.875rem' }}
            />
          </div>
        </div>
      </ModalShell>

      <ConfirmDialog
        isOpen={deleteConfirmOpen}
        onClose={() => setDeleteConfirmOpen(false)}
        onConfirm={() => {
          if (selectedRow) {
            setStaffList(prev => prev.filter(s => s.id !== selectedRow.id));
            setDrawerOpen(false);
            toast.success(`Worker ${selectedRow.name} terminated.`);
          }
        }}
        title="Terminate Personnel Record?"
        description="Are you sure you want to terminate this workforce personnel record?"
        confirmLabel="Terminate Record"
      />
    </div>
  );
}
