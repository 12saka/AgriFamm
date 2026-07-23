'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  Compass, MapPin, Layers, Sprout, ArrowRight, Plus, X, Building, 
  Beef, Globe, Shield, Activity, Thermometer, Droplet, Eye, Filter, Download
} from 'lucide-react';
import { 
  KPICard, TabWorkspace, DataTable, DetailDrawer, StatusBadge, ModalForm, Card, Input 
} from '@farmerp/ui';
import styles from './fields.module.css';

interface FieldPlot {
  id: string;
  name: string;
  size: string;
  coords: string;
  crop: string;
  soil: string;
  drainage: string;
  allocatedLivestock: string;
  ndviScore: number;
  npk: { n: number; p: number; k: number };
}

const INITIAL_FIELDS: FieldPlot[] = [
  { 
    id: 'FLD-ALPHA', 
    name: 'North Field - Alpha', 
    size: '45 Acres (18.2 ha)', 
    coords: '36.3218° E, 0.2894° S', 
    crop: 'Maize (Pioneer H-32)', 
    soil: 'Clay Loam (pH 6.5)', 
    drainage: 'High', 
    allocatedLivestock: '18 Dairy Cattle (Pasture Rotational)',
    ndviScore: 0.84,
    npk: { n: 120, p: 45, k: 90 }
  },
  { 
    id: 'FLD-BETA', 
    name: 'East Valley Orchard - Beta', 
    size: '22 Acres (8.9 ha)', 
    coords: '36.3245° E, 0.2912° S', 
    crop: 'Beans & Pasture', 
    soil: 'Organic Humus (pH 6.8)', 
    drainage: 'Medium', 
    allocatedLivestock: '12 Beef Cattle (Free Range)',
    ndviScore: 0.79,
    npk: { n: 95, p: 35, k: 75 }
  },
  { 
    id: 'FLD-GAMMA', 
    name: 'Silo Hill - Gamma', 
    size: '60 Acres (24.3 ha)', 
    coords: '36.3190° E, 0.2861° S', 
    crop: 'Barley & Silage', 
    soil: 'Sandy Clay (pH 6.2)', 
    drainage: 'Optimal', 
    allocatedLivestock: '8 Goats & 3 Sheep (Paddock 4)',
    ndviScore: 0.88,
    npk: { n: 110, p: 50, k: 85 }
  },
  { 
    id: 'FLD-DELTA', 
    name: 'West Meadow - Delta', 
    size: '30 Acres (12.1 ha)', 
    coords: '36.3210° E, 0.2850° S', 
    crop: 'Pasture Grass & Clover', 
    soil: 'Loam Soil (pH 6.6)', 
    drainage: 'Optimal', 
    allocatedLivestock: '10 Heifers (Pasture Grazing)',
    ndviScore: 0.91,
    npk: { n: 105, p: 40, k: 80 }
  }
];

