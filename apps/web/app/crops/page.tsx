'use client';

import React, { useState } from 'react';
import { 
  Sprout, Calendar, Droplets, Sun, Bug, ShieldAlert, TrendingUp, 
  Plus, Search, Filter, Download, ArrowRight, Eye, CheckCircle2, 
  Trash2, Clock, Camera, FileText, Upload, AlertTriangle, Layers, DollarSign 
} from 'lucide-react';
import { StatusBadge, DetailDrawer, Input } from '@farmerp/ui';
import { 
  PageHeader, KpiGrid, PageToolbar, DataStateWrapper, ConfirmDialog, 
  CreateDrawer, ContextChips, SmartSelect, AutoField, AdvancedFields 
} from '../../components/page';
import styles from './crops.module.css';

interface CropCycle {
  id: string;
  name: string;
  fieldId: string;
  fieldName: string;
  season: string;
  cropName: string;
  variety: string;
  acreage: number;
  plantingDate: string;
  expectedHarvestDate: string;
  growthStage: 'Planned' | 'Land Prep' | 'Planted' | 'Germination' | 'Vegetative' | 'Flowering' | 'Maturity' | 'Harvested' | 'Sold';
  healthStatus: 'Optimal' | 'Pest Warning' | 'Moisture Stress';
  expectedYieldTons: number;
  currentForecastTons: number;
  inputCostUSD: number;
  expectedRevenueUSD: number;
  soilType: string;
  agronomist: string;
}

const INITIAL_CROPS: CropCycle[] = [
  {
    id: 'CC-2026-MZ-01',
    name: 'Hybrid Maize — North Field Alpha',
    fieldId: 'FLD-MAL-01',
    fieldName: 'North Field Alpha',
    season: '2026 Long Rains',
    cropName: 'Maize',
    variety: 'SC 719 Hybrid White Maize',
    acreage: 45,
    plantingDate: '2026-03-15',
    expectedHarvestDate: '2026-08-20',
    growthStage: 'Vegetative',
    healthStatus: 'Pest Warning',
    expectedYieldTons: 18.0,
    currentForecastTons: 17.2,
    inputCostUSD: 4200,
    expectedRevenueUSD: 15300,
    soilType: 'Deep Volcanic Loam',
    agronomist: 'Timothy Kipsorem (Senior Agronomist)',
  },
  {
    id: 'CC-2026-TEA-02',
    name: 'Clonal Tea — Kericho Estate Sector 4',
    fieldId: 'FLD-KER-04',
    fieldName: 'Kericho Sector 4',
    season: 'Perennial 2026',
    cropName: 'Tea',
    variety: 'TRFK 306 Purple Tea',
    acreage: 120,
    plantingDate: '2022-01-10',
    expectedHarvestDate: 'Continuous Plucking',
    growthStage: 'Maturity',
    healthStatus: 'Optimal',
    expectedYieldTons: 64.0,
    currentForecastTons: 66.5,
    inputCostUSD: 12400,
    expectedRevenueUSD: 48000,
    soilType: 'Acidic High Altitude Red Silt',
    agronomist: 'Dr. Sarah Jenkins',
  },
  {
    id: 'CC-2026-BAR-03',
    name: 'Malting Barley — Silo Hill Gamma',
    fieldId: 'FLD-MAL-03',
    fieldName: 'Silo Hill Gamma',
    season: '2026 Long Rains',
    cropName: 'Barley',
    variety: 'Planet Malting Variety',
    acreage: 60,
    plantingDate: '2026-04-01',
    expectedHarvestDate: '2026-09-10',
    growthStage: 'Flowering',
    healthStatus: 'Optimal',
    expectedYieldTons: 22.5,
    currentForecastTons: 23.0,
    inputCostUSD: 5100,
    expectedRevenueUSD: 18900,
    soilType: 'Well-Drained Clay Loam',
    agronomist: 'Timothy Kipsorem',
  },
];

const STAGES = ['Planned', 'Land Prep', 'Planted', 'Germination', 'Vegetative', 'Flowering', 'Maturity', 'Harvested', 'Sold'];

