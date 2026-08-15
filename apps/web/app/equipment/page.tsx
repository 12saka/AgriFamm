'use client';

import React, { useState, useEffect } from 'react';
import { Tractor, Download, Plus, Wrench, Fuel, ShieldAlert, Trash2 } from 'lucide-react';
import { KPICard, TabWorkspace, DataTable, DetailDrawer, StatusBadge, ProgressGauge, useToast, Input } from '@farmerp/ui';
import { PageHeader, KpiGrid, PageToolbar, DataStateWrapper, CreateDrawer, ContextChips, SmartSelect, AutoField, AdvancedFields, ConfirmDialog, ModalShell } from '../../components/page';
import { api } from '../../services/api';
import styles from './equipment.module.css';

interface EquipmentItem {
  id: string;
  name: string;
  modelYear: number;
  serialNumber: string;
  category: string;
  status: string;
  currentHours: number;
  fuelLevel: number;
  assignedOperator: string;
  gpsLocation: string;
  lastService: string;
  insuranceExpiry: string;
  photoUrl: string | null;
}

const INITIAL_EQUIPMENT: EquipmentItem[] = Array.from({ length: 24 }).map((_, i) => ({
  id: `EQ-${1000 + i}`,
  name: i % 3 === 0 ? 'John Deere 8R Tractor' : i % 3 === 1 ? 'Case IH Axial-Flow Harvester' : 'Kubota M7 Utility Tractor',
  modelYear: 2020 + (i % 4),
  serialNumber: `SN-${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
  category: i % 4 === 0 ? 'Tractors' : i % 4 === 1 ? 'Harvesters' : i % 4 === 2 ? 'Sprayers' : 'Irrigation Pumps',
  status: i % 5 === 0 ? 'Service Due' : i % 7 === 0 ? 'Repair Needed' : i % 8 === 0 ? 'Idle' : 'Operational',
  currentHours: 1500 + i * 150,
  fuelLevel: 10 + (i % 10) * 10,
  assignedOperator: i % 2 === 0 ? 'John Smith' : 'Sarah Connor',
  gpsLocation: `0.5143° N, 35.2698° E (Sector ${i + 1})`,
  lastService: '2026-05-10',
  insuranceExpiry: '2027-12-01',
  photoUrl: null,
}));

export default function EquipmentPage() {
  const toast = useToast();
  const [fleetList, setFleetList] = useState<EquipmentItem[]>(INITIAL_EQUIPMENT);
  const [selectedRow, setSelectedRow] = useState<any | null>(null);
  const [isDrawerOpen, setDrawerOpen] = useState(false);
  const [isModalOpen, setModalOpen] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [drawerTab, setDrawerTab] = useState<'overview' | 'service' | 'fuel' | 'operator'>('overview');
  const [loading, setLoading] = useState(false);

  // Equipment Form State for Autopick & Clear
  const [editingEquipment, setEditingEquipment] = useState<EquipmentItem | null>(null);
  const [equipmentForm, setEquipmentForm] = useState({
    name: '',
    serialNumber: '',
    category: 'Tractors',
    status: 'Operational',
    currentHours: 1650,
    fuelLevel: 80,
    assignedOperator: 'John Smith',
    modelYear: 2024,
  });

  const handleOpenCreateEquipmentModal = () => {
    setEditingEquipment(null);
    setEquipmentForm({
      name: 'John Deere 8R Heavy Duty Tractor',
      serialNumber: `SN-${Math.floor(100000 + Math.random() * 900000)}`,
      category: 'Tractors',
      status: 'Operational',
      currentHours: 1650,
      fuelLevel: 85,
      assignedOperator: 'John Smith (Driver #1)',
      modelYear: 2024,
    });
    setModalOpen(true);
  };

  const handleOpenEditEquipmentModal = (eq: EquipmentItem) => {
    setEditingEquipment(eq);
    setEquipmentForm({
      name: eq.name,
      serialNumber: eq.serialNumber,
      category: eq.category,
      status: eq.status,
      currentHours: eq.currentHours,
      fuelLevel: eq.fuelLevel,
      assignedOperator: eq.assignedOperator,
      modelYear: eq.modelYear,
    });
    setModalOpen(true);
  };

  const handleSaveEquipmentSubmit = async () => {
    if (!equipmentForm.name.trim()) {
      toast.error('Asset Name is required.');
      return;
    }

    if (editingEquipment) {
      try {
        if (editingEquipment.id && !editingEquipment.id.startsWith('EQ-')) {
          await api.patch(`equipment/${editingEquipment.id}`, {
            name: equipmentForm.name,
            serialNumber: equipmentForm.serialNumber,
            type: equipmentForm.category,
            hoursUsed: Number(equipmentForm.currentHours) || 0,
            status: equipmentForm.status === 'Operational' ? 'AVAILABLE' : 'MAINTENANCE',
          });
        }

        const updatedEq: EquipmentItem = {
          ...editingEquipment,
          name: equipmentForm.name,
          serialNumber: equipmentForm.serialNumber,
          category: equipmentForm.category,
          status: equipmentForm.status,
          currentHours: Number(equipmentForm.currentHours) || 0,
          fuelLevel: Number(equipmentForm.fuelLevel) || 80,
          assignedOperator: equipmentForm.assignedOperator,
          modelYear: Number(equipmentForm.modelYear) || 2024,
        };

        setFleetList(prev => prev.map(e => (e.id === editingEquipment.id ? updatedEq : e)));
        if (selectedRow?.id === editingEquipment.id) setSelectedRow(updatedEq);
        setModalOpen(false);
        toast.success(`Equipment asset "${updatedEq.name}" updated successfully!`);
      } catch (e: any) {
        toast.error('Failed to update equipment: ' + (e.message || 'Error'));
      }
    } else {
      try {
        const created: any = await api.post('equipment', {
          name: equipmentForm.name,
          serialNumber: equipmentForm.serialNumber,
          type: equipmentForm.category,
          hoursUsed: Number(equipmentForm.currentHours) || 0,
          status: equipmentForm.status === 'Operational' ? 'AVAILABLE' : 'MAINTENANCE',
        });

        const newEq: EquipmentItem = {
          id: created?.id || `EQ-${Math.random().toString(36).substring(2, 7).toUpperCase()}`,
          name: equipmentForm.name,
          modelYear: Number(equipmentForm.modelYear) || 2024,
          serialNumber: equipmentForm.serialNumber,
          category: equipmentForm.category,
          status: equipmentForm.status,
          currentHours: Number(equipmentForm.currentHours) || 1650,
          fuelLevel: Number(equipmentForm.fuelLevel) || 80,
          assignedOperator: equipmentForm.assignedOperator,
          gpsLocation: 'Sector Alpha',
          lastService: new Date().toISOString().substring(0, 10),
          insuranceExpiry: '2027-12-01',
          photoUrl: null,
        };

        setFleetList(prev => [newEq, ...prev]);
        setModalOpen(false);
        toast.success(`Equipment asset "${newEq.name}" registered successfully!`);
      } catch (e: any) {
        toast.error('Failed to register equipment: ' + (e.message || 'Error'));
      }
    }
  };

  useEffect(() => {
    async function loadEquipment() {
      setLoading(true);
      try {
        const res: any = await api.get('equipment');
        const rawList = Array.isArray(res) ? res : Array.isArray(res?.data) ? res.data : null;
        if (rawList) {
          const mapped: EquipmentItem[] = rawList.map((eq: any) => ({
            id: eq.id,
            name: eq.name || 'Farm Equipment',
            modelYear: eq.modelYear || 2022,
            serialNumber: eq.serialNumber || `SN-${eq.id.substring(0, 8)}`,
            category: eq.category || eq.type || 'Tractors',
            status: eq.status === 'AVAILABLE' ? 'Operational' : eq.status === 'MAINTENANCE' ? 'Service Due' : 'Operational',
            currentHours: eq.hoursUsed || eq.currentHours || 1500,
            fuelLevel: eq.fuelLevel || 80,
            assignedOperator: eq.assignedOperator || 'Equipment Operator',
            gpsLocation: eq.gpsLocation || 'Farm Yard',
            lastService: eq.lastService ? new Date(eq.lastService).toISOString().substring(0, 10) : '2026-05-10',
            insuranceExpiry: '2027-12-01',
            photoUrl: eq.photoUrl || null,
          }));
          setFleetList(mapped);
        }
      } catch (e) {
        console.warn('Backend fetch equipment failed, displaying client defaults:', e);
      } finally {
        setLoading(false);
      }
    }
    loadEquipment();
  }, []);

  const filteredFleet = fleetList.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || item.id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCat = categoryFilter === 'All' || item.category === categoryFilter;
    return matchesSearch && matchesCat;
  });

  const handleViewDetails = (row: any) => {
    setSelectedRow(row);
    setDrawerOpen(true);
    setDrawerTab('overview');
  };

  const columns: any[] = [
    { id: 'id', label: 'Asset ID', accessor: (row: any) => row.id, sortable: true },
    { id: 'name', label: 'Machine / Vehicle Name', accessor: (row: any) => row.name, sortable: true },
    { id: 'category', label: 'Category', accessor: (row: any) => row.category, sortable: true },
    {
      id: 'status',
      label: 'Status',
      accessor: (row: any) => row.status,
      render: (val: string) => {
        let statusType: 'success' | 'warning' | 'danger' | 'neutral' = 'neutral';
        if (val === 'Operational') statusType = 'success';
        if (val === 'Service Due') statusType = 'warning';
        if (val === 'Repair Needed') statusType = 'danger';
        return <StatusBadge status={statusType} label={val} size="sm" withDot />;
      },
    },
    { id: 'currentHours', label: 'Engine Hours', accessor: (row: any) => `${row.currentHours} hrs`, sortable: true },
    {
      id: 'fuelLevel',
      label: 'Fuel Tank',
      accessor: (row: any) => row.fuelLevel,
      render: (val: number) => <ProgressGauge value={val} size="sm" showPercentage />,
    },
    { id: 'assignedOperator', label: 'Assigned Operator', accessor: (row: any) => row.assignedOperator },
  ];

  const mainTabs = [
    {
      id: 'all',
      label: 'All Active Fleet Assets',
      icon: <Tractor size={16} />,
      badge: filteredFleet.length,
      content: (
        <DataStateWrapper isEmpty={filteredFleet.length === 0} emptyTitle="No equipment assets found">
          <DataTable
            columns={columns}
            data={filteredFleet}
            searchable={false}
            onViewDetails={handleViewDetails}
            pageSize={10}
          />
        </DataStateWrapper>
      ),
    },
    {
      id: 'service',
      label: 'Service Due & Maintenance',
      icon: <Wrench size={16} />,
      badge: fleetList.filter(f => f.status === 'Service Due' || f.status === 'Repair Needed').length,
      content: (
        <DataTable
          columns={columns}
          data={fleetList.filter(f => f.status === 'Service Due' || f.status === 'Repair Needed')}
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
        title="Equipment & Fleet Registry"
        subtitle="Manage machinery telemetry, fuel logs, preventive service schedules, and operator assignments."
        primaryAction={{
          label: 'Add Equipment Asset',
          icon: <Plus size={16} />,
          onClick: handleOpenCreateEquipmentModal,
        }}
        secondaryActions={[
          {
            label: 'Export Fleet Logs',
            icon: <Download size={16} />,
            onClick: () => toast.success('Exporting fleet telemetry logs to PDF...'),
          },
        ]}
      />

      <KpiGrid columns={5}>
        <KPICard title="Total Assets" value={`${fleetList.length} Units`} icon={<Tractor size={20} />} trend={{ value: 2, label: 'New Added', isPositive: true }} />
        <KPICard title="Operational Fleet" value={`${fleetList.filter(f => f.status === 'Operational').length} Active`} icon={<Tractor size={20} />} trend={{ value: 92, label: 'Uptime %', isPositive: true }} />
        <KPICard title="Service Required" value={`${fleetList.filter(f => f.status === 'Service Due').length} Units`} icon={<Wrench size={20} />} trend={{ value: 1, label: 'Pending', isPositive: false }} />
        <KPICard title="Avg Fuel Level" value="68%" icon={<Fuel size={20} />} trend={{ value: 4, label: 'Refueled Today', isPositive: true }} />
        <KPICard title="Active Repairs" value={`${fleetList.filter(f => f.status === 'Repair Needed').length} Machines`} icon={<ShieldAlert size={20} />} trend={{ value: 0, label: 'No critical stops', isPositive: true }} />
      </KpiGrid>

      <PageToolbar
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder="Search machine name or serial #..."
        filters={[
          {
            id: 'category',
            label: 'Category',
            value: categoryFilter,
            onChange: setCategoryFilter,
            options: [
              { value: 'All', label: 'All Fleet Categories' },
              { value: 'Tractors', label: 'Tractors' },
              { value: 'Harvesters', label: 'Harvesters' },
              { value: 'Sprayers', label: 'Sprayers' },
              { value: 'Irrigation Pumps', label: 'Irrigation Pumps' },
            ],
          },
        ]}
      />

      <TabWorkspace tabs={mainTabs} />

      {/* RICH STRUCTURED DETAIL DRAWER */}
      <DetailDrawer
        isOpen={isDrawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={selectedRow ? selectedRow.name : 'Asset Detail Profile'}
        footer={
          <div style={{ display: 'flex', gap: '10px', width: '100%' }}>
            <button
              onClick={() => { setDrawerOpen(false); handleOpenEditEquipmentModal(selectedRow); }}
              style={{ flex: 1, background: 'var(--color-primary)', color: 'white', border: 'none', padding: '8px 14px', borderRadius: '8px', fontWeight: 700, cursor: 'pointer' }}
            >
              Edit Asset Credentials
            </button>
            <button
              onClick={() => setDeleteConfirmOpen(true)}
              style={{ background: 'rgba(239, 68, 68, 0.15)', color: '#EF4444', border: 'none', padding: '8px 14px', borderRadius: '8px', fontWeight: 700, cursor: 'pointer' }}
            >
              Retire Asset
            </button>
          </div>
        }
      >
        {selectedRow && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {/* Header Card */}
            <div style={{ background: 'var(--bg-base)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--border-subtle)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>ID: {selectedRow.id}</span>
                <StatusBadge status={selectedRow.status === 'Operational' ? 'success' : selectedRow.status === 'Service Due' ? 'warning' : 'danger'} label={selectedRow.status} />
              </div>
              <h3 style={{ margin: '0 0 4px 0', fontSize: '1.15rem', color: 'var(--text-primary)', fontWeight: 800 }}>{selectedRow.name}</h3>
              <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{selectedRow.category} • Serial {selectedRow.serialNumber}</p>
            </div>

            {/* KPI 2x2 Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <div style={{ background: 'var(--bg-surface)', padding: '0.85rem', borderRadius: '10px', border: '1px solid var(--border-subtle)' }}>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Engine Hours</span>
                <strong style={{ display: 'block', fontSize: '1.1rem', color: 'var(--text-primary)', marginTop: '2px' }}>{selectedRow.currentHours} hrs</strong>
              </div>
              <div style={{ background: 'var(--bg-surface)', padding: '0.85rem', borderRadius: '10px', border: '1px solid var(--border-subtle)' }}>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Fuel Level</span>
                <strong style={{ display: 'block', fontSize: '1.1rem', color: 'var(--color-primary-light)', marginTop: '2px' }}>{selectedRow.fuelLevel}% Tank</strong>
              </div>
              <div style={{ background: 'var(--bg-surface)', padding: '0.85rem', borderRadius: '10px', border: '1px solid var(--border-subtle)' }}>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Last Service Date</span>
                <strong style={{ display: 'block', fontSize: '0.95rem', color: 'var(--text-primary)', marginTop: '2px' }}>{selectedRow.lastService}</strong>
              </div>
              <div style={{ background: 'var(--bg-surface)', padding: '0.85rem', borderRadius: '10px', border: '1px solid var(--border-subtle)' }}>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Assigned Operator</span>
                <strong style={{ display: 'block', fontSize: '0.95rem', color: 'var(--text-primary)', marginTop: '2px' }}>{selectedRow.assignedOperator}</strong>
              </div>
            </div>

            {/* Drawer Sub-Tabs */}
            <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '8px' }}>
              {(['overview', 'service', 'fuel', 'operator'] as const).map(tab => (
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
                  <span style={{ color: 'var(--text-muted)' }}>Model Year:</span>
                  <strong style={{ color: 'var(--text-primary)' }}>{selectedRow.modelYear}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--border-subtle)' }}>
                  <span style={{ color: 'var(--text-muted)' }}>GPS Coordinates:</span>
                  <strong style={{ color: 'var(--text-primary)' }}>{selectedRow.gpsLocation}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--border-subtle)' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Insurance Expiry:</span>
                  <strong style={{ color: 'var(--color-primary-light)' }}>{selectedRow.insuranceExpiry}</strong>
                </div>
              </div>
            )}

            {drawerTab === 'service' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>PREVENTIVE MAINTENANCE LOG</span>
                {[
                  { date: '2026-05-10', desc: '500-Hour Hydraulic Oil & Filter Replacement', mech: 'Eldoret AgriTech Workshop' },
                  { date: '2026-02-14', desc: 'Tire Pressure & Field GPS Calibration', mech: 'In-House Fleet Mechanic' },
                ].map((s, idx) => (
                  <div key={idx} style={{ background: 'var(--bg-base)', padding: '10px', borderRadius: '8px', borderLeft: '3px solid var(--color-primary)', fontSize: '0.8rem' }}>
                    <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{s.desc}</div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '2px' }}>{s.date} • Mechanic: {s.mech}</div>
                  </div>
                ))}
              </div>
            )}

            {drawerTab === 'fuel' && (
              <div style={{ background: 'var(--bg-base)', padding: '1rem', borderRadius: '10px', border: '1px solid var(--border-subtle)', fontSize: '0.85rem' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>FUEL TELEMETRY LOG</span>
                <p style={{ margin: '6px 0', color: 'var(--text-primary)' }}>Average Consumption: <strong>14.2 L / hour</strong></p>
                <p style={{ margin: '0 0 10px 0', color: 'var(--text-muted)', fontSize: '0.8rem' }}>Last Refueled: 45 Liters Diesel (Yesterday 04:00 PM)</p>
              </div>
            )}

            {drawerTab === 'operator' && (
              <div style={{ background: 'var(--bg-base)', padding: '1rem', borderRadius: '10px', border: '1px solid var(--border-subtle)', fontSize: '0.85rem' }}>
                <strong style={{ color: 'var(--text-primary)', display: 'block' }}>Primary Operator: {selectedRow.assignedOperator}</strong>
                <p style={{ margin: '4px 0 0 0', color: 'var(--text-muted)', fontSize: '0.8rem' }}>Certified Heavy Machine Operator (License KE-9941)</p>
              </div>
            )}
          </div>
        )}
      </DetailDrawer>

      {/* CENTERED EDIT / REGISTER EQUIPMENT ASSET MODAL */}
      <ModalShell
        isOpen={isModalOpen}
        onClose={() => setModalOpen(false)}
        title={editingEquipment ? `Edit Equipment: ${editingEquipment.name}` : "Register Equipment Asset"}
        subtitle={editingEquipment ? "Update machine telemetry, serial number, and assigned operator." : "Add tractors, harvesters, seeders, or irrigation pumps to active fleet tracking."}
        footer={
          <>
            <button onClick={() => setModalOpen(false)} className={styles.cancelBtn}>
              Cancel
            </button>
            <button onClick={handleSaveEquipmentSubmit} className={styles.saveBtn}>
              {editingEquipment ? 'Save Changes' : 'Register Asset'}
            </button>
          </>
        }
      >
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <div>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px', display: 'block' }}>Asset / Machine Name *</label>
            <input 
              type="text" 
              value={equipmentForm.name} 
              onChange={e => setEquipmentForm({ ...equipmentForm, name: e.target.value })}
              placeholder="e.g. John Deere 8R Tractor #T-04"
              style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)', fontSize: '0.875rem' }}
            />
          </div>

          <div>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px', display: 'block' }}>Serial Number / VIN</label>
            <input 
              type="text" 
              value={equipmentForm.serialNumber} 
              onChange={e => setEquipmentForm({ ...equipmentForm, serialNumber: e.target.value })}
              placeholder="e.g. SN-8849201"
              style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)', fontSize: '0.875rem' }}
            />
          </div>

          <div>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px', display: 'block' }}>Category *</label>
            <select 
              value={equipmentForm.category} 
              onChange={e => setEquipmentForm({ ...equipmentForm, category: e.target.value })}
              style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)', fontSize: '0.875rem' }}
            >
              <option value="Tractors">Tractors & Heavy Tillage</option>
              <option value="Harvesters">Combine Harvesters & Pickers</option>
              <option value="Sprayers">Sprayers & Agrochemical Units</option>
              <option value="Irrigation Pumps">Irrigation Pumps & Motors</option>
            </select>
          </div>

          <div>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px', display: 'block' }}>Operational Status</label>
            <select 
              value={equipmentForm.status} 
              onChange={e => setEquipmentForm({ ...equipmentForm, status: e.target.value })}
              style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)', fontSize: '0.875rem' }}
            >
              <option value="Operational">Operational</option>
              <option value="Service Due">Service Due</option>
              <option value="Repair Needed">Repair Needed</option>
              <option value="Idle">Idle</option>
            </select>
          </div>

          <div>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px', display: 'block' }}>Assigned Operator</label>
            <input 
              type="text" 
              value={equipmentForm.assignedOperator} 
              onChange={e => setEquipmentForm({ ...equipmentForm, assignedOperator: e.target.value })}
              placeholder="e.g. John Smith (Driver #1)"
              style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)', fontSize: '0.875rem' }}
            />
          </div>

          <div>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px', display: 'block' }}>Engine Hours (hrs)</label>
            <input 
              type="number" 
              value={equipmentForm.currentHours} 
              onChange={e => setEquipmentForm({ ...equipmentForm, currentHours: parseFloat(e.target.value) || 0 })}
              placeholder="1650"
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
            setFleetList(prev => prev.filter(f => f.id !== selectedRow.id));
            setDrawerOpen(false);
            toast.success(`Asset ${selectedRow.name} retired.`);
          }
        }}
        title="Retire Equipment Asset?"
        description="Are you sure you want to retire this equipment asset from active operational tracking?"
        confirmLabel="Retire Asset"
      />
    </div>
  );
}
