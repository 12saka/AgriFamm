'use client';

import React, { useState } from 'react';
import { Tractor, Download, Plus, Wrench, Fuel, ShieldAlert, TrendingDown, Clock, Camera, Trash2, Calendar, User, FileText, CheckCircle2 } from 'lucide-react';
import { KPICard, TabWorkspace, DataTable, DetailDrawer, StatusBadge, ModalForm, ProgressGauge, Input } from '@farmerp/ui';
import { PageHeader, KpiGrid, PageToolbar, DataStateWrapper, ConfirmDialog, CreateDrawer, ContextChips, SmartSelect, AutoField, AdvancedFields } from '../../components/page';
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
  const [fleetList, setFleetList] = useState(INITIAL_EQUIPMENT);
  const [selectedRow, setSelectedRow] = useState<any | null>(null);
  const [isDrawerOpen, setDrawerOpen] = useState(false);
  const [isModalOpen, setModalOpen] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [drawerTab, setDrawerTab] = useState<'overview' | 'service' | 'fuel' | 'operator'>('overview');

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
          label: 'Register New Asset',
          icon: <Plus size={16} />,
          onClick: () => setModalOpen(true),
        }}
        secondaryActions={[
          {
            label: 'Export Fleet Logs',
            icon: <Download size={16} />,
            onClick: () => alert('Exporting fleet logs...'),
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
          <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
            <button
              onClick={() => setDeleteConfirmOpen(true)}
              style={{ background: 'rgba(239, 68, 68, 0.15)', color: '#EF4444', border: '1px solid rgba(239, 68, 68, 0.3)', padding: '6px 12px', borderRadius: '8px', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
            >
              <Trash2 size={14} /> Retire Asset
            </button>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button onClick={() => setDrawerOpen(false)} style={{ padding: '6px 12px', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)', cursor: 'pointer', fontSize: '0.8rem' }}>
                Close
              </button>
              <button onClick={() => alert('Log Maintenance recorded')} style={{ padding: '6px 14px', borderRadius: '8px', background: 'var(--color-primary)', color: 'white', border: 'none', fontWeight: 700, cursor: 'pointer', fontSize: '0.8rem' }}>
                Schedule Service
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

      {/* CONTEXT-AWARE SMART CREATE DRAWER */}
      <CreateDrawer
        isOpen={isModalOpen}
        onClose={() => setModalOpen(false)}
        title="Register Equipment Asset"
        subtitle="Add tractors, harvesters, seeders, or irrigation pumps to active fleet tracking."
        onSubmit={() => {
          setModalOpen(false);
          alert('Equipment asset registered with context auto-fill!');
        }}
        submitLabel="Register Asset"
      >
        <ContextChips
          items={[
            { label: 'Farm Estate', value: 'Malibu HQ Estate' },
            { label: 'Fleet Hub', value: 'Central Machinery Shed 1' },
            { label: 'Registered By', value: 'Timothy K. (Owner)' },
          ]}
        />

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <Input id="eq-name" label="Asset / Machine Name" placeholder="e.g. John Deere 8R Tractor #T-04" />
          <Input id="eq-op" label="Assigned Heavy Operator" placeholder="e.g. John Smith (Driver #1)" />
        </div>

        <SmartSelect
          id="eq-cat-select"
          label="Equipment Category"
          value="Tractors"
          onChange={() => {}}
          options={[
            { value: 'Tractors', label: 'Tractors & Heavy Tillage', metaText: 'Diesel 240 HP' },
            { value: 'Harvesters', label: 'Combine Harvesters & Pickers', metaText: 'Grain header' },
            { value: 'Implements', label: 'Ploughs, Disc Harrows & Seeders', metaText: '3-Point Hitch' },
            { value: 'Irrigation', label: 'Mobile Pumps & Hose Reels', metaText: '42 kWh Engine' },
          ]}
        />

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <AutoField label="Initial Engine Hours" value="1,650 hrs" highlight />
          <AutoField label="Service Interval Target" value="Every 250 Engine Hours" />
        </div>

        <AdvancedFields title="Serial Number, Fuel Capacity & Overrides">
          <Input id="eq-serial" label="Serial Number / VIN" placeholder="e.g. SN-8849201" />
          <Input id="eq-year" label="Model Manufacture Year" placeholder="2024" />
          <Input id="eq-fuel" label="Fuel Tank Capacity (Liters)" placeholder="350 Liters" />
        </AdvancedFields>
      </CreateDrawer>

      <ConfirmDialog
        isOpen={deleteConfirmOpen}
        onClose={() => setDeleteConfirmOpen(false)}
        onConfirm={() => {
          if (selectedRow) {
            setFleetList(prev => prev.filter(f => f.id !== selectedRow.id));
            setDrawerOpen(false);
            alert(`Asset ${selectedRow.name} retired.`);
          }
        }}
        title="Retire Equipment Asset?"
        description="Are you sure you want to retire this equipment asset from active operational tracking?"
        confirmLabel="Retire Asset"
      />
    </div>
  );
}