export default function CropsPage() {
  const [crops, setCrops] = useState<CropCycle[]>(INITIAL_CROPS);
  const [selectedCrop, setSelectedCrop] = useState<CropCycle>(INITIAL_CROPS[0]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState<'overview' | 'growth' | 'inputs' | 'scouting' | 'irrigation' | 'yield' | 'harvest' | 'finance' | 'docs' | 'timeline'>('overview');

  // Drawers
  const [isAddCycleOpen, setIsAddCycleOpen] = useState(false);
  const [isFertilizerOpen, setIsFertilizerOpen] = useState(false);
  const [isSprayOpen, setIsSprayOpen] = useState(false);
  const [isScoutingOpen, setIsScoutingOpen] = useState(false);
  const [isHarvestOpen, setIsHarvestOpen] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);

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
            onClick: () => setIsAddCycleOpen(true),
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
              <button
                onClick={() => setDeleteConfirmOpen(true)}
                style={{ background: 'rgba(239, 68, 68, 0.15)', color: '#EF4444', border: '1px solid rgba(239, 68, 68, 0.3)', padding: '6px 12px', borderRadius: '8px', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
              >
                <Trash2 size={14} /> Archive Cycle
              </button>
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
            </div>
          )}
        </DetailDrawer>

        {/* CONTEXT-AWARE ADD CROP CYCLE DRAWER */}
        <CreateDrawer
          isOpen={isAddCycleOpen}
          onClose={() => setIsAddCycleOpen(false)}
          title="Create New Crop Cycle"
          subtitle="Establish a new crop production cycle linked to an active field parcel and season."
          onSubmit={() => {
            setIsAddCycleOpen(false);
            alert('New Crop Cycle created with context auto-fill!');
          }}
          submitLabel="Create Crop Cycle"
        >
          <ContextChips
            items={[
              { label: 'Farm Estate', value: 'Malibu HQ Estate' },
              { label: 'Field Parcel', value: 'North Field Alpha (45 Acres)' },
              { label: 'Active Season', value: '2026 Long Rains' },
              { label: 'Soil Type', value: 'Deep Volcanic Loam' },
            ]}
          />

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <Input id="crop-name" label="Crop Cycle Title" placeholder="e.g. Hybrid Maize — North Field Alpha" />
            <Input id="crop-var" label="Crop Variety" placeholder="e.g. SC 719 Hybrid White Maize" />
            <Input id="crop-plant" label="Planting Date" placeholder="2026-03-15" />
            <Input id="crop-harv" label="Expected Harvest Date" placeholder="2026-08-20" />
          </div>

          <SmartSelect
            id="crop-stage-select"
            label="Initial Growth Stage"
            value="Planted"
            onChange={() => {}}
            options={STAGES.map(s => ({ value: s, label: s, metaText: `Stage ${STAGES.indexOf(s) + 1}` }))}
          />

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <AutoField label="Target Yield Forecast" value="18.0 Tons (400 kg/acre)" highlight />
            <AutoField label="Assigned Agronomist" value="Timothy Kipsorem (Senior Agronomist)" />
          </div>

          <AdvancedFields title="Seed Rate, Target Revenue & Overrides">
            <Input id="crop-seed-rate" label="Seed Rate (kg/acre)" placeholder="e.g. 10 kg / acre" />
            <Input id="crop-rev" label="Expected Revenue ($)" placeholder="15300" />
          </AdvancedFields>
        </CreateDrawer>

        {/* FERTILIZER APPLICATION DRAWER */}
        <CreateDrawer
          isOpen={isFertilizerOpen}
          onClose={() => setIsFertilizerOpen(false)}
          title="Record Fertilizer / Chemical Application"
          onSubmit={() => {
            setIsFertilizerOpen(false);
            alert('Fertilizer application logged and stock deducted from store inventory!');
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
            alert('Scouting report logged into crop cycle telemetry!');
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
            alert('Harvest event recorded and produce transferred to Grain Silo #2!');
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
            alert(`Crop cycle ${selectedCrop.name} archived.`);
          }}
          title="Archive Crop Cycle?"
          description="Are you sure you want to archive this crop cycle? Historical yield and input logs will be preserved."
          confirmLabel="Archive Cycle"
        />
    </div>
  );
}
