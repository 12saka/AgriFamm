'use client';

import React, { useState } from 'react';
import {
  Tractor,
  Download,
  Plus,
  Filter,
  Wrench,
  Fuel,
  ShieldAlert,
  TrendingDown,
  Image as ImageIcon
} from 'lucide-react';
import {
  KPICard,
  TabWorkspace,
  DataTable,
  DetailDrawer,
  StatusBadge,
  ModalForm,
  ProgressGauge
} from '@farmerp/ui';
import styles from './equipment.module.css';

// Mock Data
const MOCK_EQUIPMENT = Array.from({ length: 24 }).map((_, i) => ({
  id: `EQ-${1000 + i}`,
  name: i % 3 === 0 ? 'John Deere 8R' : i % 3 === 1 ? 'Case IH Axial-Flow' : 'Kubota M7',
  modelYear: 2020 + (i % 4),
  serialNumber: `SN-${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
  category: i % 4 === 0 ? 'Tractors' : i % 4 === 1 ? 'Harvesters' : i % 4 === 2 ? 'Sprayers' : 'Irrigation Pumps',
  status: i % 5 === 0 ? 'Service Due' : i % 7 === 0 ? 'Repair Needed' : i % 8 === 0 ? 'Idle' : 'Operational',
  currentHours: 1500 + i * 150,
  fuelLevel: 10 + (i % 10) * 10,
  assignedOperator: i % 2 === 0 ? 'John Smith' : 'Sarah Connor',
  gpsLocation: `Lat: ${40 + (i * 0.01)}, Lon: ${-90 - (i * 0.01)}`,
  lastService: '2023-11-10',
  insuranceExpiry: '2024-12-01'
}));

const COLUMNS = [
  { key: 'id', label: 'Equipment ID', sortable: true },
  { key: 'name', label: 'Asset Name', sortable: true },
  { key: 'category', label: 'Category', sortable: true },
  {
    key: 'status',
    label: 'Status',
    render: (val: string) => {
      let statusType: 'success' | 'warning' | 'error' | 'default' = 'default';
      if (val === 'Operational') statusType = 'success';
      if (val === 'Service Due') statusType = 'warning';
      if (val === 'Repair Needed') statusType = 'error';
      return <StatusBadge status={statusType} label={val} size="sm" withDot />;
    }
  },
  { key: 'currentHours', label: 'Hours', sortable: true },
  {
    key: 'fuelLevel',
    label: 'Fuel %',
    render: (val: number) => <ProgressGauge value={val} size="sm" showPercentage />
  },
  { key: 'assignedOperator', label: 'Operator' }
];

export default function EquipmentPage() {
  const [selectedRow, setSelectedRow] = useState<any | null>(null);
  const [isDrawerOpen, setDrawerOpen] = useState(false);
  const [isModalOpen, setModalOpen] = useState(false);

  const handleViewDetails = (row: any) => {
    setSelectedRow(row);
    setDrawerOpen(true);
  };

  const tabs = [
    {
      id: 'all',
      label: 'All Fleet Assets',
      icon: <Tractor size={18} />,
      badge: 34,
      content: (
        <DataTable
          columns={COLUMNS}
          data={MOCK_EQUIPMENT}
          searchable
          selectable
          pageSize={10}
          onViewDetails={handleViewDetails}
          expandedContent={(row) => (
            <div style={{ padding: '1rem', background: 'var(--bg-surface)' }}>
              <p><strong>Model/Year:</strong> {row.modelYear}</p>
              <p><strong>Serial #:</strong> {row.serialNumber}</p>
              <p><strong>Last Service:</strong> {row.lastService}</p>
              <p><strong>Insurance Expiry:</strong> {row.insuranceExpiry}</p>
              <p><strong>GPS Location:</strong> {row.gpsLocation}</p>
            </div>
          )}
        />
      )
    },
    {
      id: 'maintenance',
      label: 'Maintenance & Service',
      icon: <Wrench size={18} />,
      content: (
        <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          Service records and predictive maintenance calendar table.
        </div>
      )
    },
    {
      id: 'fuel',
      label: 'Fuel & Telemetry',
      icon: <Fuel size={18} />,
      content: (
        <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          Fuel consumption logs per machine, engine load telemetry, GPS tracking map view placeholder.
        </div>
      )
    },
    {
      id: 'insurance',
      label: 'Insurance & Warranties',
      icon: <ShieldAlert size={18} />,
      content: (
        <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          Asset insurance policies, warranty expiry tracking, claims history.
        </div>
      )
    },
    {
      id: 'depreciation',
      label: 'Depreciation & Valuation',
      icon: <TrendingDown size={18} />,
      content: (
        <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          Asset depreciation schedules, book value calculator.
        </div>
      )
    }
  ];

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Equipment & Fleet</h1>
          <p className={styles.subtitle}>Manage farm machinery, maintenance schedules, and telemetry data.</p>
        </div>
        <div className={styles.actions}>
          <button className={styles.actionBtn}>
            <Filter size={16} /> Filter
          </button>
          <button className={styles.actionBtn}>
            <Download size={16} /> Export PDF
          </button>
          <button className={`${styles.actionBtn} ${styles.primaryBtn}`} onClick={() => setModalOpen(true)}>
            <Plus size={16} /> Add New
          </button>
        </div>
      </header>

      <div className={styles.kpiGrid}>
        <KPICard
          title="Total Fleet Assets"
          value="34"
          icon={<Tractor size={20} />}
          trend={{ value: '+2', label: 'vs last year', isPositive: true }}
        />
        <KPICard
          title="Active Operational"
          value="28"
          icon={<Tractor size={20} />}
        />
        <KPICard
          title="In Maintenance / OOS"
          value="6"
          icon={<Wrench size={20} />}
          trend={{ value: '18%', label: 'of fleet', isPositive: false }}
        />
        <KPICard
          title="Total Fleet Value"
          value="$845,000"
          icon={<TrendingDown size={20} />}
        />
        <KPICard
          title="Monthly Fuel Cost"
          value="$12,400"
          icon={<Fuel size={20} />}
          trend={{ value: '-5%', label: 'vs last month', isPositive: true }}
        />
      </div>

      <TabWorkspace tabs={tabs} defaultTabId="all" />

      <DetailDrawer
        isOpen={isDrawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="Equipment Profile"
        footer={<button className={`${styles.actionBtn} ${styles.primaryBtn}`} style={{width:'100%', justifyContent:'center'}}>Schedule Service</button>}
      >
        {selectedRow && (
          <div className={styles.drawerContent}>
            <div className={styles.imagePlaceholder}>
              <ImageIcon size={48} />
              <span style={{marginLeft:'0.5rem'}}>Photo Preview</span>
            </div>
            
            <div className={styles.drawerRow}>
              <div className={styles.drawerSection}>
                <span className={styles.drawerLabel}>Asset Name</span>
                <span className={styles.drawerValue}>{selectedRow.name}</span>
              </div>
              <div className={styles.drawerSection}>
                <span className={styles.drawerLabel}>Equipment ID</span>
                <span className={styles.drawerValue}>{selectedRow.id}</span>
              </div>
            </div>

            <div className={styles.drawerRow}>
              <div className={styles.drawerSection}>
                <span className={styles.drawerLabel}>Model/Year</span>
                <span className={styles.drawerValue}>{selectedRow.modelYear}</span>
              </div>
              <div className={styles.drawerSection}>
                <span className={styles.drawerLabel}>Serial Number</span>
                <span className={styles.drawerValue}>{selectedRow.serialNumber}</span>
              </div>
            </div>

            <div className={styles.drawerRow}>
              <div className={styles.drawerSection}>
                <span className={styles.drawerLabel}>Status</span>
                <span className={styles.drawerValue}>{selectedRow.status}</span>
              </div>
              <div className={styles.drawerSection}>
                <span className={styles.drawerLabel}>Current Hours</span>
                <span className={styles.drawerValue}>{selectedRow.currentHours} h</span>
              </div>
            </div>

            <div className={styles.drawerSection}>
              <span className={styles.drawerLabel}>Assigned Operator</span>
              <span className={styles.drawerValue}>{selectedRow.assignedOperator}</span>
            </div>

            <div className={styles.drawerSection}>
              <span className={styles.drawerLabel}>GPS Location</span>
              <span className={styles.drawerValue}>{selectedRow.gpsLocation}</span>
            </div>
          </div>
        )}
      </DetailDrawer>

      <ModalForm
        isOpen={isModalOpen}
        onClose={() => setModalOpen(false)}
        title="Add New Equipment Asset"
        onSubmit={() => {
          setModalOpen(false);
          alert('Saved successfully!');
        }}
        submitLabel="Save Asset"
      >
        <p style={{marginBottom: '1rem', color: 'var(--text-secondary)'}}>Fill out the details below to add a new equipment asset to the fleet.</p>
        <div style={{display:'flex', flexDirection:'column', gap:'1rem'}}>
          <input type="text" placeholder="Asset Name (e.g. John Deere 8R)" style={{padding:'0.5rem', borderRadius:'0.375rem', border:'1px solid var(--border-subtle)'}} />
          <input type="text" placeholder="Equipment Category" style={{padding:'0.5rem', borderRadius:'0.375rem', border:'1px solid var(--border-subtle)'}} />
          <input type="text" placeholder="Model Year" style={{padding:'0.5rem', borderRadius:'0.375rem', border:'1px solid var(--border-subtle)'}} />
          <input type="text" placeholder="Serial Number" style={{padding:'0.5rem', borderRadius:'0.375rem', border:'1px solid var(--border-subtle)'}} />
        </div>
      </ModalForm>
    </div>
  );
}
