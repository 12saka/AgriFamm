'use client';

import React, { useState, useEffect } from 'react';
import { Download, Plus, Filter, Database, Warehouse, AlertTriangle, Droplets, Thermometer, Box } from 'lucide-react';
import { KPICard, TabWorkspace, DataTable, DetailDrawer, StatusBadge, ProgressGauge, ModalForm, useToast } from '@farmerp/ui';
import { PageHeader, KpiGrid, ModalShell } from '../../components/page';
import { api } from '../../services/api';
import styles from './storage.module.css';

// Mock Data Generator
const generateStorageData = () => {
  const types = ['Silo', 'Cold Room', 'Warehouse', 'Seed Vault'];
  const commodities = ['Maize', 'Wheat', 'Apples', 'Dairy', 'Fertilizer', 'Grain', 'Soybeans'];
  const grades = ['Grade A', 'Grade B', 'Premium', 'Standard'];
  const statuses = ['Active', 'Maintenance', 'Fumigating', 'Empty'];

  return Array.from({ length: 25 }, (_, i) => ({
    id: `STG-${100 + i}`,
    unitType: types[i % types.length],
    commodity: commodities[i % commodities.length],
    qty: Math.floor(Math.random() * 5000),
    moisture: (Math.random() * 15 + 5).toFixed(1),
    grade: grades[i % grades.length],
    duration: `${Math.floor(Math.random() * 60) + 1} days`,
    shelfLife: `${Math.floor(Math.random() * 180) + 30} days`,
    status: statuses[i % statuses.length],
    pestRisk: Math.random() > 0.8 ? 'High' : 'Low',
    manager: `Manager ${i % 5 + 1}`
  }));
};

const mockStorageData = generateStorageData();

const MOCK_MOVEMENTS = [
  { id: 'LOG-001', date: '2026-08-01 10:15', type: 'Unloading', commodity: 'Maize Grade A', qty: '45.0 MT', vehicle: 'KCB-994L (Scania Tipper)', operator: 'Timothy K.' },
  { id: 'LOG-002', date: '2026-08-01 14:30', type: 'Loading', commodity: 'Wheat Premium', qty: '28.0 MT', vehicle: 'KCF-102M (Volvo FH)', operator: 'Grace O.' },
  { id: 'LOG-003', date: '2026-07-30 09:00', type: 'Unloading', commodity: 'French Beans', qty: '12.5 MT', vehicle: 'KDE-441P (Isuzu Cold)', operator: 'Timothy K.' },
];

const MOCK_TELEMETRY_ALERTS = [
  { id: 'ALT-101', sensor: 'Cold Room 1 Temp Sensor', reading: '6.8°C (Threshold: 4.0°C)', severity: 'Warning', status: 'Active', time: '12 mins ago' },
  { id: 'ALT-102', sensor: 'Silo A1 Moisture Probe #2', reading: '14.8% (Threshold: 13.5%)', severity: 'Critical', status: 'Active', time: '1 hour ago' },
];

