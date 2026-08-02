'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  Compass, MapPin, Layers, Sprout, Plus, Building, 
  Beef, Globe, Thermometer, Droplet, Eye, Filter, Download, 
  RotateCcw, Maximize2, Trash2, Calendar, CheckCircle2, Clock, Wrench, FileText, AlertTriangle 
} from 'lucide-react';
import { KPICard, TabWorkspace, DataTable, StatusBadge, Card, Input, DetailDrawer } from '@farmerp/ui';
import { PageHeader, KpiGrid, PageToolbar, DataStateWrapper, ModalShell, ConfirmDialog } from '../../components/page';
import styles from './fields.module.css';

interface FieldPlot {
  id: string;
  farmId: string;
  name: string;
  size: string;
  coords: string;
  crop: string;
  soil: string;
  drainage: string;
  allocatedLivestock: string;
  ndviScore: number;
  npk: { n: number; p: number; k: number };
  plantingDate: string;
  expectedHarvest: string;
  assignedWorker: string;
  irrigationStatus: string;
}

const INITIAL_FIELDS: FieldPlot[] = [
  { 
    id: 'FLD-MAL-01', 
    farmId: '1',
    name: 'North Field - Alpha', 
    size: '45 Acres (18.2 ha)', 
    coords: '36.3218° E, 0.2894° S', 
    crop: 'Maize (DK8031)', 
    soil: 'Clay Loam (pH 6.5)', 
    drainage: 'High', 
    allocatedLivestock: '18 Dairy Cattle (Pasture Rotational)',
    ndviScore: 0.84,
    npk: { n: 120, p: 45, k: 90 },
    plantingDate: '2026-04-05',
    expectedHarvest: '2026-08-15',
    assignedWorker: 'Timothy Kiprop',
    irrigationStatus: 'Drip Irrigation Active',
  },
  { 
    id: 'FLD-MAL-02', 
    farmId: '1',
    name: 'East Valley Orchard - Beta', 
    size: '22 Acres (8.9 ha)', 
    coords: '36.3245° E, 0.2912° S', 
    crop: 'Beans & Pasture', 
    soil: 'Organic Humus (pH 6.8)', 
    drainage: 'Medium', 
    allocatedLivestock: '12 Beef Cattle (Free Range)',
    ndviScore: 0.79,
    npk: { n: 95, p: 35, k: 75 },
    plantingDate: '2026-04-20',
    expectedHarvest: '2026-07-28',
    assignedWorker: 'Sarah Wanjiku',
    irrigationStatus: 'Rainfed Moisture Optimal',
  },
  { 
    id: 'FLD-MAL-03', 
    farmId: '1',
    name: 'Silo Hill - Gamma', 
    size: '60 Acres (24.3 ha)', 
    coords: '36.3190° E, 0.2861° S', 
    crop: 'Barley & Silage', 
    soil: 'Sandy Clay (pH 6.2)', 
    drainage: 'Optimal', 
    allocatedLivestock: '8 Goats & 3 Sheep',
    ndviScore: 0.91,
    npk: { n: 110, p: 50, k: 85 },
    plantingDate: '2026-03-10',
    expectedHarvest: '2026-07-10',
    assignedWorker: 'Grace Omwamba',
    irrigationStatus: 'Sprinkler System Active',
  },
  { 
    id: 'FLD-NAK-01', 
    farmId: '2',
    name: 'Highland Field 1 - Wheat Sector', 
    size: '80 Acres (32.3 ha)', 
    coords: '36.0821° E, 0.2831° S', 
    crop: 'Grade-1 Wheat', 
    soil: 'Volcanic Ash Soil (pH 6.4)', 
    drainage: 'High', 
    allocatedLivestock: '24 Friesian Cows',
    ndviScore: 0.88,
    npk: { n: 130, p: 50, k: 95 },
    plantingDate: '2026-04-12',
    expectedHarvest: '2026-09-01',
    assignedWorker: 'John Doe',
    irrigationStatus: 'Rainfed',
  },
];