export default function FieldsPage() {
  const [fieldList, setFieldList] = useState<FieldPlot[]>(INITIAL_FIELDS);
  const [selectedField, setSelectedField] = useState<FieldPlot | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [farmSize, setFarmSize] = useState('157 Acres (63.5 ha)');
  const [farmName, setFarmName] = useState('Malibu Enterprise Farm');
  const [farmLocation, setFarmLocation] = useState('Nakuru Highlands, Rift Valley (36.3218° E, 0.2894° S)');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedSize = localStorage.getItem('agrifamm_farm_size');
      const savedName = localStorage.getItem('agrifamm_farm_name');
      const savedLoc = localStorage.getItem('agrifamm_farm_location');
      if (savedSize) setFarmSize(savedSize);
      if (savedName) setFarmName(savedName);
      if (savedLoc) setFarmLocation(savedLoc);

      const urlParams = new URLSearchParams(window.location.search);
      if (urlParams.get('action') === 'add') {
        setIsModalOpen(true);
      }
    }
  }, []);

  const columns = [
    { key: 'id', label: 'Field ID', sortable: true },
    { key: 'name', label: 'Field Sector Name', sortable: true },
    { key: 'size', label: 'Acreage Size', sortable: true },
    { key: 'coords', label: 'GPS Coordinates' },
    { key: 'crop', label: 'Current Crop / Cover' },
    {
      key: 'allocatedLivestock',
      label: 'Allocated Livestock',
      render: (val: string) => (
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', background: 'rgba(22, 163, 74, 0.15)', color: 'var(--color-primary-light)', padding: '3px 8px', borderRadius: '12px', fontSize: '0.75rem', fontWeight: 600 }}>
          <Beef size={12} /> {val}
        </span>
      )
    },
    { key: 'soil', label: 'Soil Profile' },
    {
      key: 'ndviScore',
      label: 'NDVI Vegetation',
      render: (val: number) => (
        <StatusBadge status={val >= 0.85 ? 'success' : 'info'} label={`${(val * 100).toFixed(0)}% Healthy`} size="sm" />
      )
    }
  ];

  const handleViewDetails = (row: FieldPlot) => {
    setSelectedField(row);
    setIsDrawerOpen(true);
  };

  const tabs = [
    {
      id: 'directory',
      label: 'Field Parcels & Mapping',
      icon: <Layers size={18} />,
      badge: fieldList.length,
      content: (
        <DataTable
          columns={columns}
          data={fieldList}
          searchable
          selectable
          pageSize={10}
          onViewDetails={handleViewDetails}
          expandedContent={(row: FieldPlot) => (
            <div style={{ padding: '1rem', background: 'var(--bg-surface)', borderRadius: '8px', border: '1px solid var(--border-subtle)' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.75rem', fontSize: '0.875rem' }}>
                <p><strong>Drainage Rating:</strong> {row.drainage}</p>
                <p><strong>Nitrogen (N):</strong> {row.npk.n} kg/ha</p>
                <p><strong>Phosphorus (P):</strong> {row.npk.p} kg/ha</p>
                <p><strong>Potassium (K):</strong> {row.npk.k} kg/ha</p>
                <p><strong>NDVI Vegetation Index:</strong> {row.ndviScore} (Optimal Chlorophyll)</p>
                <p><strong>Allocated Animals:</strong> {row.allocatedLivestock}</p>
              </div>
            </div>
          )}
        />
      )
    },
    {
      id: 'soil',
      label: 'Soil NPK Telemetry',
      icon: <Compass size={18} />,
      content: (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {fieldList.map(f => (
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
      )
    },
    {
      id: 'grazing',
      label: 'Livestock Grazing Paddock Schedule',
      icon: <Beef size={18} />,
      content: (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          {fieldList.map(f => (
            <div key={f.id} style={{ background: 'var(--bg-surface)', padding: '1.25rem', borderRadius: '14px', border: '1px solid var(--border-subtle)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <strong style={{ color: 'var(--text-primary)' }}>{f.name}</strong>
                <StatusBadge status="info" label="Grazing Active" size="sm" />
              </div>
              <p style={{ fontSize: '0.85rem', color: 'var(--color-primary-light)', margin: '0 0 8px 0', fontWeight: 600 }}>
                <Beef size={14} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '4px' }} />
                {f.allocatedLivestock}
              </p>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                Resting Period: 18 Days • Stocking Density: 1.2 Livestock Units / Hectare
              </div>
            </div>
          ))}
        </div>
      )
    }
  ];

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Fields & Land Management</h1>
          <p className={styles.subtitle}>Geospatial mapping, allocated livestock grazing, soil profiles, and farm site location.</p>
        </div>
        <div className={styles.headerActions}>
          <Link href="/farms">
            <button className={styles.actionBtn}>
              <Building size={16} /> View Farm Profile
            </button>
          </Link>
          <button onClick={() => setIsModalOpen(true)} className={styles.addBtn}>
            <Plus size={16} /> Add New Field
          </button>
        </div>
      </header>

      {/* FARM SITE & LOCATION DETAILS CARD */}
      <Card style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', borderRadius: '16px', padding: '1.25rem' }}>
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

      {/* 5 KPI CARDS ROW */}
      <div className={styles.kpiGrid}>
        <KPICard
          title="Total Land Area"
          value={farmSize}
          icon={<Layers size={20} />}
        />
        <KPICard
          title="Cultivated Area"
          value="100%"
          icon={<Sprout size={20} />}
        />
        <KPICard
          title="Allocated Livestock"
          value="42 Animals"
          icon={<Beef size={20} />}
        />
        <KPICard
          title="Average Soil pH"
          value="6.5 pH"
          icon={<Compass size={20} />}
        />
        <KPICard
          title="Soil Moisture"
          value="38%"
          icon={<Droplet size={20} />}
          trend={{ value: 'Optimal', isPositive: true }}
        />
      </div>

      {/* INTERACTIVE GEOSPATIAL MAP CARD */}
      <div className={styles.mapCard}>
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

      <TabWorkspace tabs={tabs} defaultTabId="directory" />

      <DetailDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        title="Field Parcel Detail Profile"
        footer={<button className={styles.addBtn} style={{ width: '100%', justifyContent: 'center' }} onClick={() => alert('Soil test logged')}>Record Soil Test</button>}
      >
        {selectedField && (
          <div className={styles.drawerContent}>
            <div className={styles.drawerRow}>
              <div className={styles.drawerSection}>
                <span className={styles.drawerLabel}>Field Sector Name</span>
                <span className={styles.drawerValue}>{selectedField.name}</span>
              </div>
              <div className={styles.drawerSection}>
                <span className={styles.drawerLabel}>Field ID</span>
                <span className={styles.drawerValue}>{selectedField.id}</span>
              </div>
            </div>

            <div className={styles.drawerRow}>
              <div className={styles.drawerSection}>
                <span className={styles.drawerLabel}>Acreage Size</span>
                <span className={styles.drawerValue}>{selectedField.size}</span>
              </div>
              <div className={styles.drawerSection}>
                <span className={styles.drawerLabel}>GPS Coordinates</span>
                <span className={styles.drawerValue}>{selectedField.coords}</span>
              </div>
            </div>

            <div className={styles.drawerRow}>
              <div className={styles.drawerSection}>
                <span className={styles.drawerLabel}>Current Crop Cover</span>
                <span className={styles.drawerValue}>{selectedField.crop}</span>
              </div>
              <div className={styles.drawerSection}>
                <span className={styles.drawerLabel}>Soil Profile</span>
                <span className={styles.drawerValue}>{selectedField.soil}</span>
              </div>
            </div>

            <div className={styles.drawerSection}>
              <span className={styles.drawerLabel}>Allocated Livestock Grazing</span>
              <span className={styles.drawerValue} style={{ color: 'var(--color-primary-light)' }}>
                <Beef size={16} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '6px' }} />
                {selectedField.allocatedLivestock}
              </span>
            </div>

            <div className={styles.drawerSection}>
              <span className={styles.drawerLabel}>Soil N-P-K Levels</span>
              <span className={styles.drawerValue}>N: {selectedField.npk.n} kg/ha | P: {selectedField.npk.p} kg/ha | K: {selectedField.npk.k} kg/ha</span>
            </div>
          </div>
        )}
      </DetailDrawer>

      <ModalForm
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Register New Field Sector Plot"
        onSubmit={() => {
          const nameEl = document.getElementById('field-name-input') as HTMLInputElement;
          const sizeEl = document.getElementById('field-size-input') as HTMLInputElement;
          const coordsEl = document.getElementById('field-coords-input') as HTMLInputElement;
          const cropEl = document.getElementById('field-crop-input') as HTMLInputElement;
          const stockEl = document.getElementById('field-stock-input') as HTMLInputElement;
          const soilEl = document.getElementById('field-soil-input') as HTMLInputElement;

          const name = nameEl?.value || 'West Meadow Delta';
          const size = sizeEl?.value || '30 Acres';
          const coords = coordsEl?.value || '36.3210° E, 0.2850° S';
          const crop = cropEl?.value || 'Pasture Grass';
          const allocatedLivestock = stockEl?.value || '10 Heifers (Grazing)';
          const soil = soilEl?.value || 'Loam (pH 6.6)';

          const created: FieldPlot = {
            id: `FLD-${Math.random().toString(36).substring(2, 7).toUpperCase()}`,
            name,
            size,
            coords,
            crop,
            soil,
            drainage: 'Optimal',
            allocatedLivestock,
            ndviScore: 0.92,
            npk: { n: 105, p: 40, k: 80 }
          };

          setFieldList([created, ...fieldList]);
          setIsModalOpen(false);
          alert(`Field plot ${name} created with allocated livestock!`);
        }}
        submitLabel="Register Field Plot"
      >
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <Input id="field-name-input" label="Field Sector Name" placeholder="e.g. West Meadow - Delta" />
          <Input id="field-size-input" label="Acreage Size" placeholder="30 Acres" />
          <Input id="field-coords-input" label="GPS Coordinates" placeholder="36.3210° E, 0.2850° S" />
          <Input id="field-crop-input" label="Planned Crop / Pasture" placeholder="Maize / Pasture Grass" />
          <Input id="field-stock-input" label="Allocated Livestock" placeholder="e.g. 15 Dairy Cattle" />
          <Input id="field-soil-input" label="Soil Profile & pH" placeholder="Loam Soil (pH 6.6)" />
          <Input id="field-drainage-input" label="Drainage Rating" placeholder="Optimal / High" />
          <Input id="field-water-input" label="Irrigation Source" placeholder="Drip Irrigation" />
        </div>
      </ModalForm>
    </div>
  );
}
