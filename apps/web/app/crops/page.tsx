'use client';

import React, { useState, useEffect } from 'react';
import { 
  Sprout, Calendar, Droplets, Sun, Bug, ShieldAlert, TrendingUp, 
  Plus, Search, Filter, Download, ArrowRight, Eye, CheckCircle2, 
  Trash2, Clock, Camera, FileText, Upload, AlertTriangle, Layers, DollarSign, Edit3 
} from 'lucide-react';
import { StatusBadge, DetailDrawer, Input, useToast } from '@farmerp/ui';
import { 
  PageHeader, KpiGrid, PageToolbar, DataStateWrapper, ConfirmDialog, 
  CreateDrawer, ContextChips, SmartSelect, AutoField, AdvancedFields, ModalShell 
} from '../../components/page';
import { api } from '../../services/api';
import styles from './crops.module.css';

interface CropCycle {
  id: string;
  name: string;
  fieldId: string;
  fieldName: string;
  cropName: string;
  variety: string;
  acreage: number;
  season: string;
  plantingDate: string;
  expectedHarvestDate: string;
  growthStage: string;
  healthStatus: 'Optimal' | 'Alert' | 'Warning';
  expectedYieldTons: number;
  currentForecastTons: number;
  inputCostUSD: number;
  expectedRevenueUSD: number;
  soilType: string;
  agronomist: string;
}

const INITIAL_CROPS: CropCycle[] = [
  {
    id: 'CROP-001',
    name: 'Hybrid Maize — North Field Alpha',
    fieldId: 'FIELD-001',
    fieldName: 'North Field Alpha',
    cropName: 'Maize',
    variety: 'Pioneer H-32 Hybrid',
    acreage: 45,
    season: '2026 Long Rains',
    plantingDate: '2026-03-15',
    expectedHarvestDate: '2026-08-20',
    growthStage: 'Maturity',
    healthStatus: 'Optimal',
    expectedYieldTons: 18.0,
    currentForecastTons: 18.5,
    inputCostUSD: 4200,
    expectedRevenueUSD: 15300,
    soilType: 'Deep Volcanic Loam',
    agronomist: 'Dr. Sarah Jenkins',
  },
  {
    id: 'CC-2026-BAR-03',
    name: 'Malting Barley — Silo Hill Gamma',
    fieldId: 'FLD-MAL-03',
    fieldName: 'Silo Hill Sector Gamma',
    cropName: 'Malting Barley',
    variety: 'Planet Certified Seed',
    acreage: 60,
    season: '2026 Season B',
    plantingDate: '2026-04-01',
    expectedHarvestDate: '2026-09-10',
    growthStage: 'Vegetative',
    healthStatus: 'Optimal',
    expectedYieldTons: 65.0,
    currentForecastTons: 66.5,
    inputCostUSD: 12400,
    expectedRevenueUSD: 48000,
    soilType: 'Acidic High Altitude Red Silt',
    agronomist: 'Timothy Kipsorem',
  },
];

const STAGES = ['Planned', 'Land Prep', 'Planted', 'Germination', 'Vegetative', 'Flowering', 'Maturity', 'Harvested', 'Sold'];

