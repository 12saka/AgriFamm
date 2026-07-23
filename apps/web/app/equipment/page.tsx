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
  Image as ImageIcon,
  Camera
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

// Initial Mock Data
const INITIAL_EQUIPMENT = Array.from({ length: 24 }).map((_, i) => ({
  id: `EQ-${1000 + i}`,
  name: i % 3 === 0 ? 'John Deere 8R Tractor' : i % 3 === 1 ? 'Case IH Axial-Flow Harvester' : 'Kubota M7 Utility Tractor',
  modelYear: 2020 + (i % 4),
  serialNumber: `SN-${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
  category: i % 4 === 0 ? 'Tractors' : i % 4 === 1 ? 'Harvesters' : i % 4 === 2 ? 'Sprayers' : 'Irrigation Pumps',
  status: i % 5 === 0 ? 'Service Due' : i % 7 === 0 ? 'Repair Needed' : i % 8 === 0 ? 'Idle' : 'Operational',
  currentHours: 1500 + i * 150,
  fuelLevel: 10 + (i % 10) * 10,
  assignedOperator: i % 2 === 0 ? 'John Smith' : 'Sarah Connor',
  gpsLocation: `Lat: ${40 + (i * 0.01)}, Lon: ${-90 - (i * 0.01)}`,
  lastService: '2025-11-10',
  insuranceExpiry: '2026-12-01',
  photoUrl: null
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
  const [fleetList, setFleetList] = useState(INITIAL_EQUIPMENT);
  const [selectedRow, setSelectedRow] = useState<any | null>(null);
  const [isDrawerOpen, setDrawerOpen] = useState(false);
  const [isModalOpen, setModalOpen] = useState(false);

  // Form State
  const [newAsset, setNewAsset] = useState({
    name: '',
    category: 'Tractors',
    modelYear: '2024',
    serialNumber: '',
    currentHours: '120',
    fuelLevel: '85',
    assignedOperator: 'John Smith',
    insuranceExpiry: '2026-12-31',
    photoUrl: null as string | null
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
        setNewAsset(prev => ({ ...prev, photoUrl: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveAsset = () => {
    if (!newAsset.name) {
      alert('Please enter equipment asset name');
      return;
    }
    const created = {
      id: `EQ-${1000 + fleetList.length}`,
      name: newAsset.name,
      modelYear: parseInt(newAsset.modelYear) || 2024,
      serialNumber: newAsset.serialNumber || `SN-${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
      category: newAsset.category,
      status: 'Operational',
      currentHours: parseInt(newAsset.currentHours) || 0,
      fuelLevel: parseInt(newAsset.fuelLevel) || 100,
      assignedOperator: newAsset.assignedOperator,
      gpsLocation: 'Lat: -0.283, Lon: 36.066 (North Sector)',
      lastService: new Date().toISOString().split('T')[0],
      insuranceExpiry: newAsset.insuranceExpiry,
      photoUrl: newAsset.photoUrl
    };
    setFleetList([created, ...fleetList]);
    setModalOpen(false);
    alert(`Asset ${newAsset.name} added to fleet registry!`);
    setNewAsset({
      name: '',
      category: 'Tractors',
      modelYear: '2024',
      serialNumber: '',
      currentHours: '120',
      fuelLevel: '85',
      assignedOperator: 'John Smith',
      insuranceExpiry: '2026-12-31',
      photoUrl: null
    });
  };

  const tabs = [
    {
      id: 'all',
      label: 'All Fleet Assets',
      icon: <Tractor size={18} />,
      badge: fleetList.length,
      content: (
        <DataTable
          columns={COLUMNS}
          data={fleetList}
          searchable
          selectable
          pageSize={10}
          onViewDetails={handleViewDetails}
          expandedContent={(row) => (
            <div style={{ padding: '1rem', background: 'var(--bg-surface)', borderRadius: '8px', border: '1px solid var(--border-subtle)' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.75rem', fontSize: '0.875rem' }}>
                <p><strong>Model Year:</strong> {row.modelYear}</p>
                <p><strong>Serial #:</strong> {row.serialNumber}</p>
                <p><strong>Last Service:</strong> {row.lastService}</p>
                <p><strong>Insurance Expiry:</strong> {row.insuranceExpiry}</p>
                <p><strong>GPS Location:</strong> {row.gpsLocation}</p>
              </div>
            </div>
          )}
        />
      )
    },
    {
      id: 'maintenance',
      label: 'Maintenance & Service Log',
      icon: <Wrench size={18} />,
      content: (
        <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          Work Orders, Oil change schedules, and technician service logs.
        </div>
      )
    },
    {
      id: 'fuel',
      label: 'Fuel & Telemetry',
      icon: <Fuel size={18} />,
      content: (
        <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          Fuel consumption logs per machine, engine load telemetry, GPS tracking.
        </div>
      )
    }
  ];

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Equipment & Fleet Assets</h1>
          <p className={styles.subtitle}>Track farm machinery, maintenance schedules, and fuel utilization.</p>
        </div>
        <div className={styles.actions}>
          <button className={styles.actionBtn}>
            <Filter size={16} /> Filter
          </button>
          <button className={styles.actionBtn}>
            <Download size={16} /> Export CSV
          </button>
          <button className={`${styles.actionBtn} ${styles.primaryBtn}`} onClick={() => setModalOpen(true)}>
            <Plus size={16} /> Add Equipment Asset
          </button>
        </div>
      </header>

      <div className={styles.kpiGrid}>
        <KPICard
          title="Total Fleet Assets"
          value={fleetList.length}
          icon={<Tractor size={20} />}
        />
        <KPICard
          title="Operational Units"
          value={fleetList.filter(e => e.status === 'Operational').length}
          icon={<Tractor size={20} />}
        />
        <KPICard
          title="In Maintenance"
          value={fleetList.filter(e => e.status === 'Service Due' || e.status === 'Repair Needed').length}
          icon={<Wrench size={20} />}
        />
        <KPICard
          title="Fleet Value"
          value="$845,000"
          icon={<Download size={20} />}
        />
        <KPICard
          title="Monthly Fuel"
          value="$12,400"
          icon={<Fuel size={20} />}
          trend={{ value: '-4%', isPositive: true }}
        />
      </div>

      <TabWorkspace tabs={tabs} defaultTabId="all" />

      <DetailDrawer
        isOpen={isDrawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="Equipment Profile Card"
        footer={<button className={`${styles.actionBtn} ${styles.primaryBtn}`} style={{width:'100%', justifyContent:'center'}}>Schedule Maintenance</button>}
      >
        {selectedRow && (
          <div className={styles.drawerContent}>
            <div className={styles.imagePlaceholder} style={{ background: 'var(--bg-active)', overflow: 'hidden', height: '140px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {selectedRow.photoUrl ? (
                <img src={selectedRow.photoUrl} alt="Asset" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <Tractor size={48} style={{ color: 'var(--color-primary)' }} />
              )}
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
                <span className={styles.drawerLabel}>Category</span>
                <span className={styles.drawerValue}>{selectedRow.category}</span>
              </div>
              <div className={styles.drawerSection}>
                <span className={styles.drawerLabel}>Model Year</span>
                <span className={styles.drawerValue}>{selectedRow.modelYear}</span>
              </div>
            </div>

            <div className={styles.drawerRow}>
              <div className={styles.drawerSection}>
                <span className={styles.drawerLabel}>Serial Number</span>
                <span className={styles.drawerValue}>{selectedRow.serialNumber}</span>
              </div>
              <div className={styles.drawerSection}>
                <span className={styles.drawerLabel}>Current Operating Hours</span>
                <span className={styles.drawerValue}>{selectedRow.currentHours} hrs</span>
              </div>
            </div>

            <div className={styles.drawerRow}>
              <div className={styles.drawerSection}>
                <span className={styles.drawerLabel}>Assigned Operator</span>
                <span className={styles.drawerValue}>{selectedRow.assignedOperator}</span>
              </div>
              <div className={styles.drawerSection}>
                <span className={styles.drawerLabel}>Insurance Expiry</span>
                <span className={styles.drawerValue}>{selectedRow.insuranceExpiry}</span>
              </div>
            </div>

            <div className={styles.drawerSection}>
              <span className={styles.drawerLabel}>GPS Telemetry Location</span>
              <span className={styles.drawerValue}>{selectedRow.gpsLocation}</span>
            </div>
          </div>
        )}
      </DetailDrawer>

      <ModalForm
        isOpen={isModalOpen}
        onClose={() => setModalOpen(false)}
        title="Add New Equipment Asset"
        onSubmit={handleSaveAsset}
        submitLabel="Register Fleet Asset"
      >
        <p style={{marginBottom: '1rem', color: 'var(--text-secondary)', fontSize: '0.875rem'}}>
          Fill out complete asset onboarding credentials to add equipment to your fleet registry.
        </p>

        <div style={{display:'flex', flexDirection:'column', gap:'1rem', maxHeight: '60vh', overflowY: 'auto', paddingRight: '4px'}}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ width: '56px', height: '56px', borderRadius: '12px', background: 'var(--bg-active)', border: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
              {newAsset.photoUrl ? (
                <img src={newAsset.photoUrl} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <Tractor size={24} style={{ color: 'var(--text-muted)' }} />
              )}
            </div>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '6px 12px', background: 'var(--bg-base)', border: '1px solid var(--border-subtle)', borderRadius: '6px', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600 }}>
              <Camera size={14} /> Upload Machinery Photo
              <input type="file" accept="image/*" onChange={handlePhotoUpload} style={{ display: 'none' }} />
            </label>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <div>
              <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>Asset Name *</label>
              <input 
                type="text" 
                placeholder="e.g. John Deere 8R Tractor" 
                value={newAsset.name} 
                onChange={(e) => setNewAsset({...newAsset, name: e.target.value})}
                style={{width: '100%', padding:'0.6rem', borderRadius:'6px', border:'1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)'}} 
              />
            </div>
            <div>
              <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>Equipment Category</label>
              <select 
                value={newAsset.category} 
                onChange={(e) => setNewAsset({...newAsset, category: e.target.value})}
                style={{width: '100%', padding:'0.6rem', borderRadius:'6px', border:'1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)'}}
              >
                <option>Tractors</option>
                <option>Harvesters</option>
                <option>Sprayers</option>
                <option>Irrigation Pumps</option>
                <option>Drones</option>
                <option>Trailers</option>
                <option>Vehicles</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <div>
              <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>Model Year</label>
              <input 
                type="text" 
                placeholder="2024" 
                value={newAsset.modelYear} 
                onChange={(e) => setNewAsset({...newAsset, modelYear: e.target.value})}
                style={{width: '100%', padding:'0.6rem', borderRadius:'6px', border:'1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)'}} 
              />
            </div>
            <div>
              <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>Serial Number / VIN</label>
              <input 
                type="text" 
                placeholder="SN-984021A" 
                value={newAsset.serialNumber} 
                onChange={(e) => setNewAsset({...newAsset, serialNumber: e.target.value})}
                style={{width: '100%', padding:'0.6rem', borderRadius:'6px', border:'1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)'}} 
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <div>
              <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>Operating Hours</label>
              <input 
                type="number" 
                placeholder="120" 
                value={newAsset.currentHours} 
                onChange={(e) => setNewAsset({...newAsset, currentHours: e.target.value})}
                style={{width: '100%', padding:'0.6rem', borderRadius:'6px', border:'1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)'}} 
              />
            </div>
            <div>
              <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>Fuel Tank Level (%)</label>
              <input 
                type="number" 
                placeholder="85" 
                value={newAsset.fuelLevel} 
                onChange={(e) => setNewAsset({...newAsset, fuelLevel: e.target.value})}
                style={{width: '100%', padding:'0.6rem', borderRadius:'6px', border:'1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)'}} 
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <div>
              <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>Assigned Operator</label>
              <input 
                type="text" 
                placeholder="e.g. John Smith" 
                value={newAsset.assignedOperator} 
                onChange={(e) => setNewAsset({...newAsset, assignedOperator: e.target.value})}
                style={{width: '100%', padding:'0.6rem', borderRadius:'6px', border:'1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)'}} 
              />
            </div>
            <div>
              <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>Insurance Expiry Date</label>
              <input 
                type="date" 
                value={newAsset.insuranceExpiry} 
                onChange={(e) => setNewAsset({...newAsset, insuranceExpiry: e.target.value})}
                style={{width: '100%', padding:'0.6rem', borderRadius:'6px', border:'1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)'}} 
              />
            </div>
          </div>
        </div>
      </ModalForm>
    </div>
  );
}