export default function FieldsPage() {
  const [fieldList, setFieldList] = useState<FieldPlot[]>(INITIAL_FIELDS);
  const [selectedField, setSelectedField] = useState<FieldPlot | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);

  const [farmName, setFarmName] = useState('Malibu Enterprise Farm');
  const [farmLocation, setFarmLocation] = useState('Nakuru Highlands, Rift Valley (36.3218° E, 0.2894° S)');
  const [activeFarmId, setActiveFarmId] = useState('1');
  const [searchQuery, setSearchQuery] = useState('');
  const [cropFilter, setCropFilter] = useState('All');
  const [drawerTab, setDrawerTab] = useState<'overview' | 'soil' | 'crop' | 'irrigation' | 'tasks' | 'inputs' | 'yield' | 'scouting'>('overview');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedFarmId = localStorage.getItem('agrifamm_active_farm_id') || '1';
      setActiveFarmId(savedFarmId);

      const savedName = localStorage.getItem('agrifamm_farm_name');
      const savedLoc = localStorage.getItem('agrifamm_farm_location');
      if (savedName) setFarmName(savedName);
      if (savedLoc) setFarmLocation(savedLoc);
    }
  }, []);

  const activeFields = fieldList.filter(f => (!f.farmId || f.farmId === activeFarmId) &&
    (f.name.toLowerCase().includes(searchQuery.toLowerCase()) || f.id.toLowerCase().includes(searchQuery.toLowerCase())) &&
    (cropFilter === 'All' || f.crop.toLowerCase().includes(cropFilter.toLowerCase()))
  );

  const handleViewDetails = (row: FieldPlot) => {
    setSelectedField(row);
    setIsDrawerOpen(true);
    setDrawerTab('overview');
  };

  const columns: any[] = [
    { id: 'id', label: 'Field ID', accessor: (row: any) => row.id, sortable: true },
    { id: 'name', label: 'Field Sector Name', accessor: (row: any) => row.name, sortable: true },
    { id: 'size', label: 'Acreage Size', accessor: (row: any) => row.size, sortable: true },
    { id: 'coords', label: 'GPS Coordinates', accessor: (row: any) => row.coords },
    { id: 'crop', label: 'Current Crop / Cover', accessor: (row: any) => row.crop },
    {
      id: 'allocatedLivestock',
      label: 'Allocated Livestock',
      accessor: (row: any) => row.allocatedLivestock,
      render: (val: string) => (
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', background: 'rgba(22, 163, 74, 0.15)', color: 'var(--color-primary-light)', padding: '3px 8px', borderRadius: '12px', fontSize: '0.75rem', fontWeight: 600 }}>
          <Beef size={12} /> {val}
        </span>
      ),
    },
    { id: 'soil', label: 'Soil Profile', accessor: (row: any) => row.soil },
    {
      id: 'ndviScore',
      label: 'NDVI Vegetation',
      accessor: (row: any) => row.ndviScore,
      render: (val: number) => (
        <StatusBadge status={val >= 0.85 ? 'success' : 'info'} label={`${(val * 100).toFixed(0)}% Healthy`} size="sm" />
      ),
    },
  ];

  const mainTabs = [
    {
      id: 'directory',
      label: 'Field Parcels Directory',
      icon: <Layers size={18} />,
      badge: activeFields.length,
      content: (
        <DataStateWrapper isEmpty={activeFields.length === 0} emptyTitle="No fields matching criteria">
          <DataTable
            columns={columns}
            data={activeFields}
            searchable={false}
            onViewDetails={handleViewDetails}
            pageSize={10}
          />
        </DataStateWrapper>
      ),
    },
    {
      id: 'soil',
      label: 'Soil NPK Telemetry',
      icon: <Compass size={18} />,
      content: (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {activeFields.map(f => (
            <div key={f.id} style={{ background: 'var(--bg-surface)', padding: '1.25rem', borderRadius: '14px', border: '1px solid var(--border-subtle)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <div>
                  <h4 style={{ fontSize: '1rem', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>{f.name} ({f.id})</h4>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{f.soil}</span>
                </div>
                <StatusBadge status="success" label={`NDVI: ${f.ndviScore}`} size="sm" />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
                <div>
                  <div className={styles.npkBarRow}>
                    <span>Nitrogen (N)</span>
                    <strong style={{ marginLeft: 'auto', color: 'var(--text-primary)' }}>{f.npk.n} kg/ha</strong>
                  </div>
                  <div className={styles.npkBarBg}>
                    <div className={styles.npkBarFill} style={{ width: `${(f.npk.n / 150) * 100}%`, background: '#22C55E' }} />
                  </div>
                </div>

                <div>
                  <div className={styles.npkBarRow}>
                    <span>Phosphorus (P)</span>
                    <strong style={{ marginLeft: 'auto', color: 'var(--text-primary)' }}>{f.npk.p} kg/ha</strong>
                  </div>
                  <div className={styles.npkBarBg}>
                    <div className={styles.npkBarFill} style={{ width: `${(f.npk.p / 70) * 100}%`, background: '#3B82F6' }} />
                  </div>
                </div>

                <div>
                  <div className={styles.npkBarRow}>
                    <span>Potassium (K)</span>
                    <strong style={{ marginLeft: 'auto', color: 'var(--text-primary)' }}>{f.npk.k} kg/ha</strong>
                  </div>
                  <div className={styles.npkBarBg}>
                    <div className={styles.npkBarFill} style={{ width: `${(f.npk.k / 120) * 100}%`, background: '#A855F7' }} />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ),
    },
  ];

  return (
    <div className={styles.container}>
      <PageHeader
        title="Fields & Geospatial Land Mapping"
        subtitle="Geospatial satellite mapping, allocated livestock grazing, soil profiles, and farm site location."
        primaryAction={{
          label: 'Add New Field',
          icon: <Plus size={16} />,
          onClick: () => setIsModalOpen(true),
        }}
        secondaryActions={[
          {
            label: 'View Farm Profile',
            icon: <Building size={16} />,
            onClick: () => { window.location.href = '/farms'; },
          },
        ]}
      />

      {/* FARM SITE DETAILS CARD */}
      <Card style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', borderRadius: '16px', padding: '1.25rem', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(22, 163, 74, 0.15)', color: 'var(--color-primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Globe size={24} />
            </div>
            <div>
              <h2 style={{ fontSize: '1.2rem', fontWeight: 800, margin: 0, color: 'var(--text-primary)' }}>{farmName}</h2>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', margin: '2px 0 0 0' }}>
                <MapPin size={14} style={{ display: 'inline', verticalAlign: 'middle' }} /> {farmLocation}
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '1.25rem', fontSize: '0.85rem' }}>
            <div style={{ background: 'var(--bg-base)', padding: '8px 14px', borderRadius: '10px', border: '1px solid var(--border-subtle)' }}>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Registration #</span>
              <strong style={{ display: 'block', color: 'var(--text-primary)' }}>REG-KE-948201</strong>
            </div>
            <div style={{ background: 'var(--bg-base)', padding: '8px 14px', borderRadius: '10px', border: '1px solid var(--border-subtle)' }}>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Elevation</span>
              <strong style={{ display: 'block', color: 'var(--text-primary)' }}>1,850m ASL</strong>
            </div>
            <div style={{ background: 'var(--bg-base)', padding: '8px 14px', borderRadius: '10px', border: '1px solid var(--border-subtle)' }}>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Water Source</span>
              <strong style={{ display: 'block', color: 'var(--color-primary-light)' }}>Drip & River Diversion</strong>
            </div>
          </div>
        </div>
      </Card>

      <KpiGrid columns={5}>
        <KPICard title="Total Land Area" value="210 Hectares" icon={<Layers size={20} />} trend={{ value: 12, label: 'vs last season', isPositive: true }} />
        <KPICard title="Cultivated Area" value="100%" icon={<Sprout size={20} />} trend={{ value: 100, label: 'Fully Occupied', isPositive: true }} />
        <KPICard title="Allocated Livestock" value="42 Animals" icon={<Beef size={20} />} trend={{ value: 4, label: 'Paddocks Active', isPositive: true }} />
        <KPICard title="Average Soil pH" value="6.5 pH" icon={<Compass size={20} />} trend={{ value: 0, label: 'Optimal', isPositive: true }} />
        <KPICard title="Soil Moisture" value="38%" icon={<Droplet size={20} />} trend={{ value: 'Optimal', isPositive: true }} />
      </KpiGrid>

      <PageToolbar
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder="Search field name or parcel ID..."
        filters={[
          {
            id: 'crop',
            label: 'Crop Filter',
            value: cropFilter,
            onChange: setCropFilter,
            options: [
              { value: 'All', label: 'All Crop Covers' },
              { value: 'Maize', label: 'Maize' },
              { value: 'Beans', label: 'Beans' },
              { value: 'Barley', label: 'Barley' },
            ],
          },
        ]}
      />

      {/* GEOSPATIAL MAP OVERVIEW CARD */}
      <div className={styles.mapCard} style={{ marginBottom: '1.5rem' }}>
        <div className={styles.mapHeader}>
          <h3 className={styles.mapTitle}>Geospatial Field Satellite Overview & Vegetation Heatmap</h3>
          <StatusBadge status="success" label="NDVI Sentinel-2 Active" size="sm" />
        </div>

        <div className={styles.mapFrame}>
          <div className={styles.fieldPolygon1} onClick={() => handleViewDetails(fieldList[0])}>
            <Sprout size={14} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '4px' }} />
            <strong>North Field Alpha</strong>
            <div style={{ fontSize: '0.65rem', opacity: 0.9 }}>45 Acres • 18 Cattle</div>
          </div>

          <div className={styles.fieldPolygon2} onClick={() => handleViewDetails(fieldList[1])}>
            <Sprout size={14} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '4px' }} />
            <strong>East Orchard Beta</strong>
            <div style={{ fontSize: '0.65rem', opacity: 0.9 }}>22 Acres • 12 Cattle</div>
          </div>

          <div className={styles.fieldPolygon3} onClick={() => handleViewDetails(fieldList[2])}>
            <Beef size={14} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '4px' }} />
            <strong>Silo Hill Gamma</strong>
            <div style={{ fontSize: '0.65rem', opacity: 0.9 }}>60 Acres • 11 Stock</div>
          </div>
        </div>
      </div>

      <TabWorkspace tabs={mainTabs} />

      {/* RICH 8-TAB FIELD DETAIL DRAWER */}
      <DetailDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        title={selectedField ? selectedField.name : 'Field Parcel Profile'}
        footer={
          <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
            <button
              onClick={() => setDeleteConfirmOpen(true)}
              style={{ background: 'rgba(239, 68, 68, 0.15)', color: '#EF4444', border: '1px solid rgba(239, 68, 68, 0.3)', padding: '6px 12px', borderRadius: '8px', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
            >
              <Trash2 size={14} /> Remove Parcel
            </button>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button onClick={() => setIsDrawerOpen(false)} style={{ padding: '6px 12px', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)', cursor: 'pointer', fontSize: '0.8rem' }}>
                Close
              </button>
              <button onClick={() => alert('Soil test logged')} style={{ padding: '6px 14px', borderRadius: '8px', background: 'var(--color-primary)', color: 'white', border: 'none', fontWeight: 700, cursor: 'pointer', fontSize: '0.8rem' }}>
                Record Soil Test
              </button>
            </div>
          </div>
        }
      >
        {selectedField && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {/* Header Card */}
            <div style={{ background: 'var(--bg-base)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--border-subtle)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>ID: {selectedField.id}</span>
                <StatusBadge status={selectedField.ndviScore >= 0.85 ? 'success' : 'info'} label={`NDVI ${(selectedField.ndviScore * 100).toFixed(0)}%`} />
              </div>
              <h3 style={{ margin: '0 0 4px 0', fontSize: '1.2rem', color: 'var(--text-primary)', fontWeight: 800 }}>{selectedField.name}</h3>
              <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{selectedField.size} • {selectedField.crop}</p>
            </div>

            {/* 2x2 KPI Summary */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <div style={{ background: 'var(--bg-surface)', padding: '0.85rem', borderRadius: '10px', border: '1px solid var(--border-subtle)' }}>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>GPS Boundary</span>
                <strong style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-primary)', marginTop: '2px' }}>{selectedField.coords}</strong>
              </div>
              <div style={{ background: 'var(--bg-surface)', padding: '0.85rem', borderRadius: '10px', border: '1px solid var(--border-subtle)' }}>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Soil Profile</span>
                <strong style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-primary)', marginTop: '2px' }}>{selectedField.soil}</strong>
              </div>
              <div style={{ background: 'var(--bg-surface)', padding: '0.85rem', borderRadius: '10px', border: '1px solid var(--border-subtle)' }}>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Assigned Worker</span>
                <strong style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-primary)', marginTop: '2px' }}>{selectedField.assignedWorker}</strong>
              </div>
              <div style={{ background: 'var(--bg-surface)', padding: '0.85rem', borderRadius: '10px', border: '1px solid var(--border-subtle)' }}>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Irrigation Status</span>
                <strong style={{ display: 'block', fontSize: '0.85rem', color: 'var(--color-primary-light)', marginTop: '2px' }}>{selectedField.irrigationStatus}</strong>
              </div>
            </div>

            {/* Sub-Tabs */}
            <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '8px', overflowX: 'auto' }}>
              {(['overview', 'soil', 'crop', 'irrigation', 'tasks', 'inputs', 'yield', 'scouting'] as const).map(tab => (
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
                    whiteSpace: 'nowrap',
                  }}
                >
                  {tab}
                </button>
              ))}
            </div>

            {drawerTab === 'overview' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.85rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--border-subtle)' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Drainage Rating:</span>
                  <strong style={{ color: 'var(--text-primary)' }}>{selectedField.drainage}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--border-subtle)' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Allocated Livestock:</span>
                  <strong style={{ color: 'var(--color-primary-light)' }}>{selectedField.allocatedLivestock}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Planting Date:</span>
                  <strong style={{ color: 'var(--text-primary)' }}>{selectedField.plantingDate}</strong>
                </div>
              </div>
            )}

            {drawerTab === 'soil' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.85rem' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>SOIL NPK NUTRIENT LEVELS</span>
                <div style={{ background: 'var(--bg-base)', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-subtle)' }}>
                  <p style={{ margin: '0 0 4px 0', color: 'var(--text-primary)' }}>Nitrogen (N): <strong>{selectedField.npk.n} kg/ha</strong></p>
                  <p style={{ margin: '0 0 4px 0', color: 'var(--text-primary)' }}>Phosphorus (P): <strong>{selectedField.npk.p} kg/ha</strong></p>
                  <p style={{ margin: 0, color: 'var(--text-primary)' }}>Potassium (K): <strong>{selectedField.npk.k} kg/ha</strong></p>
                </div>
              </div>
            )}

            {drawerTab === 'crop' && (
              <div style={{ background: 'var(--bg-base)', padding: '1rem', borderRadius: '10px', border: '1px solid var(--border-subtle)', fontSize: '0.85rem' }}>
                <strong style={{ color: 'var(--text-primary)', display: 'block' }}>Current Crop: {selectedField.crop}</strong>
                <p style={{ margin: '4px 0 0 0', color: 'var(--text-muted)', fontSize: '0.8rem' }}>Expected Harvest: {selectedField.expectedHarvest}</p>
              </div>
            )}

            {drawerTab === 'irrigation' && (
              <div style={{ background: 'var(--bg-base)', padding: '1rem', borderRadius: '10px', border: '1px solid var(--border-subtle)', fontSize: '0.85rem' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>IRRIGATION SCHEDULE & TELEMETRY</span>
                <p style={{ margin: '6px 0 0 0', color: 'var(--text-primary)' }}>Status: <strong>{selectedField.irrigationStatus}</strong></p>
                <p style={{ margin: '4px 0 0 0', color: 'var(--color-primary-light)', fontWeight: 700 }}>Soil Tension: 24 kPa (Optimal Root Absorption)</p>
              </div>
            )}

            {drawerTab === 'tasks' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.85rem' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>LINKED FIELD TASKS</span>
                <div style={{ background: 'var(--bg-base)', padding: '8px 12px', borderRadius: '8px', color: 'var(--text-primary)', fontWeight: 600 }}>
                  Fertilizer application scheduled for tomorrow AM
                </div>
              </div>
            )}

            {drawerTab === 'inputs' && (
              <div style={{ background: 'var(--bg-base)', padding: '1rem', borderRadius: '10px', border: '1px solid var(--border-subtle)', fontSize: '0.85rem' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>INPUT CONSUMPTION LOG</span>
                <p style={{ margin: '6px 0 0 0', color: 'var(--text-primary)' }}>Applied 25 kg DAP Fertilizer on 2026-07-28</p>
              </div>
            )}

            {drawerTab === 'yield' && (
              <div style={{ background: 'var(--bg-base)', padding: '1rem', borderRadius: '10px', border: '1px solid var(--border-subtle)', fontSize: '0.85rem' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>HARVEST YIELD FORECAST</span>
                <p style={{ margin: '6px 0 0 0', color: 'var(--text-primary)' }}>Forecast Yield: <strong>180 Tons (4.0 T/ha)</strong></p>
              </div>
            )}

            {drawerTab === 'scouting' && (
              <div style={{ background: 'var(--bg-base)', padding: '1rem', borderRadius: '10px', border: '1px solid var(--border-subtle)', fontSize: '0.85rem' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>AGRONOMIST SCOUTING REPORT</span>
                <p style={{ margin: '6px 0 0 0', color: 'var(--text-primary)' }}>No pest or disease infestation detected. Chlorophyll density optimal.</p>
              </div>
            )}
          </div>
        )}
      </DetailDrawer>

      {/* CREATE FIELD MODAL */}
      <ModalShell
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Register New Field Sector Plot"
        subtitle="Define land parcel boundaries and assign initial crop covers."
        footer={
          <>
            <button onClick={() => setIsModalOpen(false)} style={{ padding: '8px 16px', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)', cursor: 'pointer' }}>
              Cancel
            </button>
            <button
              onClick={() => {
                const nameEl = document.getElementById('field-name-input') as HTMLInputElement;
                const sizeEl = document.getElementById('field-size-input') as HTMLInputElement;
                const coordsEl = document.getElementById('field-coords-input') as HTMLInputElement;
                const cropEl = document.getElementById('field-crop-input') as HTMLInputElement;

                if (nameEl?.value) {
                  const created: FieldPlot = {
                    id: `FLD-${Math.random().toString(36).substring(2, 7).toUpperCase()}`,
                    farmId: activeFarmId,
                    name: nameEl.value,
                    size: sizeEl?.value || '30 Acres',
                    coords: coordsEl?.value || '36.3210° E, 0.2850° S',
                    crop: cropEl?.value || 'Maize Hybrid',
                    soil: 'Clay Loam (pH 6.5)',
                    drainage: 'Optimal',
                    allocatedLivestock: 'None',
                    ndviScore: 0.88,
                    npk: { n: 110, p: 40, k: 80 },
                    plantingDate: '2026-05-01',
                    expectedHarvest: '2026-09-01',
                    assignedWorker: 'Timothy Kiprop',
                    irrigationStatus: 'Drip Irrigation Active',
                  };
                  setFieldList([created, ...fieldList]);
                }
                setIsModalOpen(false);
                alert('Field plot created!');
              }}
              style={{ padding: '8px 18px', borderRadius: '8px', background: 'var(--color-primary)', color: 'white', border: 'none', fontWeight: 700, cursor: 'pointer' }}
            >
              Register Field Plot
            </button>
          </>
        }
      >
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <Input id="field-name-input" label="Field Sector Name" placeholder="e.g. West Meadow Delta" />
          <Input id="field-size-input" label="Acreage Size" placeholder="30 Acres (12.1 ha)" />
          <Input id="field-coords-input" label="GPS Coordinates" placeholder="36.3210° E, 0.2850° S" />
          <Input id="field-crop-input" label="Planned Crop / Pasture" placeholder="Maize / Beans" />
          <Input id="field-stock-input" label="Allocated Livestock" placeholder="e.g. 15 Dairy Cattle" />
          <Input id="field-soil-input" label="Soil Profile & pH" placeholder="Loam Soil (pH 6.6)" />
        </div>
      </ModalShell>

      <ConfirmDialog
        isOpen={deleteConfirmOpen}
        onClose={() => setDeleteConfirmOpen(false)}
        onConfirm={() => {
          if (selectedField) {
            setFieldList(prev => prev.filter(f => f.id !== selectedField.id));
            setIsDrawerOpen(false);
            alert(`Field parcel ${selectedField.name} removed.`);
          }
        }}
        title="Remove Field Parcel?"
        description="Are you sure you want to remove this field parcel from active geospatial tracking?"
        confirmLabel="Remove Parcel"
      />
    </div>
  );
}