export default function CropsPage() {
  const toast = useToast();
  const [crops, setCrops] = useState<CropCycle[]>(INITIAL_CROPS);
  const [selectedCrop, setSelectedCrop] = useState<CropCycle>(INITIAL_CROPS[0]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function loadCrops() {
      setLoading(true);
      try {
        const res: any = await api.get('crops');
        const rawList = Array.isArray(res) ? res : Array.isArray(res?.data) ? res.data : null;
        if (rawList) {
          const mapped: CropCycle[] = rawList.map((c: any) => ({
            id: c.id,
            name: `${c.cropType || c.name || 'Crop'} — ${c.field?.name || 'Parcel'}`,
            fieldId: c.fieldId || 'FIELD-001',
            fieldName: c.field?.name || 'Parcel',
            cropName: c.cropType || c.name || 'Maize',
            variety: c.variety || 'Hybrid-32',
            acreage: c.acreage || c.field?.size || 45,
            season: c.season || '2026 Season',
            plantingDate: c.plantedAt ? new Date(c.plantedAt).toISOString().substring(0, 10) : '2026-03-15',
            expectedHarvestDate: c.expectedHarvestDate ? new Date(c.expectedHarvestDate).toISOString().substring(0, 10) : '2026-08-20',
            growthStage: c.status || 'Vegetative',
            healthStatus: (c.status === 'HEALTHY' || c.status === 'PLANTED' ? 'Optimal' : c.status === 'ATTENTION' ? 'Alert' : 'Warning') as any,
            expectedYieldTons: c.expectedYield || 18.0,
            currentForecastTons: c.actualYield || c.expectedYield || 18.5,
            inputCostUSD: 4200,
            expectedRevenueUSD: 15300,
            soilType: 'Volcanic Loam',
            agronomist: c.agronomist || 'Field Supervisor',
          }));
          setCrops(mapped);
          if (mapped.length > 0) setSelectedCrop(mapped[0]);
        }
      } catch (e) {
        console.warn('Backend fetch crops failed, fallback to client defaults:', e);
      } finally {
        setLoading(false);
      }
    }
    loadCrops();
  }, []);
  const [drawerTab, setDrawerTab] = useState<'overview' | 'growth' | 'inputs' | 'scouting' | 'irrigation' | 'yield' | 'harvest' | 'finance' | 'docs' | 'timeline'>('overview');

  // Drawers
  const [isAddCycleOpen, setIsAddCycleOpen] = useState(false);
  const [isFertilizerOpen, setIsFertilizerOpen] = useState(false);
  const [isSprayOpen, setIsSprayOpen] = useState(false);
  const [isScoutingOpen, setIsScoutingOpen] = useState(false);
  const [isHarvestOpen, setIsHarvestOpen] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);

  // Crop Form State for Autopick & Clear
  const [editingCrop, setEditingCrop] = useState<CropCycle | null>(null);
  const [cropForm, setCropForm] = useState({
    cropName: '',
    variety: '',
    fieldName: '',
    acreage: 45,
    plantingDate: '',
    expectedHarvestDate: '',
    growthStage: 'Vegetative',
    expectedYieldTons: 18.0,
    inputCostUSD: 4200,
    expectedRevenueUSD: 15300,
    agronomist: 'Timothy Kipsorem',
  });

  const handleOpenCreateCropModal = () => {
    setEditingCrop(null);
    setCropForm({
      cropName: 'Maize',
      variety: 'SC 719 Hybrid White Maize',
      fieldName: 'North Field Alpha',
      acreage: 45,
      plantingDate: new Date().toISOString().substring(0, 10),
      expectedHarvestDate: '2026-08-20',
      growthStage: 'Planted',
      expectedYieldTons: 18.0,
      inputCostUSD: 4200,
      expectedRevenueUSD: 15300,
      agronomist: 'Timothy Kipsorem',
    });
    setIsAddCycleOpen(true);
  };

  const handleOpenEditCropModal = (crop: CropCycle) => {
    setEditingCrop(crop);
    setCropForm({
      cropName: crop.cropName,
      variety: crop.variety,
      fieldName: crop.fieldName,
      acreage: crop.acreage,
      plantingDate: crop.plantingDate,
      expectedHarvestDate: crop.expectedHarvestDate,
      growthStage: crop.growthStage,
      expectedYieldTons: crop.expectedYieldTons,
      inputCostUSD: crop.inputCostUSD,
      expectedRevenueUSD: crop.expectedRevenueUSD,
      agronomist: crop.agronomist,
    });
    setIsAddCycleOpen(true);
  };

  const handleSaveCropSubmit = async () => {
    if (!cropForm.cropName.trim()) {
      toast.error('Crop Name is required.');
      return;
    }

    if (editingCrop) {
      try {
        if (editingCrop.id && !editingCrop.id.startsWith('CROP-')) {
          await api.patch(`crops/${editingCrop.id}`, {
            cropType: cropForm.cropName,
            variety: cropForm.variety,
            stage: cropForm.growthStage,
            plantingDate: cropForm.plantingDate,
            expectedHarvest: cropForm.expectedHarvestDate,
            expectedYield: cropForm.expectedYieldTons,
          });
        }

        const updatedCrop: CropCycle = {
          ...editingCrop,
          name: `${cropForm.cropName} — ${cropForm.fieldName}`,
          cropName: cropForm.cropName,
          variety: cropForm.variety,
          fieldName: cropForm.fieldName,
          acreage: Number(cropForm.acreage) || 45,
          plantingDate: cropForm.plantingDate,
          expectedHarvestDate: cropForm.expectedHarvestDate,
          growthStage: cropForm.growthStage,
          expectedYieldTons: Number(cropForm.expectedYieldTons) || 18.0,
          currentForecastTons: Number(cropForm.expectedYieldTons) || 18.0,
          inputCostUSD: Number(cropForm.inputCostUSD) || 4200,
          expectedRevenueUSD: Number(cropForm.expectedRevenueUSD) || 15300,
          agronomist: cropForm.agronomist,
        };

        setCrops(prev => prev.map(c => (c.id === editingCrop.id ? updatedCrop : c)));
        if (selectedCrop?.id === editingCrop.id) setSelectedCrop(updatedCrop);
        setIsAddCycleOpen(false);
        toast.success(`Crop cycle "${updatedCrop.name}" updated successfully!`);
      } catch (e: any) {
        toast.error('Failed to update crop cycle: ' + (e.message || 'Error'));
      }
    } else {
      try {
        const created: any = await api.post('crops', {
          cropType: cropForm.cropName,
          variety: cropForm.variety,
          stage: cropForm.growthStage,
          plantingDate: cropForm.plantingDate,
          expectedHarvest: cropForm.expectedHarvestDate,
          expectedYield: Number(cropForm.expectedYieldTons) || 18.0,
        });

        const newCrop: CropCycle = {
          id: created?.id || `CROP-${Math.random().toString(36).substring(2, 7).toUpperCase()}`,
          name: `${cropForm.cropName} — ${cropForm.fieldName}`,
          fieldId: 'FIELD-001',
          fieldName: cropForm.fieldName,
          cropName: cropForm.cropName,
          variety: cropForm.variety,
          acreage: Number(cropForm.acreage) || 45,
          season: '2026 Season',
          plantingDate: cropForm.plantingDate,
          expectedHarvestDate: cropForm.expectedHarvestDate,
          growthStage: cropForm.growthStage,
          healthStatus: 'Optimal',
          expectedYieldTons: Number(cropForm.expectedYieldTons) || 18.0,
          currentForecastTons: Number(cropForm.expectedYieldTons) || 18.0,
          inputCostUSD: Number(cropForm.inputCostUSD) || 4200,
          expectedRevenueUSD: Number(cropForm.expectedRevenueUSD) || 15300,
          soilType: 'Volcanic Loam',
          agronomist: cropForm.agronomist,
        };

        setCrops(prev => [newCrop, ...prev]);
        setIsAddCycleOpen(false);
        toast.success(`Crop cycle "${newCrop.name}" established successfully!`);
      } catch (e: any) {
        toast.error('Failed to create crop cycle: ' + (e.message || 'Error'));
      }
    }
  };

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [stageFilter, setStageFilter] = useState('All');

  const filteredCrops = crops.filter(c => {
    const matchesSearch = c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          c.fieldName.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          c.cropName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStage = stageFilter === 'All' || c.growthStage === stageFilter;
    return matchesSearch && matchesStage;
  });

  return (
    <div className={styles.container}>
        <PageHeader
          title="Crop Cycle Enterprise Command Center"
          subtitle="Field parcel crop cycle management linking satellite NDVI telemetry, soil NPK inputs, pest scouting, harvest workflows, and P&L financial margin."
          primaryAction={{
            label: 'Add Crop Cycle',
            icon: <Plus size={16} />,
            onClick: handleOpenCreateCropModal,
          }}
        />

        {/* TOP KPI CARDS */}
        <KpiGrid columns={6}>
          <div style={{ background: 'var(--bg-card)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--border-subtle)' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Active Crop Cycles</span>
            <strong style={{ display: 'block', fontSize: '1.3rem', color: 'var(--text-primary)' }}>{crops.length} Cycles</strong>
            <span style={{ fontSize: '0.7rem', color: 'var(--color-primary-light)' }}>100% Tracked</span>
          </div>
          <div style={{ background: 'var(--bg-card)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--border-subtle)' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Total Acres Planted</span>
            <strong style={{ display: 'block', fontSize: '1.3rem', color: 'var(--text-primary)' }}>{crops.reduce((a, c) => a + c.acreage, 0)} Acres</strong>
            <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>225 Hectares</span>
          </div>
          <div style={{ background: 'var(--bg-card)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--border-subtle)' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Expected Harvest Yield</span>
            <strong style={{ display: 'block', fontSize: '1.3rem', color: '#22C55E' }}>{crops.reduce((a, c) => a + c.currentForecastTons, 0).toFixed(1)} Tons</strong>
            <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>AI Forecast Verified</span>
          </div>
          <div style={{ background: 'var(--bg-card)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--border-subtle)' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Active Pest Warnings</span>
            <strong style={{ display: 'block', fontSize: '1.3rem', color: '#EF4444' }}>1 Outbreak</strong>
            <span style={{ fontSize: '0.7rem', color: '#EF4444' }}>North Field Alpha</span>
          </div>
          <div style={{ background: 'var(--bg-card)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--border-subtle)' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Cumulative Input Cost</span>
            <strong style={{ display: 'block', fontSize: '1.3rem', color: 'var(--text-primary)' }}>${crops.reduce((a, c) => a + c.inputCostUSD, 0).toLocaleString()}</strong>
            <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>Seed, NPK & Spray</span>
          </div>
          <div style={{ background: 'var(--bg-card)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--border-subtle)' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Expected Revenue</span>
            <strong style={{ display: 'block', fontSize: '1.3rem', color: '#22C55E' }}>${crops.reduce((a, c) => a + c.expectedRevenueUSD, 0).toLocaleString()}</strong>
            <span style={{ fontSize: '0.7rem', color: '#22C55E' }}>Margin: +$59.5k</span>
          </div>
        </KpiGrid>

        <PageToolbar
          searchValue={searchQuery}
          onSearchChange={setSearchQuery}
          searchPlaceholder="Search crop, variety or field name..."
          filters={[
            {
              id: 'stage',
              label: 'Growth Stage',
              value: stageFilter,
              onChange: setStageFilter,
              options: [
                { value: 'All', label: 'All Growth Stages' },
                ...STAGES.map(s => ({ value: s, label: s })),
              ],
            },
          ]}
        />

        {/* CROP CYCLE CARDS GRID */}
        <div className={styles.cropGrid}>
          <DataStateWrapper isEmpty={filteredCrops.length === 0} emptyTitle="No crop cycles found">
            {filteredCrops.map(crop => (
              <div 
                key={crop.id} 
                className={styles.cropCard}
                onClick={() => { setSelectedCrop(crop); setDrawerTab('overview'); setDrawerOpen(true); }}
              >
                <div className={styles.cardHeader}>
                  <div>
                    <span style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)' }}>{crop.season} • {crop.fieldName}</span>
                    <h3 style={{ margin: '2px 0 0 0', fontSize: '1.1rem', color: 'var(--text-primary)', fontWeight: 800 }}>{crop.name}</h3>
                  </div>
                  <StatusBadge status={crop.healthStatus === 'Optimal' ? 'success' : 'danger'} label={crop.healthStatus} />
                </div>

                {/* Stage Timeline Mini Bar */}
                <div style={{ display: 'flex', gap: '4px', background: 'var(--bg-base)', padding: '6px', borderRadius: '8px', border: '1px solid var(--border-subtle)' }}>
                  {STAGES.slice(2, 8).map(stg => (
                    <div
                      key={stg}
                      style={{
                        flex: 1,
                        height: '6px',
                        borderRadius: '3px',
                        background: STAGES.indexOf(crop.growthStage) >= STAGES.indexOf(stg) ? 'var(--color-primary)' : 'var(--border-subtle)',
                      }}
                      title={stg}
                    />
                  ))}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '0.8rem' }}>
                  <div><span style={{ color: 'var(--text-muted)' }}>Acreage:</span> <strong style={{ color: 'var(--text-primary)' }}>{crop.acreage} Acres</strong></div>
                  <div><span style={{ color: 'var(--text-muted)' }}>Variety:</span> <strong style={{ color: 'var(--text-primary)' }}>{crop.variety}</strong></div>
                  <div><span style={{ color: 'var(--text-muted)' }}>Forecast Yield:</span> <strong style={{ color: '#22C55E' }}>{crop.currentForecastTons} Tons</strong></div>
                  <div><span style={{ color: 'var(--text-muted)' }}>Target Harvest:</span> <strong style={{ color: 'var(--text-primary)' }}>{crop.expectedHarvestDate}</strong></div>
                </div>

                <div style={{ display: 'flex', gap: '8px', marginTop: 'auto', paddingTop: '8px', borderTop: '1px solid var(--border-subtle)' }}>
                  <button className={styles.actionBtn} onClick={(e) => { e.stopPropagation(); setSelectedCrop(crop); setDrawerTab('overview'); setDrawerOpen(true); }}>
                    <Eye size={14} /> Crop Workspace →
                  </button>
                </div>
              </div>
            ))}
          </DataStateWrapper>
        </div>

        {/* 9-TAB DEEP CROP CYCLE DETAIL DRAWER */}
        <DetailDrawer
          isOpen={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          title={selectedCrop ? selectedCrop.name : 'Crop Cycle Workspace'}
          footer={
            <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
                <div style={{ display: 'flex', gap: '10px', marginTop: '1rem' }}>
                  <button
                    onClick={() => { setDrawerOpen(false); handleOpenEditCropModal(selectedCrop); }}
                    className={styles.actionBtn}
                    style={{ flex: 1, background: 'var(--color-primary)', color: 'white', border: 'none', padding: '8px 14px', borderRadius: '8px', fontWeight: 700, cursor: 'pointer' }}
                  >
                    <Edit3 size={14} style={{ display: 'inline', marginRight: '6px' }} /> Edit Crop Cycle Credentials
                  </button>
                  <button
                    onClick={() => setDeleteConfirmOpen(true)}
                    className={styles.actionBtn}
                    style={{ background: 'rgba(239, 68, 68, 0.15)', color: '#EF4444', border: 'none', padding: '8px 14px', borderRadius: '8px', fontWeight: 700, cursor: 'pointer' }}
                  >
                    Archive
                  </button>
                </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button onClick={() => setDrawerOpen(false)} style={{ padding: '6px 12px', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)', cursor: 'pointer', fontSize: '0.8rem' }}>
                  Close
                </button>
                <button onClick={() => setIsHarvestOpen(true)} style={{ padding: '6px 14px', borderRadius: '8px', background: 'var(--color-primary)', color: 'white', border: 'none', fontWeight: 700, cursor: 'pointer', fontSize: '0.8rem' }}>
                  Record Harvest Workflow
                </button>
              </div>
            </div>
          }
        >
          {selectedCrop && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div style={{ background: 'var(--bg-base)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--border-subtle)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>{selectedCrop.season} • {selectedCrop.fieldId}</span>
                  <StatusBadge status={selectedCrop.healthStatus === 'Optimal' ? 'success' : 'danger'} label={selectedCrop.healthStatus} />
                </div>
                <h3 style={{ margin: '0 0 4px 0', fontSize: '1.2rem', color: 'var(--text-primary)', fontWeight: 800 }}>{selectedCrop.name}</h3>
                <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Field Parcel: {selectedCrop.fieldName} ({selectedCrop.acreage} Acres) • Agronomist: {selectedCrop.agronomist}</p>
              </div>

              {/* Sub-Tabs Selector */}
              <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '8px', overflowX: 'auto' }}>
                {(['overview', 'growth', 'inputs', 'scouting', 'irrigation', 'yield', 'harvest', 'finance', 'docs', 'timeline'] as const).map(tab => (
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
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.85rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--border-subtle)' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Crop Variety:</span>
                    <strong style={{ color: 'var(--text-primary)' }}>{selectedCrop.variety}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--border-subtle)' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Soil Classification:</span>
                    <strong style={{ color: 'var(--text-primary)' }}>{selectedCrop.soilType}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--border-subtle)' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Planting Date:</span>
                    <strong style={{ color: 'var(--text-primary)' }}>{selectedCrop.plantingDate}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Target Harvest Date:</span>
                    <strong style={{ color: 'var(--color-primary-light)' }}>{selectedCrop.expectedHarvestDate}</strong>
                  </div>
                </div>
              )}

              {drawerTab === 'growth' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>GROWTH STAGE TRACKER</span>
                  <div className={styles.timelineBar}>
                    {STAGES.map((stg, idx) => (
                      <div key={stg} className={`${styles.stepItem} ${selectedCrop.growthStage === stg ? styles.stepActive : STAGES.indexOf(selectedCrop.growthStage) > idx ? styles.stepCompleted : ''}`}>
                        <div className={styles.stepIcon}>{idx + 1}</div>
                        <span className={styles.stepLabel}>{stg}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {drawerTab === 'inputs' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>INVENTORY INPUTS CONSUMED</span>
                    <button className={styles.actionBtn} onClick={() => setIsFertilizerOpen(true)}>+ Record Fertilizer / Chemical</button>
                  </div>
                  <div style={{ background: 'var(--bg-base)', padding: '12px', borderRadius: '10px', border: '1px solid var(--border-subtle)', fontSize: '0.85rem' }}>
                    <p style={{ margin: 0, color: 'var(--text-primary)' }}>• CAN 26% Nitrogen Fertilizer: 45 Bags (2,250 kg) — Store A</p>
                    <p style={{ margin: '4px 0 0 0', color: 'var(--text-primary)' }}>• Emamectin Benzoate Spray: 5 Liters — Chem Store</p>
                  </div>
                </div>
              )}

              {drawerTab === 'scouting' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>FIELD SCOUTING & LEAF DIAGNOSIS</span>
                    <button className={styles.actionBtn} onClick={() => setIsScoutingOpen(true)}>+ Log Scouting Inspection</button>
                  </div>
                  <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)', padding: '12px', borderRadius: '10px', fontSize: '0.85rem', color: 'var(--text-primary)' }}>
                    <strong>Fall Armyworm Threat Logged (84% Risk)</strong>
                    <p style={{ margin: '4px 0 0 0', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Scouted on 2026-07-28 by Timothy K. Recommended Spray: Neem / Emamectin Benzoate.</p>
                  </div>
                </div>
              )}

              {drawerTab === 'finance' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>CROP CYCLE FINANCIAL P&L LEDGER</span>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
                    <div style={{ background: 'var(--bg-base)', padding: '12px', borderRadius: '10px', border: '1px solid var(--border-subtle)' }}>
                      <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>TOTAL INPUT COST</span>
                      <strong style={{ display: 'block', color: '#EF4444', fontSize: '1.1rem' }}>${selectedCrop.inputCostUSD.toLocaleString()}</strong>
                    </div>
                    <div style={{ background: 'var(--bg-base)', padding: '12px', borderRadius: '10px', border: '1px solid var(--border-subtle)' }}>
                      <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>EXPECTED REVENUE</span>
                      <strong style={{ display: 'block', color: '#22C55E', fontSize: '1.1rem' }}>${selectedCrop.expectedRevenueUSD.toLocaleString()}</strong>
                    </div>
                    <div style={{ background: 'var(--bg-base)', padding: '12px', borderRadius: '10px', border: '1px solid var(--border-subtle)' }}>
                      <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>NET MARGIN / ACRE</span>
                      <strong style={{ display: 'block', color: '#22C55E', fontSize: '1.1rem' }}>+${((selectedCrop.expectedRevenueUSD - selectedCrop.inputCostUSD) / selectedCrop.acreage).toFixed(0)} / acre</strong>
                    </div>
                  </div>
                </div>
              )}

              {drawerTab === 'irrigation' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>IRRIGATION SCHEDULE & WATER LOG</span>
                  <div style={{ background: 'var(--bg-base)', padding: '12px', borderRadius: '10px', border: '1px solid var(--border-subtle)', fontSize: '0.85rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '8px', borderBottom: '1px solid var(--border-subtle)' }}>
                      <span>System: <strong>Drip Irrigation System (Zone 4)</strong></span>
                      <StatusBadge status="success" label="Active Automated" />
                    </div>
                    <p style={{ margin: '8px 0 0 0', color: 'var(--text-secondary)' }}>• Daily Water Allocation: 14.5 m³/acre • Next Irrigation Cycle: 06:00 AM Tomorrow</p>
                    <p style={{ margin: '4px 0 0 0', color: 'var(--text-secondary)' }}>• Soil Moisture Probe #4: 34% Volumetric Water Content (Optimal range: 30-40%)</p>
                  </div>
                </div>
              )}

              {drawerTab === 'yield' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>YIELD FORECAST & METRICS</span>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                    <div style={{ background: 'var(--bg-base)', padding: '12px', borderRadius: '10px', border: '1px solid var(--border-subtle)' }}>
                      <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>CURRENT YIELD FORECAST</span>
                      <strong style={{ display: 'block', color: 'var(--color-primary-light)', fontSize: '1.2rem' }}>{selectedCrop.currentForecastTons} Tons</strong>
                    </div>
                    <div style={{ background: 'var(--bg-base)', padding: '12px', borderRadius: '10px', border: '1px solid var(--border-subtle)' }}>
                      <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>YIELD / ACRE</span>
                      <strong style={{ display: 'block', color: 'var(--text-primary)', fontSize: '1.2rem' }}>{(selectedCrop.currentForecastTons / selectedCrop.acreage * 1000).toFixed(0)} kg / acre</strong>
                    </div>
                  </div>
                </div>
              )}

              {drawerTab === 'harvest' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>HARVEST LOGS & DESTINATIONS</span>
                    <button className={styles.actionBtn} onClick={() => setIsHarvestOpen(true)}>+ Record Harvest Event</button>
                  </div>
                  <div style={{ background: 'var(--bg-base)', padding: '12px', borderRadius: '10px', border: '1px solid var(--border-subtle)', fontSize: '0.85rem' }}>
                    <p style={{ margin: 0, color: 'var(--text-primary)' }}>• Expected Target Harvest Date: <strong>{selectedCrop.expectedHarvestDate}</strong></p>
                    <p style={{ margin: '4px 0 0 0', color: 'var(--text-secondary)' }}>• Allocated Storage: Main Grain Silo #2 (Capacity reserved: {selectedCrop.currentForecastTons} Tons)</p>
                  </div>
                </div>
              )}

              {drawerTab === 'docs' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>LINKED CROP CYCLE DOCUMENTS</span>
                  <div style={{ background: 'var(--bg-base)', padding: '12px', borderRadius: '10px', border: '1px solid var(--border-subtle)', fontSize: '0.85rem' }}>
                    <p style={{ margin: 0, color: 'var(--text-primary)' }}>📄 Seed Certificate (Pioneer H-32 Hybrid Lot #KE-9901)</p>
                    <p style={{ margin: '6px 0 0 0', color: 'var(--text-primary)' }}>📄 Soil Chemical Test Report (Nakuru Regional Agronomy Lab)</p>
                  </div>
                </div>
              )}

              {drawerTab === 'timeline' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>CROP CYCLE ACTIVITY TIMELINE</span>
                  <div style={{ borderLeft: '2px solid var(--color-primary)', paddingLeft: '12px', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.8rem' }}>
                    <div>
                      <strong style={{ color: 'var(--text-primary)' }}>{selectedCrop.plantingDate}</strong>
                      <p style={{ margin: 0, color: 'var(--text-muted)' }}>Crop planted at {selectedCrop.fieldName} ({selectedCrop.acreage} acres)</p>
                    </div>
                    <div>
                      <strong style={{ color: 'var(--text-primary)' }}>2026-07-28</strong>
                      <p style={{ margin: 0, color: 'var(--text-muted)' }}>Scouting report logged: Fall Armyworm risk 84%</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </DetailDrawer>

        {/* CENTERED EDIT / CREATE CROP CYCLE MODAL */}
        <ModalShell
          isOpen={isAddCycleOpen}
          onClose={() => setIsAddCycleOpen(false)}
          title={editingCrop ? `Edit Crop Cycle: ${editingCrop.name}` : "Create New Crop Cycle"}
          subtitle={editingCrop ? "Update variety, planting schedule, and growth parameters." : "Establish a new crop production cycle linked to an active field parcel and season."}
          footer={
            <>
              <button onClick={() => setIsAddCycleOpen(false)} className={styles.cancelBtn}>
                Cancel
              </button>
              <button onClick={handleSaveCropSubmit} className={styles.saveBtn}>
                {editingCrop ? 'Save Changes' : 'Create Crop Cycle'}
              </button>
            </>
          }
        >
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px', display: 'block' }}>Crop Name *</label>
              <input 
                type="text" 
                value={cropForm.cropName} 
                onChange={e => setCropForm({ ...cropForm, cropName: e.target.value })}
                placeholder="e.g. Maize"
                style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)', fontSize: '0.875rem' }}
              />
            </div>

            <div>
              <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px', display: 'block' }}>Crop Variety</label>
              <input 
                type="text" 
                value={cropForm.variety} 
                onChange={e => setCropForm({ ...cropForm, variety: e.target.value })}
                placeholder="e.g. SC 719 Hybrid White Maize"
                style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)', fontSize: '0.875rem' }}
              />
            </div>

            <div>
              <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px', display: 'block' }}>Field Parcel Name</label>
              <input 
                type="text" 
                value={cropForm.fieldName} 
                onChange={e => setCropForm({ ...cropForm, fieldName: e.target.value })}
                placeholder="e.g. North Field Alpha"
                style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)', fontSize: '0.875rem' }}
              />
            </div>

            <div>
              <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px', display: 'block' }}>Acreage (Acres)</label>
              <input 
                type="number" 
                value={cropForm.acreage} 
                onChange={e => setCropForm({ ...cropForm, acreage: parseFloat(e.target.value) || 0 })}
                placeholder="45"
                style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)', fontSize: '0.875rem' }}
              />
            </div>

            <div>
              <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px', display: 'block' }}>Planting Date</label>
              <input 
                type="date" 
                value={cropForm.plantingDate} 
                onChange={e => setCropForm({ ...cropForm, plantingDate: e.target.value })}
                style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)', fontSize: '0.875rem' }}
              />
            </div>

            <div>
              <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px', display: 'block' }}>Expected Harvest Date</label>
              <input 
                type="date" 
                value={cropForm.expectedHarvestDate} 
                onChange={e => setCropForm({ ...cropForm, expectedHarvestDate: e.target.value })}
                style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)', fontSize: '0.875rem' }}
              />
            </div>

            <div>
              <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px', display: 'block' }}>Growth Stage</label>
              <select 
                value={cropForm.growthStage} 
                onChange={e => setCropForm({ ...cropForm, growthStage: e.target.value })}
                style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)', fontSize: '0.875rem' }}
              >
                {STAGES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>

            <div>
              <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px', display: 'block' }}>Forecast Yield (Tons)</label>
              <input 
                type="number" 
                value={cropForm.expectedYieldTons} 
                onChange={e => setCropForm({ ...cropForm, expectedYieldTons: parseFloat(e.target.value) || 0 })}
                placeholder="18.0"
                style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)', fontSize: '0.875rem' }}
              />
            </div>
          </div>
        </ModalShell>

        {/* FERTILIZER APPLICATION DRAWER */}
        <CreateDrawer
          isOpen={isFertilizerOpen}
          onClose={() => setIsFertilizerOpen(false)}
          title="Record Fertilizer / Chemical Application"
          onSubmit={() => {
            setIsFertilizerOpen(false);
            toast.success('Fertilizer application logged and inventory stock deducted!');
          }}
          submitLabel="Deduct & Log Application"
        >
          <ContextChips
            items={[
              { label: 'Crop Cycle', value: selectedCrop.name },
              { label: 'Field', value: selectedCrop.fieldName },
              { label: 'Growth Stage', value: selectedCrop.growthStage },
              { label: 'Season', value: selectedCrop.season },
            ]}
          />
          <SmartSelect
            id="fert-item"
            label="Inventory Stock Item"
            value="can"
            onChange={() => {}}
            options={[
              { value: 'can', label: 'CAN 26% Nitrogen Fertilizer', metaText: '120 bags available in Store A' },
              { value: 'npk', label: 'NPK 17-17-17 Grade-1', metaText: '80 bags available in Store B' },
            ]}
          />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <Input id="fert-qty" label="Quantity Applied" placeholder="e.g. 45 Bags" />
            <Input id="fert-rate" label="Application Rate" placeholder="e.g. 50kg / acre" />
            <Input id="fert-date" label="Application Date" placeholder="2026-08-02" />
            <Input id="fert-worker" label="Applied By" placeholder="e.g. Field Team A" />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <AutoField label="Available Stock" value="120 bags in Store A" highlight />
            <AutoField label="Estimated Cost Impact" value="$1,440 linked to crop P&L" />
          </div>
          <AdvancedFields title="Application Method, Weather & Compliance">
            <SmartSelect
              id="fert-method"
              label="Application Method"
              value="broadcast"
              onChange={() => {}}
              options={[
                { value: 'broadcast', label: 'Broadcast Application', metaText: 'Manual or spreader' },
                { value: 'band', label: 'Band Placement', metaText: 'Near crop row' },
                { value: 'foliar', label: 'Foliar Spray', metaText: 'Leaf uptake' },
                { value: 'fertigation', label: 'Fertigation', metaText: 'Irrigation-linked' },
              ]}
            />
            <Input id="fert-weather" label="Weather / Soil Conditions" placeholder="e.g. Low wind, moist soil, no rain for 6 hours" />
            <Input id="fert-notes" label="Compliance Notes" placeholder="e.g. PPE used, buffer zone respected" />
          </AdvancedFields>
        </CreateDrawer>

        {/* FIELD SCOUTING DRAWER */}
        <CreateDrawer
          isOpen={isScoutingOpen}
          onClose={() => setIsScoutingOpen(false)}
          title="Log Field Scouting & Leaf Inspection"
          onSubmit={() => {
            setIsScoutingOpen(false);
            toast.success('Scouting inspection report recorded into telemetry log!');
          }}
          submitLabel="Log Scouting Inspection"
        >
          <ContextChips
            items={[
              { label: 'Crop Cycle', value: selectedCrop.name },
              { label: 'Field', value: selectedCrop.fieldName },
              { label: 'Assigned Agronomist', value: selectedCrop.agronomist },
            ]}
          />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <Input id="scout-pest" label="Pest / Disease Detected" placeholder="e.g. Fall Armyworm (Spodoptera frugiperda)" />
            <Input id="scout-sev" label="Severity Level" placeholder="High (84% Risk)" />
            <Input id="scout-area" label="Affected Area" placeholder="e.g. 6 acres / west edge" />
            <Input id="scout-scouted-by" label="Scouted By" placeholder="e.g. Timothy Kipsorem" />
          </div>
          <SmartSelect
            id="scout-recommendation"
            label="Recommended Action"
            value="spray"
            onChange={() => {}}
            options={[
              { value: 'spray', label: 'Create Spray Task', metaText: 'Deduct chemical stock and notify field team' },
              { value: 'monitor', label: 'Monitor for 48 Hours', metaText: 'Schedule follow-up scouting' },
              { value: 'expert', label: 'Escalate to Agronomist', metaText: 'Requires expert confirmation' },
            ]}
          />
          <AdvancedFields title="Photo Evidence, Weather & Follow-Up">
            <Input id="scout-photo" label="Photo / Attachment Reference" placeholder="Upload leaf photo or enter file name" />
            <Input id="scout-weather" label="Weather Conditions" placeholder="e.g. 24C, humidity 88%, light wind" />
            <Input id="scout-next" label="Next Inspection Date" placeholder="2026-08-04" />
          </AdvancedFields>
        </CreateDrawer>

        {/* HARVEST WORKFLOW DRAWER */}
        <CreateDrawer
          isOpen={isHarvestOpen}
          onClose={() => setIsHarvestOpen(false)}
          title="Record Harvest Workflow"
          onSubmit={() => {
            setIsHarvestOpen(false);
            toast.success('Harvest event recorded and produce transferred to storage!');
          }}
          submitLabel="Complete Harvest Record"
        >
          <ContextChips
            items={[
              { label: 'Crop Cycle', value: selectedCrop.name },
              { label: 'Expected Yield', value: `${selectedCrop.currentForecastTons} Tons forecast` },
              { label: 'Field Size', value: `${selectedCrop.acreage} Acres` },
            ]}
          />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <Input id="harv-qty" label="Quantity Harvested (Tons)" placeholder="e.g. 17.5 Tons" />
            <Input id="harv-grade" label="Produce Grade & Quality" placeholder="Grade A (13.5% Moisture)" />
            <Input id="harv-date" label="Harvest Date" placeholder="2026-08-20" />
            <Input id="harv-loss" label="Field / Post-Harvest Loss" placeholder="e.g. 0.4 Tons" />
          </div>
          <SmartSelect
            id="harv-destination"
            label="Storage / Market Destination"
            value="silo"
            onChange={() => {}}
            options={[
              { value: 'silo', label: 'Main Grain Silo #2', metaText: '2,400 tons free capacity' },
              { value: 'cold', label: 'Cold Room A', metaText: 'For perishable produce' },
              { value: 'buyer', label: 'Direct Buyer Contract', metaText: 'Create dispatch and invoice' },
              { value: 'marketplace', label: 'Create Marketplace Listing', metaText: 'Publish harvest lot to buyers' },
            ]}
          />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <AutoField label="Forecast Variance" value="Actual yield will update crop report" highlight />
            <AutoField label="Finance Link" value="Revenue and storage costs will be posted" />
          </div>
          <AdvancedFields title="Harvest Crew, Equipment & Traceability">
            <Input id="harv-crew" label="Harvest Crew / Supervisor" placeholder="e.g. Team B — Grace Omwamba" />
            <Input id="harv-equipment" label="Equipment Used" placeholder="e.g. Combine Harvester JD-04" />
            <Input id="harv-lot" label="Batch / Lot Number" placeholder="e.g. LOT-MZ-2026-ALPHA-01" />
          </AdvancedFields>
        </CreateDrawer>

        <ConfirmDialog
          isOpen={deleteConfirmOpen}
          onClose={() => setDeleteConfirmOpen(false)}
          onConfirm={() => {
            setCrops(prev => prev.filter(c => c.id !== selectedCrop.id));
            setDrawerOpen(false);
            toast.success(`Crop cycle ${selectedCrop.name} archived.`);
          }}
          title="Archive Crop Cycle?"
          description="Are you sure you want to archive this crop cycle? Historical yield and input logs will be preserved."
          confirmLabel="Archive Cycle"
        />
    </div>
  );
}
