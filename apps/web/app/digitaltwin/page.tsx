'use client';

import React, { useState, useEffect } from 'react';
import AppLayout from '../../components/layout/AppLayout';
import { 
  Box, Eye, Layers, Activity, Zap, Cpu, Wrench, Droplet, Sprout, 
  Beef, Sun, Wind, ChevronRight, Play, RotateCcw, AlertTriangle, ShieldCheck, 
  CheckCircle2, Plus, Trash2, Sliders, RefreshCw 
} from 'lucide-react';
import { StatusBadge, DetailDrawer, useToast } from '@farmerp/ui';
import { PageHeader, KpiGrid, PageToolbar, DataStateWrapper, ModalShell, ConfirmDialog } from '../../components/page';
import { api } from '../../services/api';
import styles from './digitaltwin.module.css';

interface TwinEntity {
  id: string;
  name: string;
  category: 'Field' | 'Silo' | 'Fleet' | 'Livestock' | 'Weather';
  status: 'Optimal' | 'Warning' | 'Maintenance Due';
  metrics: Record<string, string>;
  operator?: string;
  assignedTasksCount: number;
  lastUpdated: string;
  coordsText: string;
}

const TWIN_ENTITIES: Record<string, TwinEntity> = {
  field1: {
    id: 'FLD-MAL-01',
    name: 'North Field Sector Alpha (Maize)',
    category: 'Field',
    status: 'Optimal',
    metrics: { 'Acreage': '45 Acres (18.2 ha)', 'NDVI Vegetative': '0.84 (84% Healthy)', 'Soil Moisture': '38% Optimal', 'Soil NPK': 'N:120, P:45, K:90 kg/ha' },
    assignedTasksCount: 2,
    lastUpdated: '2 mins ago',
    coordsText: '36.3218° E, 0.2894° S',
  },
  silo1: {
    id: 'SILO-02',
    name: 'Main Storage Silo #2 (Maize Grain)',
    category: 'Silo',
    status: 'Optimal',
    metrics: { 'Capacity': '500 Tons', 'Fill Level': '380 Tons (76%)', 'Internal Temp': '18.4 °C', 'Humidity': '54% Optimal' },
    assignedTasksCount: 1,
    lastUpdated: 'Just now',
    coordsText: 'Central Grain Hub Pen 4',
  },
  tractor1: {
    id: 'FLEET-TR-04',
    name: 'John Deere 8R Heavy Duty Tractor #T-04',
    category: 'Fleet',
    status: 'Maintenance Due',
    metrics: { 'Engine Hours': '1,650 hrs', 'Fuel Tank Level': '45%', 'Oil Pressure': '52 PSI', 'Next Service': '20 hrs overdue' },
    operator: 'John Smith (Driver #1)',
    assignedTasksCount: 3,
    lastUpdated: '1 min ago',
    coordsText: 'North Field Perimeter Sector A',
  },
  dairy1: {
    id: 'BARN-DAIRY-01',
    name: 'High-Yield Dairy Livestock Barn #1',
    category: 'Livestock',
    status: 'Optimal',
    metrics: { 'Herd Size': '42 Head Jersey Cows', 'Daily Milk Yield': '1,240 Liters', 'Ambient Temp': '21.0 °C', 'Ventilation': 'Active Airflow' },
    operator: 'Dr. Michael Brown (Senior Vet)',
    assignedTasksCount: 1,
    lastUpdated: '4 mins ago',
    coordsText: 'South Paddock Complex',
  },
  weather1: {
    id: 'SENS-WX-01',
    name: 'On-Farm IoT Weather Telemetry Station',
    category: 'Weather',
    status: 'Optimal',
    metrics: { 'Air Temp': '22.4 °C', 'Relative Humidity': '64%', 'Wind Speed': '12.8 km/h NW', 'Solar Irradiance': '850 W/m²' },
    assignedTasksCount: 0,
    lastUpdated: 'Live Streaming',
    coordsText: 'HQ Radio Mast Height 10m',
  },
};

