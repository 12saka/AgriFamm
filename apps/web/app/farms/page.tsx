'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { 
  Building, MapPin, Plus, ChevronDown, Layers, Sprout, Droplet, 
  Leaf, ShieldCheck, User, Compass, Mountain, Thermometer, Waves, 
  CheckCircle2, Sun, CloudSun, CloudRain, TrendingUp, DollarSign, 
  Beef, Wrench, Calendar, Sparkles, ArrowRight, Eye, Check, X, 
  RotateCcw, Maximize2, Shield, Activity, FileText, Clock, Trash2, Edit3 
} from 'lucide-react';
import { Input, StatusBadge, DetailDrawer } from '@farmerp/ui';
import { PageHeader, KpiGrid, PageToolbar, DataStateWrapper, ModalShell, ConfirmDialog } from '../../components/page';
import styles from './farms.module.css';

interface FarmEstate {
  id: string;
  name: string;
  owner: string;
  regNumber: string;
  location: string;
  size: string;
  coords: string;
  altitude: string;
  soilType: string;
  waterSources: string;
  status: string;
  activeFieldsCount: number;
  cropVarietiesCount: number;
  livestockCount: number;
  monthlyRevenue: number;
}

const FARMS_DATA: FarmEstate[] = [
  {
    id: 'FRM-MAL-01',
    name: 'Malibu Headquarters Estate',
    owner: 'Timothy Kipsorem',
    regNumber: 'REG-KE-948201',
    location: 'Eldoret, Uasin Gishu County, Kenya',
    size: '110 Hectares',
    coords: '0.5143° N, 35.2698° E',
    altitude: '2,200 m ASL',
    soilType: 'Clay Loam (Rich Humus, pH 6.5)',
    waterSources: 'Borehole, River Diversion, Drip Irrigation',
    status: 'Active Operational',
    activeFieldsCount: 4,
    cropVarietiesCount: 6,
    livestockCount: 42,
    monthlyRevenue: 148000,
  },
  {
    id: 'FRM-NAK-02',
    name: 'Nakuru Highlands Farm',
    owner: 'Timothy Kipsorem',
    regNumber: 'REG-KE-884210',
    location: 'Nakuru Highlands, Rift Valley, Kenya',
    size: '80 Hectares',
    coords: '0.2831° S, 36.0821° E',
    altitude: '1,850 m ASL',
    soilType: 'Volcanic Ash Loam (pH 6.4)',
    waterSources: 'Rainfed & Sprinkler Network',
    status: 'Active Operational',
    activeFieldsCount: 3,
    cropVarietiesCount: 4,
    livestockCount: 64,
    monthlyRevenue: 96000,
  },
  {
    id: 'FRM-KER-03',
    name: 'Kericho Tea & Timber Estate',
    owner: 'Timothy Kipsorem',
    regNumber: 'REG-KE-772901',
    location: 'Kericho County, High Altitude Tea Belt',
    size: '250 Hectares',
    coords: '0.3689° S, 35.2861° E',
    altitude: '2,100 m ASL',
    soilType: 'Acidic Volcanic Loam (pH 5.2)',
    waterSources: 'Highland Stream & Micro-Dams',
    status: 'Active Operational',
    activeFieldsCount: 5,
    cropVarietiesCount: 3,
    livestockCount: 0,
    monthlyRevenue: 245000,
  },
];