export default function StoragePage() {
  const toast = useToast();
  const [storageItems, setStorageItems] = useState<any[]>(mockStorageData);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [modalOpen, setModalOpen] = useState(false);

  // Storage Form State for Autopick & Clear
  const [editingUnit, setEditingUnit] = useState<any | null>(null);
  const [storageForm, setStorageForm] = useState({
    unitType: 'Silo',
    commodity: 'Maize',
    qty: 500,
    moisture: '12.4',
    grade: 'Grade A',
    status: 'Active',
    manager: 'Warehouse Supervisor',
  });

  const handleOpenCreateStorageModal = () => {
    setEditingUnit(null);
    setStorageForm({
      unitType: 'Silo',
      commodity: 'Maize',
      qty: 500,
      moisture: '12.4',
      grade: 'Grade A',
      status: 'Active',
      manager: 'Warehouse Supervisor',
    });
    setModalOpen(true);
  };

  const handleOpenEditStorageModal = (item: any) => {
    setEditingUnit(item);
    setStorageForm({
      unitType: item.unitType,
      commodity: item.commodity,
      qty: item.qty,
      moisture: item.moisture,
      grade: item.grade,
      status: item.status,
      manager: item.manager,
    });
    setModalOpen(true);
  };

  const handleSaveStorageSubmit = async () => {
    if (!storageForm.commodity.trim()) {
      toast.error('Commodity Name is required.');
      return;
    }

    if (editingUnit) {
      try {
        if (editingUnit.id && !editingUnit.id.startsWith('STG-')) {
          await api.patch(`storage/${editingUnit.id}`, {
            type: storageForm.unitType,
            name: storageForm.commodity,
            capacity: Number(storageForm.qty) || 0,
            status: storageForm.status,
          });
        }

        const updatedUnit = {
          ...editingUnit,
          unitType: storageForm.unitType,
          commodity: storageForm.commodity,
          qty: Number(storageForm.qty) || 0,
          moisture: storageForm.moisture,
          grade: storageForm.grade,
          status: storageForm.status,
          manager: storageForm.manager,
        };

        setStorageItems(prev => prev.map(s => (s.id === editingUnit.id ? updatedUnit : s)));
        if (selectedItem?.id === editingUnit.id) setSelectedItem(updatedUnit);
        setModalOpen(false);
        toast.success(`Storage unit "${updatedUnit.commodity}" updated successfully!`);
      } catch (e: any) {
        toast.error('Failed to update storage unit: ' + (e.message || 'Error'));
      }
    } else {
      try {
        const created: any = await api.post('storage', {
          type: storageForm.unitType,
          name: storageForm.commodity,
          capacity: Number(storageForm.qty) || 0,
          status: storageForm.status,
        });

        const newUnit = {
          id: created?.id || `STG-${Math.floor(100 + Math.random() * 900)}`,
          unitType: storageForm.unitType,
          commodity: storageForm.commodity,
          qty: Number(storageForm.qty) || 0,
          moisture: storageForm.moisture,
          grade: storageForm.grade,
          duration: '1 day',
          shelfLife: '180 days',
          status: storageForm.status,
          pestRisk: 'Low',
          manager: storageForm.manager,
        };

        setStorageItems(prev => [newUnit, ...prev]);
        setModalOpen(false);
        toast.success(`New storage unit "${newUnit.commodity}" registered successfully!`);
      } catch (e: any) {
        toast.error('Failed to register storage unit: ' + (e.message || 'Error'));
      }
    }
  };

  useEffect(() => {
    async function loadStorage() {
      try {
        const res: any = await api.get('storage');
        const rawList = Array.isArray(res) ? res : Array.isArray(res?.data) ? res.data : null;
        if (rawList) {
          const mapped = rawList.map((s: any) => ({
            id: s.id,
            unitType: s.type || s.unitType || 'Warehouse',
            commodity: s.commodity || s.name || 'General Goods',
            qty: s.currentStock || s.currentQty || s.capacity || 0,
            moisture: s.moisture || '12.4',
            grade: s.grade || 'Grade A',
            duration: s.duration || '14 days',
            shelfLife: s.shelfLife || '120 days',
            status: s.status || 'Active',
            pestRisk: s.pestRisk || 'Low',
            manager: s.manager || 'Warehouse Supervisor',
          }));
          setStorageItems(mapped);
        }
      } catch (e) {
        console.warn('Backend fetch storage failed, using client defaults:', e);
      }
    }
    loadStorage();
  }, []);

  const handleViewDetails = (item: any) => {
    setSelectedItem(item);
    setDrawerOpen(true);
  };

  const columns: any[] = [
    { id: 'id', label: 'Storage ID', accessor: (item: any) => item.id, sortable: true },
    { id: 'unitType', label: 'Unit Type', accessor: (item: any) => item.unitType, sortable: true },
    { id: 'commodity', label: 'Commodity', accessor: (item: any) => item.commodity, sortable: true },
    { id: 'qty', label: 'Qty (MT)', accessor: (item: any) => item.qty, sortable: true },
    { id: 'moisture', label: 'Moisture %', accessor: (item: any) => item.moisture, sortable: true },
    { id: 'grade', label: 'Grade', accessor: (item: any) => item.grade },
    { id: 'status', label: 'Status', accessor: (item: any) => item.status, render: (val: string) => (
      <StatusBadge status={val === 'Active' ? 'success' : val === 'Maintenance' ? 'warning' : val === 'Empty' ? 'neutral' : 'danger'} label={val} />
    )},
    { id: 'pestRisk', label: 'Pest Risk', accessor: (item: any) => item.pestRisk, render: (val: string) => (
      <StatusBadge status={val === 'High' ? 'danger' : 'success'} label={val} />
    )}
  ];

  const expandedContent = (item: any) => (
    <div className={styles.expandContent}>
      <p><strong>Manager:</strong> {item.manager}</p>
      <p><strong>Duration Stored:</strong> {item.duration}</p>
      <p><strong>Est. Shelf Life:</strong> {item.shelfLife}</p>
      <p><em>Recent readings show stable temperature and humidity. No immediate alerts.</em></p>
    </div>
  );

  const overviewTab = (
    <div className={styles.gridOverview}>
      {[
        { name: 'Silo A1', type: 'Maize', fill: 85, temp: '18°C', hum: '12%' },
        { name: 'Silo A2', type: 'Wheat', fill: 60, temp: '17°C', hum: '11%' },
        { name: 'Cold Room 1', type: 'Apples', fill: 42, temp: '4°C', hum: '85%' },
        { name: 'Cold Room 2', type: 'Dairy', fill: 90, temp: '2°C', hum: '60%' },
        { name: 'Warehouse B', type: 'Fertilizer', fill: 35, temp: '22°C', hum: '45%' },
        { name: 'Seed Vault', type: 'Grain', fill: 50, temp: '15°C', hum: '30%' }
      ].map((unit, idx) => (
        <div key={idx} className={styles.storageCard}>
          <div className={styles.cardHeader}>
            <h3>{unit.name} <StatusBadge status={unit.fill > 80 ? 'warning' : 'success'} label={unit.type} /></h3>
          </div>
          <ProgressGauge value={unit.fill} showPercentage label="Capacity Utilization" />
          <div className={styles.climateStats}>
            <span><Thermometer size={14}/> {unit.temp}</span>
            <span><Droplets size={14}/> {unit.hum}</span>
          </div>
        </div>
      ))}
    </div>
  );

  const movementsTab = (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', padding: '1rem' }}>
      <h3 style={{ margin: 0, fontSize: '1rem', color: 'var(--text-primary)' }}>Loading & Unloading Activity Log</h3>
      <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', borderRadius: '12px', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
          <thead>
            <tr style={{ background: 'var(--bg-base)', borderBottom: '1px solid var(--border-subtle)', textAlign: 'left' }}>
              <th style={{ padding: '10px 14px' }}>Log ID</th>
              <th style={{ padding: '10px 14px' }}>Timestamp</th>
              <th style={{ padding: '10px 14px' }}>Operation</th>
              <th style={{ padding: '10px 14px' }}>Commodity</th>
              <th style={{ padding: '10px 14px' }}>Quantity</th>
              <th style={{ padding: '10px 14px' }}>Vehicle</th>
              <th style={{ padding: '10px 14px' }}>Operator</th>
            </tr>
          </thead>
          <tbody>
            {MOCK_MOVEMENTS.map((m) => (
              <tr key={m.id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                <td style={{ padding: '10px 14px', fontWeight: 600 }}>{m.id}</td>
                <td style={{ padding: '10px 14px', color: 'var(--text-muted)' }}>{m.date}</td>
                <td style={{ padding: '10px 14px' }}><StatusBadge status={m.type === 'Loading' ? 'warning' : 'success'} label={m.type} /></td>
                <td style={{ padding: '10px 14px' }}>{m.commodity}</td>
                <td style={{ padding: '10px 14px', fontWeight: 700 }}>{m.qty}</td>
                <td style={{ padding: '10px 14px', color: 'var(--text-secondary)' }}>{m.vehicle}</td>
                <td style={{ padding: '10px 14px' }}>{m.operator}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const telemetryTab = (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', padding: '1rem' }}>
      <h3 style={{ margin: 0, fontSize: '1rem', color: 'var(--text-primary)' }}>Storage Sensor Telemetry Threshold Alerts</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {MOCK_TELEMETRY_ALERTS.map((alt) => (
          <div key={alt.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(239, 68, 68, 0.08)', border: '1px solid rgba(239, 68, 68, 0.2)', padding: '12px 16px', borderRadius: '10px' }}>
            <div>
              <strong style={{ color: 'var(--text-primary)', fontSize: '0.9rem' }}>{alt.sensor}</strong>
              <p style={{ margin: '2px 0 0 0', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Current Reading: {alt.reading} • {alt.time}</p>
            </div>
            <StatusBadge status="danger" label={alt.severity} />
          </div>
        ))}
      </div>
    </div>
  );

  const tabs = [
    { id: 'overview', label: 'Overview', icon: <Warehouse size={16}/>, content: overviewTab },
    { id: 'inventory', label: 'Storage Inventory', icon: <Database size={16}/>, badge: '25', content: (
      <DataTable
        columns={columns}
        data={mockStorageData}
        searchable
        onViewDetails={handleViewDetails}
        expandedContent={expandedContent}
        pageSize={10}
      />
    )},
    { id: 'movements', label: 'Loading & Unloading', icon: <Box size={16}/>, content: movementsTab },
    { id: 'telemetry', label: 'Telemetry Alerts', icon: <AlertTriangle size={16}/>, badge: '2', content: telemetryTab }
  ];

  return (
    <div className={styles.pageContainer}>
      <div className={styles.header}>
        <div className={styles.titleArea}>
          <h1>Storage & Silos</h1>
          <p>Warehouse and storage facility management</p>
        </div>
        <div className={styles.actions}>
          <button className={styles.btnSecondary} onClick={() => toast.info('Filtering storage units by facility zone')}><Filter size={16} /> Filter</button>
          <button className={styles.btnSecondary} onClick={() => toast.success('Exporting Storage Facility Telemetry PDF Report...')}><Download size={16} /> Export PDF</button>
          <button className={styles.btnPrimary} onClick={handleOpenCreateStorageModal}><Plus size={16} /> Add Unit</button>
        </div>
      </div>

      <div className={styles.kpiGrid}>
        <KPICard title="Total Capacity" value="5,000 MT" icon={<Warehouse size={24}/>} trend={{value: 0, label: 'Stable', isPositive: true}} />
        <KPICard title="Current Utilization" value="74%" icon={<Database size={24}/>} trend={{value: 2, label: 'vs last month', isPositive: false}} />
        <KPICard title="Available Storage" value="1,300 MT" icon={<Box size={24}/>} trend={{value: 0, label: '', isPositive: true}} />
        <KPICard title="Avg Temperature" value="18.4°C" icon={<Thermometer size={24}/>} trend={{value: 0.5, label: 'Increase', isPositive: false}} />
        <KPICard title="Avg Humidity" value="58%" icon={<Droplets size={24}/>} trend={{value: 1.2, label: 'Decrease', isPositive: true}} />
        <KPICard title="Spoilage Risk" value="1.2%" icon={<AlertTriangle size={24}/>} trend={{value: 0.3, label: 'Improved', isPositive: true}} />
      </div>

      <TabWorkspace tabs={tabs} />

      <DetailDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={selectedItem ? `Storage Details: ${selectedItem.id}` : 'Details'}
        footer={
          <div style={{ display: 'flex', gap: '10px', width: '100%' }}>
            <button
              onClick={() => { setDrawerOpen(false); handleOpenEditStorageModal(selectedItem); }}
              style={{ flex: 1, background: 'var(--color-primary)', color: 'white', border: 'none', padding: '8px 14px', borderRadius: '8px', fontWeight: 700, cursor: 'pointer' }}
            >
              Edit Storage Unit Credentials
            </button>
            <button className={styles.btnSecondary} onClick={() => { setDrawerOpen(false); toast.success(`Inspection scheduled for ${selectedItem?.id || 'unit'}!`); }}>
              Schedule Inspection
            </button>
          </div>
        }
      >
        {selectedItem && (
          <div className={styles.detailBody}>
            <div className={styles.detailRow}><span>Commodity:</span> <strong>{selectedItem.commodity}</strong></div>
            <div className={styles.detailRow}><span>Quantity:</span> <strong>{selectedItem.qty} MT</strong></div>
            <div className={styles.detailRow}><span>Moisture:</span> <strong>{selectedItem.moisture}%</strong></div>
            <div className={styles.detailRow}><span>Quality Grade:</span> <strong>{selectedItem.grade}</strong></div>
            <div className={styles.detailRow}><span>Duration:</span> <strong>{selectedItem.duration}</strong></div>
            <div className={styles.detailRow}><span>Shelf Life:</span> <strong>{selectedItem.shelfLife}</strong></div>
            <div className={styles.detailRow}><span>Pest Risk:</span> <strong>{selectedItem.pestRisk}</strong></div>
            <div className={styles.detailRow}><span>Manager:</span> <strong>{selectedItem.manager}</strong></div>
          </div>
        )}
      </DetailDrawer>

      {/* CENTERED EDIT / REGISTER STORAGE UNIT MODAL */}
      <ModalShell
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingUnit ? `Edit Storage Unit: ${editingUnit.id}` : "Add New Storage Unit"}
        subtitle={editingUnit ? "Update unit type, commodity, capacity, and manager." : "Register silos, cold rooms, or warehouses into facility management."}
        footer={
          <>
            <button onClick={() => setModalOpen(false)} style={{ padding: '8px 16px', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)', cursor: 'pointer' }}>
              Cancel
            </button>
            <button onClick={handleSaveStorageSubmit} style={{ padding: '8px 18px', borderRadius: '8px', background: 'var(--color-primary)', color: 'white', border: 'none', fontWeight: 700, cursor: 'pointer' }}>
              {editingUnit ? 'Save Changes' : 'Save Unit'}
            </button>
          </>
        }
      >
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <div>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px', display: 'block' }}>Commodity Name *</label>
            <input 
              type="text" 
              value={storageForm.commodity} 
              onChange={e => setStorageForm({ ...storageForm, commodity: e.target.value })}
              placeholder="e.g. Maize / Wheat"
              style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)', fontSize: '0.875rem' }}
            />
          </div>

          <div>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px', display: 'block' }}>Unit Type *</label>
            <select 
              value={storageForm.unitType} 
              onChange={e => setStorageForm({ ...storageForm, unitType: e.target.value })}
              style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)', fontSize: '0.875rem' }}
            >
              <option value="Silo">Silo</option>
              <option value="Cold Room">Cold Room</option>
              <option value="Warehouse">Warehouse</option>
              <option value="Seed Vault">Seed Vault</option>
            </select>
          </div>

          <div>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px', display: 'block' }}>Capacity / Quantity (MT) *</label>
            <input 
              type="number" 
              value={storageForm.qty} 
              onChange={e => setStorageForm({ ...storageForm, qty: parseFloat(e.target.value) || 0 })}
              placeholder="500"
              style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)', fontSize: '0.875rem' }}
            />
          </div>

          <div>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px', display: 'block' }}>Quality Grade</label>
            <input 
              type="text" 
              value={storageForm.grade} 
              onChange={e => setStorageForm({ ...storageForm, grade: e.target.value })}
              placeholder="Grade A / Premium"
              style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)', fontSize: '0.875rem' }}
            />
          </div>

          <div>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px', display: 'block' }}>Status</label>
            <select 
              value={storageForm.status} 
              onChange={e => setStorageForm({ ...storageForm, status: e.target.value })}
              style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)', fontSize: '0.875rem' }}
            >
              <option value="Active">Active</option>
              <option value="Maintenance">Maintenance</option>
              <option value="Fumigating">Fumigating</option>
              <option value="Empty">Empty</option>
            </select>
          </div>

          <div>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px', display: 'block' }}>Warehouse Manager</label>
            <input 
              type="text" 
              value={storageForm.manager} 
              onChange={e => setStorageForm({ ...storageForm, manager: e.target.value })}
              placeholder="Warehouse Supervisor"
              style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)', fontSize: '0.875rem' }}
            />
          </div>
        </div>
      </ModalShell>
    </div>
  );
}
