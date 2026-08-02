'use client';

import React, { useState } from 'react';
import { Download, Plus, Filter, Database, Warehouse, AlertTriangle, Droplets, Thermometer, Box } from 'lucide-react';
import { KPICard, TabWorkspace, DataTable, DetailDrawer, StatusBadge, ProgressGauge, ModalForm } from '@farmerp/ui';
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

export default function StoragePage() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [modalOpen, setModalOpen] = useState(false);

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
    { id: 'movements', label: 'Loading & Unloading', icon: <Box size={16}/>, content: <div style={{padding:'2rem'}}>Activity log table placeholder</div> },
    { id: 'telemetry', label: 'Telemetry Alerts', icon: <AlertTriangle size={16}/>, badge: '2', content: <div style={{padding:'2rem'}}>Telemetry content placeholder</div> }
  ];

  return (
    <div className={styles.pageContainer}>
      <div className={styles.header}>
        <div className={styles.titleArea}>
          <h1>Storage & Silos</h1>
          <p>Warehouse and storage facility management</p>
        </div>
        <div className={styles.actions}>
          <button className={styles.btnSecondary}><Filter size={16} /> Filter</button>
          <button className={styles.btnSecondary}><Download size={16} /> Export PDF</button>
          <button className={styles.btnPrimary} onClick={() => setModalOpen(true)}><Plus size={16} /> Add Unit</button>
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
        footer={<button className={styles.btnPrimary}>Schedule Inspection</button>}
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

      <ModalForm
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Add New Storage Unit"
        onSubmit={() => setModalOpen(false)}
        submitLabel="Save Unit"
      >
        <div className={styles.formGrid}>
          <div className={styles.formGroup}>
            <label>Unit Name</label>
            <input type="text" placeholder="e.g. Silo B2" />
          </div>
          <div className={styles.formGroup}>
            <label>Type</label>
            <select>
              <option>Silo</option>
              <option>Cold Room</option>
              <option>Warehouse</option>
            </select>
          </div>
          <div className={styles.formGroup}>
            <label>Capacity (MT)</label>
            <input type="number" placeholder="0" />
          </div>
        </div>
      </ModalForm>
    </div>
  );
}