export default function FarmsPage() {
  const router = useRouter();
  const [farms, setFarms] = useState<FarmEstate[]>(FARMS_DATA);
  const [selectedFarm, setSelectedFarm] = useState<FarmEstate | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [drawerTab, setDrawerTab] = useState<'profile' | 'land' | 'crops' | 'assets' | 'finance' | 'docs' | 'history'>('profile');
  const [mapType, setMapType] = useState<'satellite' | 'map'>('satellite');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedFarm = localStorage.getItem('agrifamm_farm_name');
      const savedOwner = localStorage.getItem('agrifamm_farmer_name');
      const savedSize = localStorage.getItem('agrifamm_farm_size');
      const savedLoc = localStorage.getItem('agrifamm_location');
      
      if (savedFarm || savedOwner || savedSize || savedLoc) {
        setFarms(prev => prev.map(f => {
          if (f.id === 'FRM-MAL-01') {
            return {
              ...f,
              name: savedFarm || f.name,
              owner: savedOwner || f.owner,
              size: savedSize || f.size,
              location: savedLoc || f.location,
            };
          }
          return f;
        }));
      }
    }
  }, []);

  const filteredFarms = farms.filter(f => 
    f.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    f.location.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleInspectFarm = (farm: FarmEstate) => {
    setSelectedFarm(farm);
    setDrawerOpen(true);
    setDrawerTab('profile');
  };

  const primaryFarm = farms[0] || FARMS_DATA[0];

  return (
    <div className={styles.container}>
      {/* 1. STANDARDIZED HEADER BAR */}
      <PageHeader
        title="Farms Overview & Estates Cockpit"
        subtitle="Manage your agricultural plots, commercial headquarters, registration licenses, and associated field parcels."
        primaryAction={{
          label: 'Register New Farm Estate',
          icon: <Plus size={16} />,
          onClick: () => setShowAddModal(true),
        }}
        secondaryActions={[
          {
            label: 'View Digital Twin 3D',
            icon: <Layers size={16} />,
            onClick: () => router.push('/digitaltwin'),
          }
        ]}
      />

      {/* 2. STANDARDIZED KPI GRID */}
      <KpiGrid columns={6}>
        <div className={styles.kpiCard}>
          <div className={styles.kpiHeader}>
            <div className={styles.kpiIconBox}><Building size={20} /></div>
          </div>
          <span className={styles.kpiTitle}>Registered Estates</span>
          <div className={styles.kpiValRow}>
            <span className={styles.kpiValue}>{farms.length} Estates</span>
          </div>
          <span className={styles.kpiSubtext}>Commercial Verified ✓</span>
        </div>

        <div className={styles.kpiCard}>
          <div className={styles.kpiHeader}>
            <div className={styles.kpiIconBox}><Layers size={20} /></div>
          </div>
          <span className={styles.kpiTitle}>Total Land Acreage</span>
          <div className={styles.kpiValRow}>
            <span className={styles.kpiValue}>440 Hectares</span>
            <span className={styles.kpiTrendUp}>▲ 12%</span>
          </div>
          <span className={styles.kpiSubtext}>vs last season</span>
        </div>

        <div className={styles.kpiCard}>
          <div className={styles.kpiHeader}>
            <div className={styles.kpiIconBox}><Sprout size={20} /></div>
          </div>
          <span className={styles.kpiTitle}>Active Field Parcels</span>
          <div className={styles.kpiValRow}>
            <span className={styles.kpiValue}>12 Parcels</span>
            <span className={styles.kpiTrendUp}>▲ 8%</span>
          </div>
          <span className={styles.kpiSubtext}>100% Cultivated</span>
        </div>

        <div className={styles.kpiCard}>
          <div className={styles.kpiHeader}>
            <div className={styles.kpiIconBox}><Beef size={20} /></div>
          </div>
          <span className={styles.kpiTitle}>Livestock Units</span>
          <div className={styles.kpiValRow}>
            <span className={styles.kpiValue}>106 Animals</span>
          </div>
          <span className={styles.kpiSubtext}>Dairy & Poultry</span>
        </div>

        <div className={styles.kpiCard}>
          <div className={styles.kpiHeader}>
            <div className={styles.kpiIconBox}><DollarSign size={20} /></div>
          </div>
          <span className={styles.kpiTitle}>Monthly Revenue</span>
          <div className={styles.kpiValRow}>
            <span className={styles.kpiValue}>$489,000</span>
            <span className={styles.kpiTrendUp}>▲ 15%</span>
          </div>
          <span className={styles.kpiSubtext}>Combined Cashflow</span>
        </div>

        <div className={styles.kpiCard}>
          <div className={styles.kpiHeader}>
            <div className={styles.kpiIconBox}><ShieldCheck size={20} /></div>
          </div>
          <span className={styles.kpiTitle}>Enterprise Status</span>
          <div className={styles.kpiValRow}>
            <span className={styles.kpiValue} style={{ fontSize: '1.1rem' }}>Active Commercial</span>
          </div>
          <span className={styles.kpiSubtext}>License KE-948201</span>
        </div>
      </KpiGrid>

      <PageToolbar
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder="Search farm name or location..."
      />

      {/* 3. 3-COLUMN MAIN ROW: HEADQUARTERS PROFILE, SATELLITE MAP, WEATHER */}
      <section className={styles.threeGrid}>
        {/* Left Card: Headquarters Info */}
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <div>
              <div className={styles.cardHeaderLeft}>
                <h3 className={styles.cardTitle}>{primaryFarm.name}</h3>
                <span className={styles.primaryBadge}>Primary HQ</span>
              </div>
              <p className={styles.cardSub}>Registered Commercial Headquarters in {primaryFarm.location}</p>
            </div>
          </div>

          <div className={styles.infoList}>
            <div className={styles.infoRow}>
              <span className={styles.infoLabel}><User size={15} /> Registered Owner:</span>
              <span className={styles.infoVal}>{primaryFarm.owner}</span>
            </div>
            <div className={styles.infoRow}>
              <span className={styles.infoLabel}><MapPin size={15} /> Location:</span>
              <span className={styles.infoVal}>{primaryFarm.location}</span>
            </div>
            <div className={styles.infoRow}>
              <span className={styles.infoLabel}><Compass size={15} /> Coordinates:</span>
              <span className={styles.infoVal}>{primaryFarm.coords}</span>
            </div>
            <div className={styles.infoRow}>
              <span className={styles.infoLabel}><Layers size={15} /> Total Size / Area:</span>
              <span className={styles.infoVal}>{primaryFarm.size}</span>
            </div>
            <div className={styles.infoRow}>
              <span className={styles.infoLabel}><Mountain size={15} /> Altitude:</span>
              <span className={styles.infoVal}>{primaryFarm.altitude}</span>
            </div>
            <div className={styles.infoRow}>
              <span className={styles.infoLabel}><Thermometer size={15} /> Soil Profile:</span>
              <span className={styles.infoVal}>{primaryFarm.soilType}</span>
            </div>
            <div className={styles.infoRow} style={{ borderBottom: 'none' }}>
              <span className={styles.infoLabel}><CheckCircle2 size={15} /> Operational Status:</span>
              <span className={styles.infoVal} style={{ color: '#22C55E' }}>
                <span className={styles.statusDotGreen} /> Active Operational
              </span>
            </div>
          </div>

          <div className={styles.hqActionRow}>
            <button className={styles.editBtn} onClick={() => handleInspectFarm(primaryFarm)}>
              Inspect Full Profile
            </button>
            <button className={styles.profileBtn} onClick={() => router.push('/settings')}>
              Enterprise Settings
            </button>
          </div>
        </div>

        {/* Middle Card: Farm Location & Field Map */}
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <h3 className={styles.cardTitle}>Farm Geospatial Satellite Overview</h3>
            <div className={styles.mapToggleBar}>
              <button 
                className={`${styles.mapToggleBtn} ${mapType === 'satellite' ? styles.mapToggleActive : ''}`}
                onClick={() => setMapType('satellite')}
              >
                Satellite
              </button>
              <button 
                className={`${styles.mapToggleBtn} ${mapType === 'map' ? styles.mapToggleActive : ''}`}
                onClick={() => setMapType('map')}
              >
                Map
              </button>
            </div>
          </div>

          <div className={styles.mapFrame}>
            <div className={styles.mapOverlayField1} onClick={() => router.push('/fields')}>
              <Sprout size={14} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '4px' }} />
              <strong>Maize Field A</strong>
              <div style={{ fontSize: '0.65rem', opacity: 0.9 }}>18.2 ha</div>
            </div>

            <div className={styles.mapOverlayField2} onClick={() => router.push('/fields')}>
              <Sprout size={14} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '4px' }} />
              <strong>Beans Field</strong>
              <div style={{ fontSize: '0.65rem', opacity: 0.9 }}>8.3 ha</div>
            </div>

            <div className={styles.mapOverlayField3} onClick={() => router.push('/fields')}>
              <Beef size={14} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '4px' }} />
              <strong>Dairy Unit</strong>
              <div style={{ fontSize: '0.65rem', opacity: 0.9 }}>15.2 ha</div>
            </div>

            <div className={styles.mapLegendBox}>
              <div className={styles.mapLegendTitle}>Field Legend</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                <div><span className={styles.legendDot} style={{ background: '#22C55E' }} /> Maize</div>
                <div><span className={styles.legendDot} style={{ background: '#16A34A' }} /> Beans</div>
                <div><span className={styles.legendDot} style={{ background: '#84CC16' }} /> Pasture</div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Card: Registered Estates Directory List */}
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <h3 className={styles.cardTitle}>Registered Farm Estates</h3>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>{filteredFarms.length} Active</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {filteredFarms.map(f => (
              <div key={f.id} style={{ background: 'var(--bg-base)', border: '1px solid var(--border-subtle)', padding: '12px', borderRadius: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)' }}>{f.name}</h4>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{f.location} • {f.size}</span>
                </div>
                <button
                  onClick={() => handleInspectFarm(f)}
                  style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', padding: '6px 12px', borderRadius: '8px', fontSize: '0.75rem', fontWeight: 700, color: 'var(--color-primary-light)', cursor: 'pointer' }}
                >
                  View Details
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* RICH MULTI-TAB FARM DETAIL DRAWER */}
      <DetailDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={selectedFarm ? selectedFarm.name : 'Farm Estate Profile'}
        footer={
          <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
            <button
              onClick={() => setDeleteConfirmOpen(true)}
              style={{ background: 'rgba(239, 68, 68, 0.15)', color: '#EF4444', border: '1px solid rgba(239, 68, 68, 0.3)', padding: '6px 12px', borderRadius: '8px', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
            >
              <Trash2 size={14} /> Unregister Estate
            </button>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button onClick={() => setDrawerOpen(false)} style={{ padding: '6px 12px', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)', cursor: 'pointer', fontSize: '0.8rem' }}>
                Close
              </button>
              <button onClick={() => { setDrawerOpen(false); setShowAddModal(true); }} style={{ padding: '6px 14px', borderRadius: '8px', background: 'var(--color-primary)', color: 'white', border: 'none', fontWeight: 700, cursor: 'pointer', fontSize: '0.8rem' }}>
                Edit Details
              </button>
            </div>
          </div>
        }
      >
        {selectedFarm && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {/* Header Summary */}
            <div style={{ background: 'var(--bg-base)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--border-subtle)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>Reg #: {selectedFarm.regNumber}</span>
                <StatusBadge status="success" label={selectedFarm.status} />
              </div>
              <h3 style={{ margin: '0 0 4px 0', fontSize: '1.2rem', color: 'var(--text-primary)', fontWeight: 800 }}>{selectedFarm.name}</h3>
              <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{selectedFarm.location}</p>
            </div>

            {/* Quick Summary Cards (2x2 Grid) */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <div style={{ background: 'var(--bg-surface)', padding: '0.85rem', borderRadius: '10px', border: '1px solid var(--border-subtle)' }}>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Total Acreage / Size</span>
                <strong style={{ display: 'block', fontSize: '1.1rem', color: 'var(--text-primary)', marginTop: '2px' }}>{selectedFarm.size}</strong>
              </div>
              <div style={{ background: 'var(--bg-surface)', padding: '0.85rem', borderRadius: '10px', border: '1px solid var(--border-subtle)' }}>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Active Field Parcels</span>
                <strong style={{ display: 'block', fontSize: '1.1rem', color: 'var(--color-primary-light)', marginTop: '2px' }}>{selectedFarm.activeFieldsCount} Parcels</strong>
              </div>
              <div style={{ background: 'var(--bg-surface)', padding: '0.85rem', borderRadius: '10px', border: '1px solid var(--border-subtle)' }}>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Livestock Herd</span>
                <strong style={{ display: 'block', fontSize: '1.1rem', color: 'var(--text-primary)', marginTop: '2px' }}>{selectedFarm.livestockCount} Animals</strong>
              </div>
              <div style={{ background: 'var(--bg-surface)', padding: '0.85rem', borderRadius: '10px', border: '1px solid var(--border-subtle)' }}>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Monthly Revenue</span>
                <strong style={{ display: 'block', fontSize: '1.1rem', color: 'var(--color-primary-light)', marginTop: '2px' }}>${selectedFarm.monthlyRevenue.toLocaleString()}</strong>
              </div>
            </div>

            {/* Sub-Tabs Selector */}
            <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '8px', overflowX: 'auto' }}>
              {(['profile', 'land', 'crops', 'assets', 'finance', 'docs', 'history'] as const).map(tab => (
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

            {drawerTab === 'profile' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.85rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--border-subtle)' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Registered Owner:</span>
                  <strong style={{ color: 'var(--text-primary)' }}>{selectedFarm.owner}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--border-subtle)' }}>
                  <span style={{ color: 'var(--text-muted)' }}>GPS Coordinates:</span>
                  <strong style={{ color: 'var(--text-primary)' }}>{selectedFarm.coords}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--border-subtle)' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Altitude:</span>
                  <strong style={{ color: 'var(--text-primary)' }}>{selectedFarm.altitude}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--border-subtle)' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Soil Profile:</span>
                  <strong style={{ color: 'var(--text-primary)' }}>{selectedFarm.soilType}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Water Sources:</span>
                  <strong style={{ color: 'var(--color-primary-light)' }}>{selectedFarm.waterSources}</strong>
                </div>
              </div>
            )}

            {drawerTab === 'land' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.85rem' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>LINKED FIELD PARCELS</span>
                {['North Field Alpha (18.2 ha)', 'East Orchard Beta (8.3 ha)', 'Silo Hill Gamma (24.3 ha)'].map((p, idx) => (
                  <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--bg-base)', padding: '8px 12px', borderRadius: '8px', border: '1px solid var(--border-subtle)' }}>
                    <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{p}</span>
                    <button onClick={() => router.push('/fields')} style={{ background: 'none', border: 'none', color: 'var(--color-primary-light)', cursor: 'pointer', fontSize: '0.75rem', fontWeight: 700 }}>Inspect Parcel →</button>
                  </div>
                ))}
              </div>
            )}

            {drawerTab === 'crops' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.85rem' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>CURRENT SEASON CROP CYCLES</span>
                <div style={{ background: 'var(--bg-base)', padding: '10px', borderRadius: '8px', borderLeft: '3px solid var(--color-primary)' }}>
                  <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>Pioneer H-32 Hybrid Maize</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Vegetative Development Stage • Expected Harvest: Aug 2026</div>
                </div>
              </div>
            )}

            {drawerTab === 'assets' && (
              <div style={{ background: 'var(--bg-base)', padding: '1rem', borderRadius: '10px', border: '1px solid var(--border-subtle)', fontSize: '0.85rem' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>ASSIGNED FLEET & STORAGE</span>
                <p style={{ margin: '6px 0 0 0', color: 'var(--text-primary)' }}>3 Tractors, 1 Harvester, 2 Grain Silos (500 Ton Capacity)</p>
              </div>
            )}

            {drawerTab === 'finance' && (
              <div style={{ background: 'var(--bg-base)', padding: '1rem', borderRadius: '10px', border: '1px solid var(--border-subtle)', fontSize: '0.85rem' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>ESTATE FINANCIAL SUMMARY</span>
                <p style={{ margin: '6px 0 0 0', color: 'var(--text-primary)' }}>Monthly Operating Revenue: <strong>${selectedFarm.monthlyRevenue.toLocaleString()}</strong></p>
                <p style={{ margin: '4px 0 0 0', color: 'var(--color-primary-light)', fontWeight: 700 }}>Profit Margin: 34.2%</p>
              </div>
            )}

            {drawerTab === 'docs' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.85rem' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>COMMERCIAL PERMITS & TITLES</span>
                {['Commercial Land Deed #KE-49201', 'GlobalGAP Certified License 2026', 'Water Rights Diversion Permit'].map((doc, idx) => (
                  <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', background: 'var(--bg-base)', padding: '8px 12px', borderRadius: '8px' }}>
                    <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{doc}</span>
                    <span style={{ color: 'var(--color-primary-light)', fontSize: '0.75rem', fontWeight: 700 }}>Verified ✓</span>
                  </div>
                ))}
              </div>
            )}

            {drawerTab === 'history' && (
              <div style={{ background: 'var(--bg-base)', padding: '1rem', borderRadius: '10px', border: '1px solid var(--border-subtle)', fontSize: '0.85rem' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>ESTATE AUDIT LOG</span>
                <p style={{ margin: '6px 0 0 0', color: 'var(--text-primary)' }}>Registered estate credentials updated by Timothy Kipsorem on 2026-08-01.</p>
              </div>
            )}
          </div>
        )}
      </DetailDrawer>

      {/* REGISTER FARM MODAL */}
      <ModalShell
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="Register New Farm Estate"
        subtitle="Add a new commercial agricultural estate to your enterprise portfolio."
        footer={
          <>
            <button onClick={() => setShowAddModal(false)} style={{ padding: '8px 16px', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)', cursor: 'pointer' }}>
              Cancel
            </button>
            <button
              onClick={() => {
                const nameEl = document.getElementById('farm-name-input') as HTMLInputElement;
                const locEl = document.getElementById('farm-location-input') as HTMLInputElement;
                const sizeEl = document.getElementById('farm-size-input') as HTMLInputElement;

                if (nameEl?.value) {
                  const newFarm: FarmEstate = {
                    id: `FRM-${Math.random().toString(36).substring(2, 7).toUpperCase()}`,
                    name: nameEl.value,
                    owner: 'Timothy Kipsorem',
                    regNumber: 'REG-KE-' + Math.floor(Math.random() * 900000 + 100000),
                    location: locEl?.value || 'Nakuru Region, Kenya',
                    size: sizeEl?.value || '50 Hectares',
                    coords: '0.4500° S, 36.1000° E',
                    altitude: '1,900 m ASL',
                    soilType: 'Loam Soil',
                    waterSources: 'Borehole',
                    status: 'Active Operational',
                    activeFieldsCount: 2,
                    cropVarietiesCount: 2,
                    livestockCount: 15,
                    monthlyRevenue: 45000,
                  };
                  setFarms([newFarm, ...farms]);
                }
                setShowAddModal(false);
                alert('New farm estate registered!');
              }}
              style={{ padding: '8px 18px', borderRadius: '8px', background: 'var(--color-primary)', color: 'white', border: 'none', fontWeight: 700, cursor: 'pointer' }}
            >
              Register Farm
            </button>
          </>
        }
      >
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <Input id="farm-name-input" label="Farm Estate Name" placeholder="e.g. Kericho Tea Estate" />
          <Input id="farm-reg-input" label="Registration License #" placeholder="e.g. AGRI-KE-8842" />
          <Input id="farm-location-input" label="Country & Region" placeholder="e.g. Kericho County, Kenya" />
          <Input id="farm-size-input" label="Total Acreage / Size" placeholder="e.g. 250 Hectares" />
          <Input id="farm-ops-input" label="Primary Operations" placeholder="e.g. Dairy & Horticulture" />
          <Input id="farm-manager-input" label="Farm Manager Name" placeholder="e.g. Timothy Kip" />
        </div>
      </ModalShell>

      <ConfirmDialog
        isOpen={deleteConfirmOpen}
        onClose={() => setDeleteConfirmOpen(false)}
        onConfirm={() => {
          if (selectedFarm) {
            setFarms(prev => prev.filter(f => f.id !== selectedFarm.id));
            setDrawerOpen(false);
            alert(`Estate ${selectedFarm.name} unregistered.`);
          }
        }}
        title="Unregister Farm Estate?"
        description="Are you sure you want to unregister this farm estate? Historical parcel data will be archived."
        confirmLabel="Unregister Estate"
      />
    </div>
  );
}
