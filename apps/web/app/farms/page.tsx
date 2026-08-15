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
import { Input, StatusBadge, DetailDrawer, useToast } from '@farmerp/ui';
import { PageHeader, KpiGrid, PageToolbar, DataStateWrapper, ModalShell, ConfirmDialog } from '../../components/page';
import { api } from '../../services/api';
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
    name: 'Nakuru Highlands Estate',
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
];

export default function FarmsPage() {
  const toast = useToast();
  const router = useRouter();
  const [farms, setFarms] = useState<FarmEstate[]>(FARMS_DATA);
  const [selectedFarm, setSelectedFarm] = useState<FarmEstate | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [drawerTab, setDrawerTab] = useState<'profile' | 'land' | 'crops' | 'assets' | 'finance' | 'docs' | 'history'>('profile');
  const [loading, setLoading] = useState(false);

  // Form State for Autopick & Clear
  const [editingFarm, setEditingFarm] = useState<FarmEstate | null>(null);
  const [farmForm, setFarmForm] = useState({
    name: '',
    regNumber: '',
    location: '',
    size: '',
    soilType: '',
    waterSources: '',
    owner: '',
  });

  useEffect(() => {
    async function loadFarms() {
      setLoading(true);
      try {
        const res: any = await api.get('farms');
        const rawList = Array.isArray(res) ? res : Array.isArray(res?.data) ? res.data : null;
        if (rawList) {
          const mapped: FarmEstate[] = rawList.map((f: any) => ({
            id: f.id,
            name: f.name,
            owner: f.owner?.name || 'Farm Owner',
            regNumber: (f.id || 'FRM-001').substring(0, 10).toUpperCase(),
            location: f.location || 'Nakuru, Kenya',
            size: `${f.size || 50} Hectares`,
            coords: f.coords || '0.2831° S, 36.0821° E',
            altitude: f.altitude || '1,850 m ASL',
            soilType: f.soilType || 'Volcanic Ash Loam',
            waterSources: f.waterSources || 'Borehole & Rainfed',
            status: f.status || 'Active Operational',
            activeFieldsCount: f.fields?.length || f._count?.fields || 0,
            cropVarietiesCount: f.cropVarietiesCount || 0,
            livestockCount: f._count?.livestock || 0,
            monthlyRevenue: f.monthlyRevenue || 0,
          }));
          setFarms(mapped);
        }
      } catch (e) {
        console.warn('Backend fetch farms failed, displaying client defaults:', e);
      } finally {
        setLoading(false);
      }
    }
    loadFarms();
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

  const handleOpenCreateModal = () => {
    setEditingFarm(null);
    setFarmForm({
      name: '',
      regNumber: `REG-KE-${Math.floor(100000 + Math.random() * 900000)}`,
      location: 'Nakuru County, Kenya',
      size: '50 Hectares',
      soilType: 'Clay Loam (Rich Humus)',
      waterSources: 'Borehole & Drip Network',
      owner: 'Farm Owner',
    });
    setShowAddModal(true);
  };

  const handleOpenEditModal = (farm: FarmEstate) => {
    setEditingFarm(farm);
    setFarmForm({
      name: farm.name,
      regNumber: farm.regNumber,
      location: farm.location,
      size: farm.size,
      soilType: farm.soilType,
      waterSources: farm.waterSources,
      owner: farm.owner,
    });
    setShowAddModal(true);
  };

  const handleSaveFarmSubmit = async () => {
    if (!farmForm.name.trim()) {
      toast.error('Farm Estate Name is required.');
      return;
    }

    if (editingFarm) {
      try {
        if (editingFarm.id && !editingFarm.id.startsWith('FRM-')) {
          await api.patch(`farms/${editingFarm.id}`, {
            name: farmForm.name,
            location: farmForm.location,
            size: parseFloat(farmForm.size) || 50,
          });
        }

        const updatedFarm: FarmEstate = {
          ...editingFarm,
          name: farmForm.name,
          regNumber: farmForm.regNumber,
          location: farmForm.location,
          size: farmForm.size,
          soilType: farmForm.soilType,
          waterSources: farmForm.waterSources,
          owner: farmForm.owner,
        };

        setFarms(prev => prev.map(f => (f.id === editingFarm.id ? updatedFarm : f)));
        if (selectedFarm?.id === editingFarm.id) setSelectedFarm(updatedFarm);
        setShowAddModal(false);
        toast.success(`Estate "${updatedFarm.name}" updated successfully!`);
      } catch (e: any) {
        toast.error('Failed to update farm: ' + (e.message || 'Error'));
      }
    } else {
      try {
        const created: any = await api.post('farms', {
          name: farmForm.name,
          location: farmForm.location,
          size: parseFloat(farmForm.size) || 50,
          description: 'Commercial Agricultural Estate',
        });

        const newFarm: FarmEstate = {
          id: created?.id || `FRM-${Math.random().toString(36).substring(2, 7).toUpperCase()}`,
          name: farmForm.name,
          owner: farmForm.owner || 'Farm Owner',
          regNumber: farmForm.regNumber,
          location: farmForm.location,
          size: farmForm.size,
          coords: '0.2831° S, 36.0821° E',
          altitude: '1,850 m ASL',
          soilType: farmForm.soilType,
          waterSources: farmForm.waterSources,
          status: 'Active Operational',
          activeFieldsCount: 0,
          cropVarietiesCount: 0,
          livestockCount: 0,
          monthlyRevenue: 45000,
        };

        setFarms(prev => [newFarm, ...prev]);
        setShowAddModal(false);
        toast.success(`Estate "${newFarm.name}" registered successfully!`);
      } catch (e: any) {
        toast.error('Failed to register farm: ' + (e.message || 'Error'));
      }
    }
  };

  const handleDeleteFarmSubmit = async () => {
    if (!selectedFarm) return;
    try {
      if (selectedFarm.id && !selectedFarm.id.startsWith('FRM-')) {
        await api.delete(`farms/${selectedFarm.id}`);
      }
      setFarms(prev => prev.filter(f => f.id !== selectedFarm.id));
      setDrawerOpen(false);
      setDeleteConfirmOpen(false);
      toast.success(`Estate "${selectedFarm.name}" unregistered.`);
    } catch (e: any) {
      toast.error('Failed to delete farm: ' + (e.message || 'Error'));
    }
  };

  return (
    <div className={styles.container}>
      {/* 1. STANDARDIZED HEADER BAR */}
      <PageHeader
        title="Farm Estates & Land Registry"
        subtitle="Centralized management of registered agricultural estates, soil profiles, and GPS boundaries."
        primaryAction={{
          label: 'Register New Farm Estate',
          icon: <Plus size={16} />,
          onClick: handleOpenCreateModal,
        }}
      />

      {/* 2. KPI METRICS CARDS */}
      <KpiGrid columns={4}>
        <div style={{ background: 'var(--bg-card)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--border-subtle)' }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Registered Estates</span>
          <strong style={{ display: 'block', fontSize: '1.3rem', color: 'var(--text-primary)' }}>{farms.length} Estates</strong>
          <span style={{ fontSize: '0.7rem', color: 'var(--color-primary-light)' }}>+1 this year</span>
        </div>
        <div style={{ background: 'var(--bg-card)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--border-subtle)' }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Total Hectares</span>
          <strong style={{ display: 'block', fontSize: '1.3rem', color: 'var(--text-primary)' }}>{farms.reduce((acc, f) => acc + parseInt(f.size || '0'), 0)} Ha</strong>
          <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>100% Cultivated</span>
        </div>
        <div style={{ background: 'var(--bg-card)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--border-subtle)' }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Active Crop Parcels</span>
          <strong style={{ display: 'block', fontSize: '1.3rem', color: '#22C55E' }}>{farms.reduce((acc, f) => acc + f.activeFieldsCount, 0)} Fields</strong>
          <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>Across all sites</span>
        </div>
        <div style={{ background: 'var(--bg-card)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--border-subtle)' }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Est. Monthly Revenue</span>
          <strong style={{ display: 'block', fontSize: '1.3rem', color: 'var(--text-primary)' }}>${farms.reduce((acc, f) => acc + f.monthlyRevenue, 0).toLocaleString()}</strong>
          <span style={{ fontSize: '0.7rem', color: 'var(--color-primary-light)' }}>+12.4% vs Q2</span>
        </div>
      </KpiGrid>

      {/* 3. TOOLBAR WITH SEARCH */}
      <PageToolbar
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder="Search farm by name, location..."
      />

      {/* 4. FARMS DATA GRID */}
      <DataStateWrapper
        isLoading={loading}
        isEmpty={filteredFarms.length === 0}
        emptyTitle="No Farm Estates Found"
        emptyDescription="Get started by registering your first agricultural farm estate."
      >
        <div className={styles.farmsGrid}>
          {filteredFarms.map(farm => (
            <div key={farm.id} className={styles.farmCard}>
              <div className={styles.farmCardHeader}>
                <div className={styles.farmCardTitleBox}>
                  <Building className="w-5 h-5 text-emerald-600" />
                  <div>
                    <h3 className={styles.farmCardName}>{farm.name}</h3>
                    <span className={styles.farmCardReg}>{farm.regNumber}</span>
                  </div>
                </div>
                <StatusBadge status="success" label={farm.status} />
              </div>

              <div className={styles.farmCardBody}>
                <div className={styles.infoRow}>
                  <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                  <span className={styles.infoText}>{farm.location}</span>
                </div>
                <div className={styles.infoRow}>
                  <User className="w-4 h-4 text-slate-400 shrink-0" />
                  <span className={styles.infoText}>Owner: {farm.owner}</span>
                </div>
                <div className={styles.infoRow}>
                  <Mountain className="w-4 h-4 text-slate-400 shrink-0" />
                  <span className={styles.infoText}>{farm.size} • {farm.altitude}</span>
                </div>
              </div>

              <div className={styles.farmMetricsGrid}>
                <div className={styles.metricBox}>
                  <span className={styles.metricVal}>{farm.activeFieldsCount}</span>
                  <span className={styles.metricLbl}>Fields</span>
                </div>
                <div className={styles.metricBox}>
                  <span className={styles.metricVal}>{farm.livestockCount}</span>
                  <span className={styles.metricLbl}>Animals</span>
                </div>
                <div className={styles.metricBox}>
                  <span className={styles.metricVal}>${(farm.monthlyRevenue / 1000).toFixed(0)}k</span>
                  <span className={styles.metricLbl}>Revenue/Mo</span>
                </div>
              </div>

              <div className={styles.farmCardFooter} style={{ display: 'flex', gap: '8px' }}>
                <button onClick={() => handleInspectFarm(farm)} className={styles.inspectBtn} style={{ flex: 1 }}>
                  <Eye className="w-4 h-4 mr-2" />
                  <span>Inspect Estate</span>
                </button>
                <button onClick={() => handleOpenEditModal(farm)} className={styles.inspectBtn} style={{ background: 'var(--bg-base)', color: 'var(--color-primary-light)' }}>
                  <Edit3 className="w-4 h-4 mr-1" />
                  <span>Edit</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </DataStateWrapper>

      {/* DETAIL DRAWER */}
      <DetailDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={selectedFarm?.name || 'Farm Details'}
      >
        {selectedFarm && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '8px' }}>
              {(['profile', 'land', 'crops', 'finance', 'docs'] as const).map(tab => (
                <button
                  key={tab}
                  onClick={() => setDrawerTab(tab)}
                  style={{
                    padding: '6px 12px',
                    borderRadius: '6px',
                    fontSize: '0.825rem',
                    fontWeight: 600,
                    textTransform: 'capitalize',
                    border: 'none',
                    cursor: 'pointer',
                    background: drawerTab === tab ? 'var(--color-primary)' : 'transparent',
                    color: drawerTab === tab ? 'white' : 'var(--text-secondary)',
                  }}
                >
                  {tab}
                </button>
              ))}
            </div>

            {drawerTab === 'profile' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ background: 'var(--bg-base)', padding: '1rem', borderRadius: '10px', border: '1px solid var(--border-subtle)' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>ESTATE IDENTITY</span>
                  <p style={{ margin: '4px 0 0 0', fontWeight: 600, color: 'var(--text-primary)' }}>{selectedFarm.name}</p>
                  <p style={{ margin: '2px 0 0 0', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>License: {selectedFarm.regNumber}</p>
                  <p style={{ margin: '2px 0 0 0', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Size: {selectedFarm.size}</p>
                </div>
                <div style={{ background: 'var(--bg-base)', padding: '1rem', borderRadius: '10px', border: '1px solid var(--border-subtle)' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>GPS BOUNDARIES</span>
                  <p style={{ margin: '4px 0 0 0', fontSize: '0.85rem', color: 'var(--text-primary)' }}>Coordinates: {selectedFarm.coords}</p>
                  <p style={{ margin: '2px 0 0 0', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Soil Type: {selectedFarm.soilType}</p>
                  <p style={{ margin: '2px 0 0 0', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Water Source: {selectedFarm.waterSources}</p>
                </div>

                <div style={{ display: 'flex', gap: '10px', marginTop: '1rem' }}>
                  <button
                    onClick={() => { setDrawerOpen(false); handleOpenEditModal(selectedFarm); }}
                    className={styles.inspectBtn}
                    style={{ flex: 1 }}
                  >
                    <Edit3 className="w-4 h-4 mr-2" />
                    <span>Edit Estate Credentials</span>
                  </button>
                  <button
                    onClick={() => setDeleteConfirmOpen(true)}
                    className={styles.deleteBtn}
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    <span>Unregister</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </DetailDrawer>

      {/* REGISTER / EDIT FARM MODAL (CENTERED POPUP) */}
      <ModalShell
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        title={editingFarm ? `Edit Estate: ${editingFarm.name}` : "Register New Farm Estate"}
        subtitle={editingFarm ? "Update commercial estate details and boundary parameters." : "Add a new commercial agricultural estate to your enterprise portfolio."}
        footer={
          <>
            <button onClick={() => setShowAddModal(false)} className={styles.cancelBtn}>
              Cancel
            </button>
            <button onClick={handleSaveFarmSubmit} className={styles.saveBtn}>
              {editingFarm ? 'Save Changes' : 'Register Farm'}
            </button>
          </>
        }
      >
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <div>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px', display: 'block' }}>Farm Estate Name *</label>
            <input 
              type="text" 
              value={farmForm.name} 
              onChange={e => setFarmForm({ ...farmForm, name: e.target.value })}
              placeholder="e.g. Kericho Tea Estate"
              style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)', fontSize: '0.875rem' }}
            />
          </div>

          <div>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px', display: 'block' }}>Registration License #</label>
            <input 
              type="text" 
              value={farmForm.regNumber} 
              onChange={e => setFarmForm({ ...farmForm, regNumber: e.target.value })}
              placeholder="e.g. AGRI-KE-8842"
              style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)', fontSize: '0.875rem' }}
            />
          </div>

          <div>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px', display: 'block' }}>Location / Region *</label>
            <input 
              type="text" 
              value={farmForm.location} 
              onChange={e => setFarmForm({ ...farmForm, location: e.target.value })}
              placeholder="e.g. Kericho County, Kenya"
              style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)', fontSize: '0.875rem' }}
            />
          </div>

          <div>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px', display: 'block' }}>Total Size / Acreage *</label>
            <input 
              type="text" 
              value={farmForm.size} 
              onChange={e => setFarmForm({ ...farmForm, size: e.target.value })}
              placeholder="e.g. 250 Hectares"
              style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)', fontSize: '0.875rem' }}
            />
          </div>

          <div>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px', display: 'block' }}>Soil Profile</label>
            <input 
              type="text" 
              value={farmForm.soilType} 
              onChange={e => setFarmForm({ ...farmForm, soilType: e.target.value })}
              placeholder="e.g. Clay Loam (pH 6.5)"
              style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)', fontSize: '0.875rem' }}
            />
          </div>

          <div>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px', display: 'block' }}>Water Source</label>
            <input 
              type="text" 
              value={farmForm.waterSources} 
              onChange={e => setFarmForm({ ...farmForm, waterSources: e.target.value })}
              placeholder="e.g. Borehole & River Diversion"
              style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)', fontSize: '0.875rem' }}
            />
          </div>
        </div>
      </ModalShell>

      <ConfirmDialog
        isOpen={deleteConfirmOpen}
        onClose={() => setDeleteConfirmOpen(false)}
        onConfirm={handleDeleteFarmSubmit}
        title="Unregister Farm Estate?"
        description="Are you sure you want to unregister this farm estate? Historical parcel data will be archived."
        confirmLabel="Unregister Estate"
      />
    </div>
  );
}