export default function DigitalTwinPage() {
  const toast = useToast();
  const [selectedEntityKey, setSelectedEntityKey] = useState<string>('field1');
  const [viewMode, setViewMode] = useState<'2d' | '3d'>('3d');
  const [layers, setLayers] = useState({ fields: true, sensors: true, fleet: true, silos: true });
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState<'overview' | 'telemetry' | 'alerts' | 'tasks' | 'maintenance' | 'history'>('overview');
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [activeScenario, setActiveScenario] = useState<string | null>(null);

  const [entities, setEntities] = useState<Record<string, TwinEntity>>(TWIN_ENTITIES);

  useEffect(() => {
    async function loadTwin() {
      try {
        const data: any = await api.get('copilot/digital-twin/default-farm');
        if (data && data.fields) {
          const updated: Record<string, TwinEntity> = { ...TWIN_ENTITIES };
          if (Array.isArray(data.fields) && data.fields.length > 0) {
            updated.field1 = {
              ...TWIN_ENTITIES.field1,
              name: `${data.fields[0].name || 'Primary Sector'} (${data.fields[0].cropType || 'Crop'})`,
              metrics: {
                ...TWIN_ENTITIES.field1.metrics,
                'NDVI Vegetative': `${(data.ndviIndex || 0.84 * 100).toFixed(0)}% Healthy`,
                'Soil Moisture': `${data.soilMoisturePercentage || 38}% Optimal`,
              }
            };
          }
          setEntities(updated);
        }
      } catch (e) {
        console.warn('Backend fetch digital twin failed, using local twin defaults:', e);
      }
    }
    loadTwin();
  }, []);

  const entity = entities[selectedEntityKey] || entities.field1;

  const toggleLayer = (key: keyof typeof layers) => {
    setLayers(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSimulateScenario = (scenName: string) => {
    setActiveScenario(scenName);
    toast.success(`What-If Simulation Active: ${scenName}. Telemetry maps recalculated.`);
  };

  return (
    <AppLayout>
      <div className={styles.container}>
        <PageHeader
          title="Digital Twin 3D Farm Environment"
          subtitle="Real-time telemetry, spatial asset tracking, predictive sensor overlays, and what-if scenario simulation."
        />

        {/* TWIN TOOLBAR */}
        <div className={styles.twinToolbar}>
          <div className={styles.toolbarGroup}>
            <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)' }}>FARM ESTATE:</span>
            <span style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--text-primary)', background: 'var(--bg-base)', padding: '4px 10px', borderRadius: '8px', border: '1px solid var(--border-subtle)' }}>
              Malibu Enterprise HQ (110 ha)
            </span>
          </div>

          <div className={styles.toolbarGroup}>
            <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)' }}>VIEW MODE:</span>
            <div style={{ display: 'flex', gap: '4px', background: 'var(--bg-base)', padding: '3px', borderRadius: '8px', border: '1px solid var(--border-subtle)' }}>
              <button
                onClick={() => setViewMode('2d')}
                style={{ padding: '4px 10px', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 700, border: 'none', background: viewMode === '2d' ? 'var(--color-primary)' : 'transparent', color: viewMode === '2d' ? 'white' : 'var(--text-muted)', cursor: 'pointer' }}
              >
                2D Isometric
              </button>
              <button
                onClick={() => setViewMode('3d')}
                style={{ padding: '4px 10px', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 700, border: 'none', background: viewMode === '3d' ? 'var(--color-primary)' : 'transparent', color: viewMode === '3d' ? 'white' : 'var(--text-muted)', cursor: 'pointer' }}
              >
                3D Render Engine
              </button>
            </div>
          </div>
        </div>

        {/* 3-PANEL TWIN WORKSPACE */}
        <div className={styles.twinWorkspace}>
          {/* Left Panel: Layers & Asset Health */}
          <div className={styles.layerPanel}>
            <span style={{ fontSize: '0.8rem', fontWeight: 800, color: 'var(--text-primary)' }}>SPATIAL LAYERS & VISIBILITY</span>

            <div className={styles.layerItem} onClick={() => toggleLayer('fields')}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Sprout size={16} style={{ color: '#22C55E' }} /> Field Parcels
              </div>
              <input type="checkbox" checked={layers.fields} readOnly />
            </div>

            <div className={styles.layerItem} onClick={() => toggleLayer('silos')}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Box size={16} style={{ color: '#3B82F6' }} /> Storage Silos
              </div>
              <input type="checkbox" checked={layers.silos} readOnly />
            </div>

            <div className={styles.layerItem} onClick={() => toggleLayer('fleet')}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Wrench size={16} style={{ color: '#F59E0B' }} /> Fleet Machinery
              </div>
              <input type="checkbox" checked={layers.fleet} readOnly />
            </div>

            <div className={styles.layerItem} onClick={() => toggleLayer('sensors')}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Cpu size={16} style={{ color: '#A855F7' }} /> IoT Sensor Mesh
              </div>
              <input type="checkbox" checked={layers.sensors} readOnly />
            </div>

            <div style={{ marginTop: 'auto', background: 'var(--bg-base)', padding: '12px', borderRadius: '10px', border: '1px solid var(--border-subtle)', fontSize: '0.8rem' }}>
              <span style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)' }}>ACTIVE ASSET HEALTH</span>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '6px' }}>
                <span style={{ color: 'var(--text-primary)' }}>Optimal:</span>
                <strong style={{ color: '#22C55E' }}>4 Units</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '2px' }}>
                <span style={{ color: 'var(--text-primary)' }}>Maintenance Due:</span>
                <strong style={{ color: '#F59E0B' }}>1 Unit</strong>
              </div>
            </div>
          </div>

          {/* Center Panel: Interactive SVG Spatial Map Scene */}
          <div className={styles.canvasContainer}>
            <svg className={styles.twinSvg} viewBox="0 0 1000 600">
              <defs>
                <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(255, 255, 255, 0.04)" strokeWidth="1" />
                </pattern>
                <linearGradient id="fieldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#10B981" stopOpacity="0.3" />
                  <stop offset="100%" stopColor="#059669" stopOpacity="0.1" />
                </linearGradient>
              </defs>

              <rect width="100%" height="100%" fill="url(#grid)" />

              {/* FIELD POLYGONS */}
              {layers.fields && (
                <g onClick={() => setSelectedEntityKey('field1')}>
                  <polygon points="120,80 420,60 460,280 140,320" fill="url(#fieldGrad)" stroke="#10B981" strokeWidth="2" />
                  <text x="260" y="180" fill="white" fontSize="14" fontWeight="800" textAnchor="middle">North Field Alpha (Maize)</text>
                  <text x="260" y="200" fill="#10B981" fontSize="11" textAnchor="middle">NDVI 84% • 45 Acres</text>
                </g>
              )}

              {/* SILO BUILDING */}
              {layers.silos && (
                <g onClick={() => setSelectedEntityKey('silo1')}>
                  <circle cx="620" cy="180" r="45" fill="rgba(59, 130, 246, 0.2)" stroke="#3B82F6" strokeWidth="2.5" />
                  <text x="620" y="175" fill="white" fontSize="12" fontWeight="800" textAnchor="middle">Grain Silo #2</text>
                  <text x="620" y="192" fill="#3B82F6" fontSize="10" textAnchor="middle">380 / 500 Tons</text>
                </g>
              )}

              {/* TRACTOR FLEET */}
              {layers.fleet && (
                <g onClick={() => setSelectedEntityKey('tractor1')}>
                  <rect x="740" y="320" width="130" height="70" rx="12" fill="rgba(245, 158, 11, 0.2)" stroke="#F59E0B" strokeWidth="2" />
                  <text x="805" y="352" fill="white" fontSize="12" fontWeight="800" textAnchor="middle">Tractor #T-04</text>
                  <text x="805" y="368" fill="#F59E0B" fontSize="10" textAnchor="middle">Service Due (45% Fuel)</text>
                </g>
              )}

              {/* DAIRY BARN */}
              <g onClick={() => setSelectedEntityKey('dairy1')}>
                <rect x="220" y="380" width="180" height="110" rx="14" fill="rgba(168, 85, 247, 0.2)" stroke="#A855F7" strokeWidth="2" />
                <text x="310" y="430" fill="white" fontSize="13" fontWeight="800" textAnchor="middle">Dairy Barn #1</text>
                <text x="310" y="448" fill="#A855F7" fontSize="10" textAnchor="middle">42 Cattle • 1,240 L/day</text>
              </g>

              {/* WEATHER SENSOR MAST */}
              {layers.sensors && (
                <g onClick={() => setSelectedEntityKey('weather1')}>
                  <circle cx="850" cy="110" r="28" fill="rgba(34, 197, 94, 0.2)" stroke="#22C55E" strokeWidth="2" />
                  <text x="850" y="114" fill="#22C55E" fontSize="11" fontWeight="800" textAnchor="middle">IoT WX-01</text>
                </g>
              )}
            </svg>
          </div>

          {/* Right Panel: Entity Inspector Drawer */}
          <div className={styles.inspectorPanel}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '10px' }}>
              <div>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>ENTITY INSPECTOR</span>
                <h3 style={{ margin: '2px 0 0 0', fontSize: '1.1rem', color: 'var(--text-primary)', fontWeight: 800 }}>{entity.name}</h3>
              </div>
              <StatusBadge status={entity.status === 'Optimal' ? 'success' : 'warning'} label={entity.status} />
            </div>

            <div style={{ background: 'var(--bg-base)', padding: '10px', borderRadius: '10px', border: '1px solid var(--border-subtle)', fontSize: '0.8rem' }}>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Coordinates / Location</span>
              <strong style={{ display: 'block', color: 'var(--text-primary)', marginTop: '2px' }}>{entity.coordsText}</strong>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>LIVE TELEMETRY METRICS</span>
              {Object.entries(entity.metrics).map(([key, val]) => (
                <div key={key} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 10px', background: 'var(--bg-base)', borderRadius: '8px', fontSize: '0.8rem' }}>
                  <span style={{ color: 'var(--text-muted)' }}>{key}:</span>
                  <strong style={{ color: 'var(--text-primary)' }}>{val}</strong>
                </div>
              ))}
            </div>

            {entity.operator && (
              <div style={{ background: 'var(--bg-base)', padding: '10px', borderRadius: '10px', border: '1px solid var(--border-subtle)', fontSize: '0.8rem' }}>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Assigned Operator / Vet</span>
                <strong style={{ display: 'block', color: 'var(--color-primary-light)', marginTop: '2px' }}>{entity.operator}</strong>
              </div>
            )}

            <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <button
                className={styles.actionBtn}
                onClick={() => { setDrawerTab('overview'); setDrawerOpen(true); }}
              >
                Inspect Full Entity Workspace →
              </button>
            </div>
          </div>
        </div>

        {/* BOTTOM PANEL: SCENARIO SIMULATOR & TELEMETRY TIMELINE */}
        <div className={styles.bottomPanel}>
          <div>
            <span style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)' }}>WHAT-IF SCENARIO SIMULATOR</span>
            <h4 style={{ margin: '2px 0 0 0', fontSize: '0.95rem', color: 'var(--text-primary)', fontWeight: 700 }}>
              Simulate Environmental & Operational Stresses
            </h4>
          </div>

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <button className={styles.scenarioBtn} onClick={() => handleSimulateScenario('30-Day Heatwave & Drought')}>
              <Sun size={14} style={{ color: '#F59E0B' }} /> Simulate Drought (Heatwave)
            </button>
            <button className={styles.scenarioBtn} onClick={() => handleSimulateScenario('50mm Heavy Precipitation')}>
              <Droplet size={14} style={{ color: '#3B82F6' }} /> Simulate Heavy Rainfall
            </button>
            <button className={styles.scenarioBtn} onClick={() => handleSimulateScenario('Fall Armyworm Outbreak')}>
              <AlertTriangle size={14} style={{ color: '#EF4444' }} /> Simulate Pest Outbreak
            </button>
          </div>
        </div>

        {/* RICH 6-TAB ENTITY DETAIL DRAWER */}
        <DetailDrawer
          isOpen={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          title={entity ? entity.name : 'Digital Twin Entity Profile'}
          footer={
            <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
              <button
                onClick={() => setDeleteConfirmOpen(true)}
                style={{ background: 'rgba(239, 68, 68, 0.15)', color: '#EF4444', border: '1px solid rgba(239, 68, 68, 0.3)', padding: '6px 12px', borderRadius: '8px', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
              >
                <Trash2 size={14} /> Remove Entity
              </button>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button onClick={() => setDrawerOpen(false)} style={{ padding: '6px 12px', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)', cursor: 'pointer', fontSize: '0.8rem' }}>
                  Close
                </button>
                <button onClick={() => { setDrawerOpen(false); toast.success('Service inspection scheduled!'); }} style={{ padding: '6px 14px', borderRadius: '8px', background: 'var(--color-primary)', color: 'white', border: 'none', fontWeight: 700, cursor: 'pointer', fontSize: '0.8rem' }}>
                  Schedule Service / Task
                </button>
              </div>
            </div>
          }
        >
          {entity && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div style={{ background: 'var(--bg-base)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--border-subtle)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>ID: {entity.id}</span>
                  <StatusBadge status={entity.status === 'Optimal' ? 'success' : 'warning'} label={entity.status} />
                </div>
                <h3 style={{ margin: '0 0 4px 0', fontSize: '1.2rem', color: 'var(--text-primary)', fontWeight: 800 }}>{entity.name}</h3>
                <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Category: {entity.category} • Location: {entity.coordsText}</p>
              </div>

              {/* Sub-Tabs */}
              <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '8px', overflowX: 'auto' }}>
                {(['overview', 'telemetry', 'alerts', 'tasks', 'maintenance', 'history'] as const).map(tab => (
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
                  {Object.entries(entity.metrics).map(([k, v]) => (
                    <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--border-subtle)' }}>
                      <span style={{ color: 'var(--text-muted)' }}>{k}:</span>
                      <strong style={{ color: 'var(--text-primary)' }}>{v}</strong>
                    </div>
                  ))}
                </div>
              )}

              {drawerTab === 'telemetry' && (
                <div style={{ background: 'var(--bg-base)', padding: '1rem', borderRadius: '10px', border: '1px solid var(--border-subtle)', fontSize: '0.85rem' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>REALTIME TELEMETRY STREAM</span>
                  <p style={{ margin: '6px 0 0 0', color: 'var(--text-primary)' }}>Streaming status: <strong>Live IoT Sensor Mesh Online</strong></p>
                  <p style={{ margin: '4px 0 0 0', color: 'var(--color-primary-light)', fontWeight: 700 }}>Telemetry packets transmitted: 1,420 msgs/hr</p>
                </div>
              )}

              {drawerTab === 'alerts' && (
                <div style={{ background: 'var(--bg-base)', padding: '1rem', borderRadius: '10px', border: '1px solid var(--border-subtle)', fontSize: '0.85rem' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>ACTIVE ENTITY ALERTS</span>
                  <p style={{ margin: '6px 0 0 0', color: 'var(--text-primary)' }}>{entity.status === 'Maintenance Due' ? 'Oil Change & Hydraulic Filter Replacement Overdue' : 'No active alerts detected.'}</p>
                </div>
              )}

              {drawerTab === 'tasks' && (
                <div style={{ background: 'var(--bg-base)', padding: '1rem', borderRadius: '10px', border: '1px solid var(--border-subtle)', fontSize: '0.85rem' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>LINKED FIELD & FLEET TASKS</span>
                  <p style={{ margin: '6px 0 0 0', color: 'var(--text-primary)' }}>{entity.assignedTasksCount} task(s) allocated.</p>
                </div>
              )}

              {drawerTab === 'maintenance' && (
                <div style={{ background: 'var(--bg-base)', padding: '1rem', borderRadius: '10px', border: '1px solid var(--border-subtle)', fontSize: '0.85rem' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>PREVENTIVE SERVICE SCHEDULE</span>
                  <p style={{ margin: '6px 0 0 0', color: 'var(--text-primary)' }}>Last serviced on 2026-06-15. Next service interval at 1,630 hrs.</p>
                </div>
              )}

              {drawerTab === 'history' && (
                <div style={{ background: 'var(--bg-base)', padding: '1rem', borderRadius: '10px', border: '1px solid var(--border-subtle)', fontSize: '0.85rem' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>ENTITY AUDIT TRAIL</span>
                  <p style={{ margin: '6px 0 0 0', color: 'var(--text-primary)' }}>Asset registered by Timothy Kipsorem on 2026-01-10.</p>
                </div>
              )}
            </div>
          )}
        </DetailDrawer>

        <ConfirmDialog
          isOpen={deleteConfirmOpen}
          onClose={() => setDeleteConfirmOpen(false)}
          onConfirm={() => {
            if (entity) {
              setDrawerOpen(false);
              toast.success(`Entity ${entity.name} removed.`);
            }
          }}
          title="Remove Twin Entity?"
          description="Are you sure you want to remove this entity from Digital Twin tracking?"
          confirmLabel="Remove Entity"
        />
      </div>
    </AppLayout>
  );
}
