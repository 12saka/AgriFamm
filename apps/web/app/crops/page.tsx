'use client';

import React, { useState } from 'react';
import { 
  Sprout, Droplet, FileSpreadsheet, Plus, Search, Filter, 
  Download, ArrowLeft, Edit, Calendar, TrendingUp, ShieldAlert, 
  DollarSign, Activity, FileText, Layers, Clock, Compass, 
  MapPin, Check, Eye, HelpCircle, Thermometer, Wind, CheckCircle2, X, BookOpen 
} from 'lucide-react';
import { Card, Button, Input } from '@farmerp/ui';
import styles from './crops.module.css';

// Mock Interfaces
interface CropField {
  id: string;
  name: string;
  cropType: string;
  variety: string;
  acreage: number;
  soilHealth: 'Excellent' | 'Good' | 'Optimal' | 'Depleted';
  ph: number;
  growthStage: string;
  plantingDate: string;
  expectedHarvest: string;
  yieldForecast: number; // in tons
  soilNPK: { n: number; p: number; k: number };
  status: 'Planted' | 'Growing' | 'Ready for Harvest' | 'Harvested';
  photo: string;
  revenue: number;
}

export default function CropsPage() {
  const [selectedFieldId, setSelectedFieldId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'details' | 'cycle' | 'soil' | 'inputs' | 'irrigation' | 'scouting' | 'pest' | 'harvest' | 'reports'>('overview');
  
  // Quick Action Modal states
  const [showActionModal, setShowActionModal] = useState<string | null>(null);
  const [soilPH, setSoilPH] = useState('');
  const [scoutingNotes, setScoutingNotes] = useState('');
  const [irrigationWater, setIrrigationWater] = useState('');
  const [harvestWeight, setHarvestWeight] = useState('');

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [stageFilter, setStageFilter] = useState('All');

  // URL Action Check
  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      if (urlParams.get('action') === 'add') {
        setShowActionModal('add');
      }
    }
  }, []);

  // Fields database
  const [fields, setFields] = useState<CropField[]>([
    {
      id: 'FLD-ALPHA',
      name: 'North Field - Alpha',
      cropType: 'Maize',
      variety: 'Pioneer H-32 Hybrid',
      acreage: 45,
      soilHealth: 'Optimal',
      ph: 6.5,
      growthStage: 'Vegetative Development',
      plantingDate: '2026-04-05',
      expectedHarvest: '2026-08-15',
      yieldForecast: 180,
      soilNPK: { n: 120, p: 45, k: 90 },
      status: 'Growing',
      photo: 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&q=80&w=240',
      revenue: 54000
    },
    {
      id: 'FLD-BETA',
      name: 'East Valley Orchard - Beta',
      cropType: 'Beans',
      variety: 'Organic Sweet String',
      acreage: 22,
      soilHealth: 'Excellent',
      ph: 6.8,
      growthStage: 'Flowering & Podding',
      plantingDate: '2026-04-20',
      expectedHarvest: '2026-07-28',
      yieldForecast: 44,
      soilNPK: { n: 85, p: 30, k: 70 },
      status: 'Growing',
      photo: 'https://images.unsplash.com/photo-1592417817098-8f3d6eb19675?auto=format&fit=crop&q=80&w=240',
      revenue: 22000
    },
    {
      id: 'FLD-GAMMA',
      name: 'Silo Hill - Gamma',
      cropType: 'Barley',
      variety: 'Golden Malting Two-Row',
      acreage: 60,
      soilHealth: 'Optimal',
      ph: 6.2,
      growthStage: 'Maturity & Grain Drying',
      plantingDate: '2026-03-10',
      expectedHarvest: '2026-07-10',
      yieldForecast: 210,
      soilNPK: { n: 110, p: 40, k: 95 },
      status: 'Ready for Harvest',
      photo: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&q=80&w=240',
      revenue: 73500
    }
  ]);

  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedSizeStr = localStorage.getItem('agrifamm_farm_size');
      const savedFocus = localStorage.getItem('agrifamm_primary_focus');
      
      if (savedSizeStr) {
        const numericSize = parseFloat(savedSizeStr);
        if (!isNaN(numericSize)) {
          setFields(prev => prev.map(f => {
            if (f.id === 'FLD-ALPHA') {
              return { 
                ...f, 
                acreage: Math.max(5, Math.round(numericSize * 0.4)),
                yieldForecast: Math.round(numericSize * 0.4 * 4),
                revenue: Math.round(numericSize * 0.4 * 4 * 300)
              };
            }
            if (f.id === 'FLD-BETA') {
              return { 
                ...f, 
                acreage: Math.max(2, Math.round(numericSize * 0.2)),
                yieldForecast: Math.round(numericSize * 0.2 * 2),
                revenue: Math.round(numericSize * 0.2 * 2 * 500)
              };
            }
            if (f.id === 'FLD-GAMMA') {
              return { 
                ...f, 
                acreage: Math.max(5, Math.round(numericSize * 0.4)),
                yieldForecast: Math.round(numericSize * 0.4 * 3.5),
                revenue: Math.round(numericSize * 0.4 * 3.5 * 350)
              };
            }
            return f;
          }));
        }
      }

      if (savedFocus) {
        const primaryFocusText = savedFocus.split(',')[0] || savedFocus;
        setFields(prev => prev.map(f => {
          if (f.id === 'FLD-ALPHA') {
            return { ...f, cropType: primaryFocusText };
          }
          return f;
        }));
      }
    }
  }, []);

  const selectedField = fields.find(f => f.id === selectedFieldId);

  // Filtered List
  const filteredFields = fields.filter(field => {
    const matchesSearch = 
      field.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      field.cropType.toLowerCase().includes(searchQuery.toLowerCase()) ||
      field.variety.toLowerCase().includes(searchQuery.toLowerCase()) ||
      field.id.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStage = stageFilter === 'All' || field.status === stageFilter;

    return matchesSearch && matchesStage;
  });

  // Calculate Overview Stats
  const totalFields = fields.length;
  const totalAcreage = fields.reduce((sum, f) => sum + f.acreage, 0);
  const readyForHarvestCount = fields.filter(f => f.status === 'Ready for Harvest').length;
  const pestAlertsCount = 1; // mock
  const yieldForecastTotal = fields.reduce((sum, f) => sum + f.yieldForecast, 0);
  const expectedRevenueTotal = fields.reduce((sum, f) => sum + f.revenue, 0);

  // Quick Action execution mocks
  const handleAddSoilTest = () => {
    if (!selectedFieldId || !soilPH) return;
    setFields(prev => prev.map(f => {
      if (f.id === selectedFieldId) {
        return { ...f, ph: parseFloat(soilPH) };
      }
      return f;
    }));
    setSoilPH('');
    setShowActionModal(null);
    alert(`Successfully recorded new Soil pH (${soilPH}) for field ${selectedFieldId}`);
  };

  const handleRecordIrrigation = () => {
    if (!selectedFieldId || !irrigationWater) return;
    setShowActionModal(null);
    setIrrigationWater('');
    alert(`Irrigation logged for field ${selectedFieldId}. Quantity applied: ${irrigationWater} mm`);
  };

  const handleAddScouting = () => {
    if (!selectedFieldId || !scoutingNotes) return;
    setShowActionModal(null);
    setScoutingNotes('');
    alert(`Agronomist scouting notes saved for ${selectedFieldId}`);
  };

  const handleAddHarvest = () => {
    if (!selectedFieldId || !harvestWeight) return;
    setFields(prev => prev.map(f => {
      if (f.id === selectedFieldId) {
        return { ...f, status: 'Harvested' };
      }
      return f;
    }));
    setShowActionModal(null);
    setHarvestWeight('');
    alert(`Recorded harvest yield of ${harvestWeight} tons. Field updated to Harvested.`);
  };

  return (
    <div className={styles.container}>
      {/* 1. HEADER SECTION */}
      {!selectedFieldId ? (
        <>
          <header className={styles.header}>
            <div>
              <h1 className={styles.title}>Precision Crops & Fields</h1>
              <p className={styles.subtitle}>Track crop growth cycles, GPS boundary allocations, soil nutrients, and irrigation efficiency.</p>
            </div>
            
            <div className={styles.headerActions}>
              <button className={styles.exportBtn}>
                <Download className="w-4 h-4 mr-2" />
                <span>Export Reports</span>
              </button>
              <button className={styles.addBtn} onClick={() => alert('New field crop season setup wizard')}>
                <Plus className="w-4 h-4 mr-2" />
                <span>Add Crop Season</span>
              </button>
            </div>
          </header>

          {/* 2. OVERVIEW CARDS */}
          <section className={styles.statsGrid}>
            <Card className={styles.statCard}>
              <div className={styles.statIconBox}>
                <Sprout className="w-5 h-5 text-emerald-600" />
              </div>
              <div className={styles.statContent}>
                <span className={styles.statLabel}>Total Crop Acreage</span>
                <h3 className={styles.statVal}>{totalAcreage} Acres</h3>
                <span className={styles.statSub}>{totalFields} Active Fields</span>
              </div>
            </Card>

            <Card className={styles.statCard}>
              <div className={styles.statIconBox} style={{ backgroundColor: '#ecfdf5' }}>
                <CheckCircle2 className="w-5 h-5 text-emerald-500" />
              </div>
              <div className={styles.statContent}>
                <span className={styles.statLabel}>Ready for Harvest</span>
                <h3 className={styles.statVal} style={{ color: 'var(--color-primary-light)' }}>{readyForHarvestCount}</h3>
                <span className={styles.statSub}>1 Field Pending Reap</span>
              </div>
            </Card>

            <Card className={styles.statCard}>
              <div className={styles.statIconBox} style={{ backgroundColor: '#fffbeb' }}>
                <Droplet className="w-5 h-5 text-amber-500" />
              </div>
              <div className={styles.statContent}>
                <span className={styles.statLabel}>Irrigation Schedules</span>
                <h3 className={styles.statVal} style={{ color: '#f59e0b' }}>2 Scheduled</h3>
                <span className={styles.statSub}>Automated Smart Sensors</span>
              </div>
            </Card>

            <Card className={styles.statCard}>
              <div className={styles.statIconBox} style={{ backgroundColor: '#fef2f2' }}>
                <ShieldAlert className="w-5 h-5 text-rose-500" />
              </div>
              <div className={styles.statContent}>
                <span className={styles.statLabel}>Crop Pest Alerts</span>
                <h3 className={styles.statVal} style={{ color: 'var(--color-danger)' }}>{pestAlertsCount}</h3>
                <span className={styles.statSub}>Low severity warning</span>
              </div>
            </Card>

            <Card className={styles.statCard}>
              <div className={styles.statIconBox} style={{ backgroundColor: '#f5f3ff' }}>
                <DollarSign className="w-5 h-5 text-purple-500" />
              </div>
              <div className={styles.statContent}>
                <span className={styles.statLabel}>Forecasted Revenue</span>
                <h3 className={styles.statVal}>${expectedRevenueTotal.toLocaleString()}</h3>
                <span className={styles.statSub}>Est. {yieldForecastTotal} Tons yield</span>
              </div>
            </Card>
          </section>

          {/* 3. FILTERING & SEARCH TOOLBAR */}
          <section className={styles.toolbarCard}>
            <div className={styles.searchBox}>
              <Search className="w-4 h-4 text-emerald-600 mr-2" />
              <input 
                type="text" 
                placeholder="Search by Field Name, Crop Type or Variety..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={styles.searchInput}
              />
            </div>
            
            <div className={styles.filters}>
              <div className={styles.filterItem}>
                <Filter className="w-3.5 h-3.5 mr-1.5 text-emerald-600" />
                <select value={stageFilter} onChange={(e) => setStageFilter(e.target.value)} className={styles.filterSelect}>
                  <option value="All">All Stages</option>
                  <option value="Growing">Growing</option>
                  <option value="Ready for Harvest">Ready for Harvest</option>
                  <option value="Harvested">Harvested</option>
                </select>
              </div>
            </div>
          </section>

          {/* 4. FIELD LISTING GRID */}
          <section className={styles.gridList}>
            {filteredFields.map((field) => (
              <Card 
                key={field.id} 
                className={styles.fieldCard}
                onClick={() => {
                  setSelectedFieldId(field.id);
                  setActiveTab('overview');
                }}
              >
                <img src={field.photo} alt={field.name} className={styles.fieldPhoto} />
                <div className={styles.fieldInfo}>
                  <div className={styles.fieldHeaderRow}>
                    <h3 className={styles.fieldName}>{field.name}</h3>
                    <span className={`${styles.badge} ${
                      field.status === 'Ready for Harvest' ? styles.badgeGreen : 
                      field.status === 'Growing' ? styles.badgeActive : styles.badgeYellow
                    }`}>
                      {field.status}
                    </span>
                  </div>

                  <p className={styles.fieldDesc}>{field.variety} • <strong>{field.acreage} Acres</strong></p>
                  
                  <div className={styles.fieldMiniGrid}>
                    <div className={styles.miniItem}>
                      <span>Soil Health</span>
                      <strong>{field.soilHealth} (pH {field.ph})</strong>
                    </div>
                    <div className={styles.miniItem}>
                      <span>Est. Yield</span>
                      <strong>{field.yieldForecast} Tons</strong>
                    </div>
                    <div className={styles.miniItem}>
                      <span>Expected Harvest</span>
                      <strong>{field.expectedHarvest}</strong>
                    </div>
                  </div>

                  <button className={styles.cardActionBtn}>Open Workspace</button>
                </div>
              </Card>
            ))}
          </section>
        </>
      ) : (
        /* 5. CROP MANAGEMENT WORKSPACE */
        <div className={styles.workspace}>
          {/* Workspace Back Header */}
          <div className={styles.workspaceHeaderNav}>
            <button className={styles.backBtn} onClick={() => setSelectedFieldId(null)}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              <span>Back to Field List</span>
            </button>
            <div className={styles.workspaceHeaderMeta}>
              <span>Precise Field Workspace:</span>
              <strong>{selectedField?.name}</strong>
            </div>
          </div>

          {/* Jumbotron Card */}
          <div className={styles.jumbotronCard}>
            <div className={styles.jumboMapBox}>
              {/* Interactive Precision GIS Boundary Map */}
              <svg className={styles.gpsMap} viewBox="0 0 200 140">
                {/* Background grid lines */}
                {[20, 40, 60, 80, 100, 120, 140, 160, 180].map(x => (
                  <line key={`gx-${x}`} x1={x} y1="5" x2={x} y2="135" stroke="#e5e7eb" strokeWidth="0.3" />
                ))}
                {[20, 40, 60, 80, 100, 120].map(y => (
                  <line key={`gy-${y}`} x1="10" y1={y} x2="195" y2={y} stroke="#e5e7eb" strokeWidth="0.3" />
                ))}
                
                {/* Outer Field Boundary */}
                <polygon 
                  points="20,15 180,10 190,120 30,130" 
                  fill="none" 
                  stroke="var(--color-primary-light)" 
                  strokeWidth="1.5" 
                  strokeDasharray="4 2"
                  opacity="0.6"
                />
                
                {/* Zone A - High Vigor (Green NDVI) */}
                <polygon 
                  points="25,20 90,17 85,95 32,105" 
                  className={`${styles.mapZoneA} ${styles.mapZoneInteractive}`}
                  onClick={() => setActiveTab('details')}
                  style={{ cursor: 'pointer' }}
                >
                  <title>Zone A — High Vigor (NDVI: 0.82) | Soil Moisture: 42% | NPK: 140-45-80</title>
                </polygon>
                <text x="48" y="55" fontSize="5" fill="var(--color-primary)" fontWeight="600" style={{ pointerEvents: 'none' }}>Zone A</text>
                <text x="42" y="62" fontSize="3.5" fill="var(--text-muted)" style={{ pointerEvents: 'none' }}>NDVI: 0.82</text>
                <text x="42" y="68" fontSize="3" fill="var(--color-primary)" style={{ pointerEvents: 'none' }}>Moisture: 42%</text>

                {/* Zone B - Moderate Stress (Amber) */}
                <polygon 
                  points="90,17 145,14 150,90 85,95" 
                  className={`${styles.mapZoneB} ${styles.mapZoneInteractive}`}
                  onClick={() => setActiveTab('soil')}
                  style={{ cursor: 'pointer' }}
                >
                  <title>Zone B — Moderate Stress (NDVI: 0.54) | Soil Moisture: 24% | NPK: 80-25-55</title>
                </polygon>
                <text x="108" y="48" fontSize="5" fill="#b45309" fontWeight="600" style={{ pointerEvents: 'none' }}>Zone B</text>
                <text x="102" y="55" fontSize="3.5" fill="var(--text-muted)" style={{ pointerEvents: 'none' }}>NDVI: 0.54</text>
                <text x="102" y="61" fontSize="3" fill="#b45309" style={{ pointerEvents: 'none' }}>Moisture: 24%</text>

                {/* Zone C - Low Vigor / Drainage (Red tint) */}
                <polygon 
                  points="145,14 180,12 185,115 150,90" 
                  className={`${styles.mapZoneC} ${styles.mapZoneInteractive}`}
                  onClick={() => setActiveTab('scouting')}
                  style={{ cursor: 'pointer' }}
                >
                  <title>Zone C — Low Vigor (NDVI: 0.31) | Soil Moisture: 14% | Pest: Cutworm Alert</title>
                </polygon>
                <text x="155" y="50" fontSize="5" fill="var(--color-danger)" fontWeight="600" style={{ pointerEvents: 'none' }}>Zone C</text>
                <text x="151" y="57" fontSize="3.5" fill="var(--text-muted)" style={{ pointerEvents: 'none' }}>NDVI: 0.31</text>
                <text x="151" y="63" fontSize="3" fill="var(--color-danger)" style={{ pointerEvents: 'none' }}>⚠ Pest Alert</text>
                
                {/* Scouting alert marker */}
                <circle cx="162" cy="75" r="3" fill="var(--color-danger)" opacity="0.7">
                  <animate attributeName="r" values="3;5;3" dur="2s" repeatCount="indefinite" />
                  <animate attributeName="opacity" values="0.7;0.3;0.7" dur="2s" repeatCount="indefinite" />
                </circle>

                {/* Irrigation node markers */}
                <circle cx="55" cy="80" r="2" fill="var(--color-info)" opacity="0.6" />
                <text x="59" y="82" fontSize="2.8" fill="var(--color-info)" style={{ pointerEvents: 'none' }}>💧 Pivot</text>
                
                {/* GPS Coordinates label */}
                <text x="12" y="138" fontSize="3" fill="var(--text-muted)">36.3218° E, 0.2894° S  |  Datum: WGS-84</text>
              </svg>
              <div className={styles.mapLegend}>
                <span className={styles.legendColor} style={{ backgroundColor: 'rgba(34, 197, 94, 0.25)' }} />
                <span>Zone A (High Vigor)</span>
                <span className={styles.legendColor} style={{ backgroundColor: 'rgba(234, 179, 8, 0.25)' }} />
                <span>Zone B (Stressed)</span>
                <span className={styles.legendColor} style={{ backgroundColor: 'rgba(239, 68, 68, 0.15)' }} />
                <span>Zone C (Low / Pest)</span>
                <span className={styles.legendColor} style={{ backgroundColor: 'rgba(56, 189, 248, 0.3)' }} />
                <span>Irrigation Node</span>
              </div>
            </div>

            <div className={styles.jumboDetails}>
              <div className={styles.jumboTitleRow}>
                <h2 className={styles.jumboTitle}>{selectedField?.name} - {selectedField?.cropType}</h2>
                <span className={`${styles.badge} ${
                  selectedField?.status === 'Ready for Harvest' ? styles.badgeGreen : styles.badgeActive
                }`}>
                  {selectedField?.status}
                </span>
              </div>

              <div className={styles.jumboMetaGrid}>
                <div>
                  <span className={styles.jumboMetaLabel}>Variety Planted</span>
                  <span className={styles.jumboMetaVal}>{selectedField?.variety}</span>
                </div>
                <div>
                  <span className={styles.jumboMetaLabel}>GPS Coordinates</span>
                  <span className={styles.jumboMetaVal}>36.3218° E, 0.2894° S</span>
                </div>
                <div>
                  <span className={styles.jumboMetaLabel}>Field Size</span>
                  <span className={styles.jumboMetaVal}>{selectedField?.acreage} Acres</span>
                </div>
                <div>
                  <span className={styles.jumboMetaLabel}>Planting Date</span>
                  <span className={styles.jumboMetaVal}>{selectedField?.plantingDate}</span>
                </div>
              </div>

              {/* Workspace Action Buttons */}
              <div className={styles.quickActionBox}>
                <button className={styles.actionBtn} onClick={() => setShowActionModal('soil')}>
                  Add Soil Test
                </button>
                <button className={styles.actionBtn} onClick={() => setShowActionModal('irrigation')}>
                  Record Irrigation
                </button>
                <button className={styles.actionBtn} onClick={() => setShowActionModal('scouting')}>
                  Add Scouting Notes
                </button>
                {selectedField?.status === 'Ready for Harvest' && (
                  <button className={styles.actionBtn} onClick={() => setShowActionModal('harvest')} style={{ backgroundColor: 'var(--color-primary)', color: 'white' }}>
                    Log Harvest
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* TAB SECTION */}
          <div className={styles.workspaceTabsContainer}>
            <div className={styles.tabsMenu}>
              {[
                { id: 'overview', label: 'Overview', icon: <BookOpen className="w-4 h-4" /> },
                { id: 'details', label: 'Field Boundaries', icon: <Compass className="w-4 h-4" /> },
                { id: 'cycle', label: 'Growth Cycle', icon: <Clock className="w-4 h-4" /> },
                { id: 'soil', label: 'Soil Health', icon: <Layers className="w-4 h-4" /> },
                { id: 'inputs', label: 'Inputs Applied', icon: <FileText className="w-4 h-4" /> },
                { id: 'irrigation', label: 'Irrigation Logs', icon: <Droplet className="w-4 h-4" /> },
                { id: 'scouting', label: 'Field Scouting', icon: <MapPin className="w-4 h-4" /> },
                { id: 'pest', label: 'Chemical Controls', icon: <Activity className="w-4 h-4" /> },
                { id: 'harvest', label: 'Harvest yields', icon: <TrendingUp className="w-4 h-4" /> }
              ].map(t => (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id as any)}
                  className={`${styles.tabBtn} ${activeTab === t.id ? styles.tabBtnActive : ''}`}
                >
                  {t.icon}
                  <span>{t.label}</span>
                </button>
              ))}
            </div>

            {/* TAB CONTENTS */}
            <div className={styles.tabContentArea}>
              
              {/* TAB 1: OVERVIEW */}
              {activeTab === 'overview' && (
                <div className={styles.grid2}>
                  <Card className={styles.contentCard}>
                    <h3 className={styles.cardHeaderTitle}>Crop Identity & Lot Details</h3>
                    <div className={styles.detailsGrid}>
                      <div className={styles.detailRow}><span>Field Tag ID:</span> <strong>{selectedField?.id}</strong></div>
                      <div className={styles.detailRow}><span>Crop Classification:</span> <strong>{selectedField?.cropType}</strong></div>
                      <div className={styles.detailRow}><span>Seed Lot Number:</span> <strong>#SL-PIONEER-9042</strong></div>
                      <div className={styles.detailRow}><span>Seed Supplier:</span> <strong>Pioneer Seed Corp</strong></div>
                      <div className={styles.detailRow}><span>Certified Organic:</span> <strong>No (Premium Hybrid)</strong></div>
                      <div className={styles.detailRow}><span>Planting Density:</span> <strong>32,000 seeds / acre</strong></div>
                    </div>
                  </Card>

                  <Card className={styles.contentCard}>
                    <h3 className={styles.cardHeaderTitle}>Yield & Revenue Outlook</h3>
                    <div className={styles.detailsGrid}>
                      <div className={styles.detailRow}><span>Expected Yield Target:</span> <strong>{selectedField?.yieldForecast} Tons</strong></div>
                      <div className={styles.detailRow}><span>Base Contract Price:</span> <strong>$350.00 / Ton</strong></div>
                      <div className={styles.detailRow}><span>Estimated Gross Revenue:</span> <strong>${selectedField?.revenue.toLocaleString()}</strong></div>
                      <div className={styles.detailRow}><span>Watering Method:</span> <strong>Center Pivot Sprinklers</strong></div>
                      <div className={styles.detailRow}><span>Active Growing Season:</span> <strong>Season A 2026</strong></div>
                    </div>
                  </Card>
                </div>
              )}

              {/* TAB 2: FIELD DETAILS */}
              {activeTab === 'details' && (
                <div className={styles.grid2}>
                  <Card className={styles.contentCard}>
                    <h3 className={styles.cardHeaderTitle}>Land & Environmental Stats</h3>
                    <div className={styles.detailsGrid}>
                      <div className={styles.detailRow}><span>Total Acres:</span> <strong>{selectedField?.acreage} Acres</strong></div>
                      <div className={styles.detailRow}><span>Elevation Level:</span> <strong>1,842 meters ASL</strong></div>
                      <div className={styles.detailRow}><span>Soil Classification:</span> <strong>Clay Loam (Rich Humus)</strong></div>
                      <div className={styles.detailRow}><span>Drainage Capacity:</span> <strong>High (Sub-surface tiled pipes)</strong></div>
                      <div className={styles.detailRow}><span>Slope Profile:</span> <strong>2.1% Eastward incline</strong></div>
                      <div className={styles.detailRow}><span>Land Registry:</span> <strong>Section 14B, Plot #9</strong></div>
                    </div>
                  </Card>

                  <Card className={styles.contentCard}>
                    <h3 className={styles.cardHeaderTitle}>Historical Crop Rotation</h3>
                    <div className={styles.detailsGrid}>
                      <div className={styles.detailRow}><span>Previous Season (2025 B):</span> <strong>Clover Cover Crop (Soil Rest)</strong></div>
                      <div className={styles.detailRow}><span>Previous Season (2025 A):</span> <strong>Wheat (Golden Kernel)</strong></div>
                      <div className={styles.detailRow}><span>Previous Season (2024 B):</span> <strong>Soybeans (NPK Fixing)</strong></div>
                    </div>
                  </Card>
                </div>
              )}

              {/* TAB 3: CROP CYCLE */}
              {activeTab === 'cycle' && (
                <Card className={styles.contentCard}>
                  <h3 className={styles.cardHeaderTitle}>Phenological Growth Progression</h3>
                  <div className={styles.cycleGrid}>
                    <div className={styles.cycleHeaderStats}>
                      <div className={styles.cycleStatBox}><span>Days After Planting (DAP)</span> <strong>91 Days</strong></div>
                      <div className={styles.cycleStatBox}><span>Growing Degree Days (GDD)</span> <strong>1,450 GDD</strong></div>
                      <div className={styles.cycleStatBox}><span>Growth Progress</span> <strong>75%</strong></div>
                      <div className={styles.cycleStatBox}><span>Expected Harvest Date</span> <strong>{selectedField?.expectedHarvest}</strong></div>
                    </div>
                    
                    {/* Visual Timeline of Growth Stages */}
                    <div className={styles.stagesBar}>
                      {[
                        { name: 'Preparation', active: true },
                        { name: 'Planting', active: true },
                        { name: 'Emergence', active: true },
                        { name: 'Vegetative', active: true },
                        { name: 'Flowering', active: selectedField?.id === 'FLD-BETA' || selectedField?.id === 'FLD-GAMMA' },
                        { name: 'Maturity', active: selectedField?.id === 'FLD-GAMMA' },
                        { name: 'Harvest', active: false }
                      ].map((s, idx) => (
                        <div key={idx} className={`${styles.stageStep} ${s.active ? styles.stageActive : ''}`}>
                          <span className={styles.stageDot} />
                          <label>{s.name}</label>
                        </div>
                      ))}
                    </div>
                  </div>
                </Card>
              )}

              {/* TAB 4: SOIL HEALTH */}
              {activeTab === 'soil' && (
                <div className={styles.grid2}>
                  <Card className={styles.contentCard}>
                    <h3 className={styles.cardHeaderTitle}>Soil Nutrient Ratios</h3>
                    <p className={styles.cardSubText}>Soil Health status: <strong>{selectedField?.soilHealth}</strong>. Test pH: <strong>{selectedField?.ph}</strong>.</p>
                    <div className={styles.detailsGrid}>
                      <div className={styles.detailRow}><span>Nitrogen (N) Content:</span> <strong>{selectedField?.soilNPK.n} ppm (Optimal)</strong></div>
                      <div className={styles.detailRow}><span>Phosphorus (P) Content:</span> <strong>{selectedField?.soilNPK.p} ppm (Optimal)</strong></div>
                      <div className={styles.detailRow}><span>Potassium (K) Content:</span> <strong>{selectedField?.soilNPK.k} ppm (High)</strong></div>
                      <div className={styles.detailRow}><span>Organic Matter:</span> <strong>4.2%</strong></div>
                      <div className={styles.detailRow}><span>Moisture Content:</span> <strong>28.4% (Sensor logged)</strong></div>
                      <div className={styles.detailRow}><span>Soil Temperature:</span> <strong>19.2 °C</strong></div>
                      <div className={styles.detailRow}><span>Electrical Conductivity:</span> <strong>1.8 dS/m</strong></div>
                    </div>
                  </Card>

                  <Card className={styles.contentCard}>
                    <h3 className={styles.cardHeaderTitle}>Historical Soil Reports</h3>
                    <div className={styles.docsList}>
                      <div className={styles.docItem}>
                        <FileText className="w-5 h-5 text-emerald-600 mr-3" />
                        <div>
                          <strong>Spring Soil Lab Report.pdf</strong>
                          <span>April 2026 • SoilCare Diagnostics • 890 KB</span>
                        </div>
                      </div>
                    </div>
                  </Card>
                </div>
              )}

              {/* TAB 5: INPUTS APPLIED */}
              {activeTab === 'inputs' && (
                <Card className={styles.contentCard}>
                  <h3 className={styles.cardHeaderTitle}>Nutrients & Fertilizers Log</h3>
                  <table className={styles.inputsTable}>
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Input Type</th>
                        <th>Product / Variety</th>
                        <th>Composition (N-P-K)</th>
                        <th>Quantity Applied</th>
                        <th>Application Rate</th>
                        <th>Cost</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td>2026-04-06</td>
                        <td>Seed Lot</td>
                        <td>Pioneer H-32 Hybrid Maize</td>
                        <td>-</td>
                        <td>1,440,000 seeds</td>
                        <td>32,000 seeds/acre</td>
                        <td>$2,450</td>
                      </tr>
                      <tr>
                        <td>2026-05-12</td>
                        <td>Fertilizer</td>
                        <td>DAP (Di-Ammonium Phosphate)</td>
                        <td>18-46-0</td>
                        <td>4.5 Tons</td>
                        <td>100 kg / acre</td>
                        <td>$3,150</td>
                      </tr>
                      <tr>
                        <td>2026-06-18</td>
                        <td>Fertilizer</td>
                        <td>Urea Concentrate</td>
                        <td>46-0-0</td>
                        <td>3.6 Tons</td>
                        <td>80 kg / acre</td>
                        <td>$2,200</td>
                      </tr>
                    </tbody>
                  </table>
                </Card>
              )}

              {/* TAB 6: IRRIGATION LOGS */}
              {activeTab === 'irrigation' && (
                <Card className={styles.contentCard}>
                  <h3 className={styles.cardHeaderTitle}>Precision Watering Runs</h3>
                  <div className={styles.detailsGrid}>
                    <div className={styles.detailRow}><span>Irrigation System:</span> <strong>Automated Center Pivot B</strong></div>
                    <div className={styles.detailRow}><span>Primary Water Source:</span> <strong>Valley Dam Reservoirs (Water Permit #9842)</strong></div>
                    <div className={styles.detailRow}><span>Daily Application Rate:</span> <strong>12 mm / Day</strong></div>
                    <div className={styles.detailRow}><span>Soil Moisture Target:</span> <strong>30%</strong></div>
                    <div className={styles.detailRow}><span>Last Watering Run:</span> <strong>2026-07-03 (15 mm applied)</strong></div>
                    <div className={styles.detailRow}><span>Water Use Efficiency:</span> <strong>92.4% (Sprayer droplet optimization)</strong></div>
                  </div>
                </Card>
              )}

              {/* TAB 7: FIELD SCOUTING */}
              {activeTab === 'scouting' && (
                <Card className={styles.contentCard}>
                  <h3 className={styles.cardHeaderTitle}>GPS-Tagged Scouting Reports</h3>
                  <div className={styles.scoutingTimeline}>
                    <div className={styles.scoutItem}>
                      <div className={styles.scoutHeader}>
                        <strong>Grace Omwamba (Agronomist)</strong>
                        <span className={styles.scoutDate}>2026-06-25</span>
                      </div>
                      <p className={styles.scoutNotes}>
                        "Spotted early sign of Fall Armyworm infestation in Northern quadrant (Zone B). Defoliation is currently under 2%. Recommended immediate target spraying with Coragen pesticide before larvae burrow."
                      </p>
                      <div className={styles.badgeRow}>
                        <span className={styles.scoutBadgeRed}>Pest Warning</span>
                        <span className={styles.scoutCoordinates}>GPS: 36.3221 E, 0.2891 S</span>
                      </div>
                    </div>
                  </div>
                </Card>
              )}

              {/* TAB 8: CHEMICAL CONTROLS */}
              {activeTab === 'pest' && (
                <Card className={styles.contentCard}>
                  <h3 className={styles.cardHeaderTitle}>Pesticide & Herbicide Compliance</h3>
                  <div className={styles.detailsGrid}>
                    <div className={styles.detailRow}><span>Target Species:</span> <strong>Fall Armyworm (Spodoptera frugiperda)</strong></div>
                    <div className={styles.detailRow}><span>Treatment Product:</span> <strong>Coragen Insecticide (Active: Rynaxypyr)</strong></div>
                    <div className={styles.detailRow}><span>EPA Registration No:</span> <strong>#EPA-279-9586</strong></div>
                    <div className={styles.detailRow}><span>Application Method:</span> <strong>Tractor Boom Sprayer (Operator: Grace)</strong></div>
                    <div className={styles.detailRow}><span>Pre-Harvest Interval (PHI):</span> <strong>14 Days (Mandatory compliance)</strong></div>
                    <div className={styles.detailRow}><span>Re-Entry Interval (REI):</span> <strong>4 Hours (Field locked)</strong></div>
                    <div className={styles.detailRow}><span>Application Date:</span> <strong>2026-06-26</strong></div>
                  </div>
                </Card>
              )}

              {/* TAB 9: HARVEST YIELDS */}
              {activeTab === 'harvest' && (
                <Card className={styles.contentCard}>
                  <h3 className={styles.cardHeaderTitle}>Harvest & Storage Logs</h3>
                  {selectedField?.status === 'Harvested' ? (
                    <div className={styles.detailsGrid}>
                      <div className={styles.detailRow}><span>Harvest Date:</span> <strong>2026-07-04</strong></div>
                      <div className={styles.detailRow}><span>Gross Weight Harvested:</span> <strong>214.2 Tons</strong></div>
                      <div className={styles.detailRow}><span>Moisture Content:</span> <strong>13.4% (Optimal for drying)</strong></div>
                      <div className={styles.detailRow}><span>Quality Grade:</span> <strong>Grade No. 1 Yellow Maize</strong></div>
                      <div className={styles.detailRow}><span>Storage Facility:</span> <strong>Silo #3 (Silo Hill Complex)</strong></div>
                      <div className={styles.detailRow}><span>Transport Vehicle:</span> <strong>Fendt Tractor #2 + Dump Trailer</strong></div>
                    </div>
                  ) : (
                    <div className={styles.harvestEmpty}>
                      <p>Field is currently in the **{selectedField?.growthStage}** stage.</p>
                      <p className={styles.cardSubText}>Once field reaches maturity, click the **Log Harvest** quick action button above to register yield tonnage.</p>
                    </div>
                  )}
                </Card>
              )}

            </div>
          </div>
        </div>
      )}

      {/* QUICK ACTION MODALS (MOCKED UI OVERLAY) */}
      {showActionModal === 'soil' && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <div className={styles.modalHeader}>
              <h3>Register Soil Test</h3>
              <button onClick={() => setShowActionModal(null)} className={styles.modalCloseBtn}>
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className={styles.modalBody}>
              <p>Log a new lab pH reading for field <strong>{selectedFieldId}</strong>.</p>
              <Input
                label="Soil pH"
                type="number"
                placeholder="6.6"
                value={soilPH}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSoilPH(e.target.value)}
              />
            </div>
            <div className={styles.modalFooter}>
              <button onClick={() => setShowActionModal(null)} className={styles.cancelBtn}>Cancel</button>
              <button onClick={handleAddSoilTest} className={styles.confirmBtn} disabled={!soilPH}>Save Soil pH</button>
            </div>
          </div>
        </div>
      )}

      {showActionModal === 'add' && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal} style={{ maxWidth: '680px' }}>
            <div className={styles.modalHeader}>
              <h3>Add New Crop Cycle</h3>
              <button onClick={() => setShowActionModal(null)} className={styles.modalCloseBtn}>
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className={styles.modalBody} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <Input id="crop-field-name" label="Target Field Name" placeholder="e.g. North Field - Alpha" />
              <Input id="crop-type" label="Crop Type" placeholder="e.g. Maize / Beans / Wheat" />
              <Input id="crop-variety" label="Seed Variety & Hybrid" placeholder="e.g. Pioneer H-32 Hybrid" />
              <Input id="crop-acreage" label="Cultivated Acreage (Acres)" type="number" placeholder="45" />
              <Input id="crop-stage" label="Initial Growth Stage" placeholder="e.g. Vegetative / Seedling" />
              <Input id="crop-plant-date" label="Planting / Sowing Date" type="date" />
              <Input id="crop-harvest-date" label="Expected Harvest Date" type="date" />
              <Input id="crop-yield" label="Yield Forecast (Metric Tons)" type="number" placeholder="180" />
              <Input id="crop-ph" label="Target Soil pH" type="number" step="0.1" placeholder="6.5" />
              <Input id="crop-revenue" label="Estimated Revenue ($)" type="number" placeholder="54000" />
              
              <div style={{ gridColumn: 'span 2' }}>
                <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px', display: 'block' }}>
                  Crop Field Image / Photo Upload
                </label>
                <input 
                  type="file" 
                  accept="image/*" 
                  style={{ width: '100%', padding: '8px', border: '1px solid var(--border-subtle)', borderRadius: '6px', background: 'var(--bg-base)', color: 'var(--text-primary)' }}
                />
              </div>
            </div>
            <div className={styles.modalFooter}>
              <button onClick={() => setShowActionModal(null)} className={styles.cancelBtn}>Cancel</button>
              <button onClick={() => {
                const nameEl = document.getElementById('crop-field-name') as HTMLInputElement;
                const typeEl = document.getElementById('crop-type') as HTMLInputElement;
                const varietyEl = document.getElementById('crop-variety') as HTMLInputElement;
                const acreageEl = document.getElementById('crop-acreage') as HTMLInputElement;
                const harvestDateEl = document.getElementById('crop-harvest-date') as HTMLInputElement;
                const yieldEl = document.getElementById('crop-yield') as HTMLInputElement;
                const revEl = document.getElementById('crop-revenue') as HTMLInputElement;

                const name = nameEl?.value || 'New Crop Plot';
                const cropType = typeEl?.value || 'Maize';
                const variety = varietyEl?.value || 'Hybrid Seed';
                const acreage = parseFloat(acreageEl?.value) || 30;
                const expectedHarvest = harvestDateEl?.value || '2026-09-01';
                const yieldForecast = parseFloat(yieldEl?.value) || 120;
                const revenue = parseFloat(revEl?.value) || 36000;

                const newCrop: CropField = {
                  id: `FLD-${Math.random().toString(36).substring(2, 7).toUpperCase()}`,
                  name,
                  cropType,
                  variety,
                  acreage,
                  soilHealth: 'Optimal',
                  ph: 6.5,
                  growthStage: 'Vegetative',
                  plantingDate: new Date().toISOString().split('T')[0],
                  expectedHarvest,
                  yieldForecast,
                  soilNPK: { n: 110, p: 40, k: 85 },
                  status: 'Growing',
                  photo: 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&q=80&w=240',
                  revenue
                };

                setFields([newCrop, ...fields]);
                setShowActionModal(null);
                alert(`Crop ${cropType} (${variety}) added successfully!`);
              }} className={styles.confirmBtn}>Add Crop Cycle</button>
            </div>
          </div>
        </div>
      )}

      {showActionModal === 'irrigation' && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <div className={styles.modalHeader}>
              <h3>Record Irrigation Run</h3>
              <button onClick={() => setShowActionModal(null)} className={styles.modalCloseBtn}>
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className={styles.modalBody}>
              <p>Log irrigation details for field <strong>{selectedFieldId}</strong>.</p>
              <Input
                label="Water Applied (mm)"
                type="number"
                placeholder="15"
                value={irrigationWater}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setIrrigationWater(e.target.value)}
              />
            </div>
            <div className={styles.modalFooter}>
              <button onClick={() => setShowActionModal(null)} className={styles.cancelBtn}>Cancel</button>
              <button onClick={handleRecordIrrigation} className={styles.confirmBtn} disabled={!irrigationWater}>Log Run</button>
            </div>
          </div>
        </div>
      )}

      {showActionModal === 'scouting' && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <div className={styles.modalHeader}>
              <h3>Record Scouting Log</h3>
              <button onClick={() => setShowActionModal(null)} className={styles.modalCloseBtn}>
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className={styles.modalBody}>
              <p>Register field health parameters observed for field <strong>{selectedFieldId}</strong>.</p>
              <Input
                label="Observation Notes"
                type="text"
                placeholder="Spotted some weed pressure or dry foliage in Zone A"
                value={scoutingNotes}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setScoutingNotes(e.target.value)}
              />
            </div>
            <div className={styles.modalFooter}>
              <button onClick={() => setShowActionModal(null)} className={styles.cancelBtn}>Cancel</button>
              <button onClick={handleAddScouting} className={styles.confirmBtn} disabled={!scoutingNotes}>Save Scouting</button>
            </div>
          </div>
        </div>
      )}

      {showActionModal === 'harvest' && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <div className={styles.modalHeader}>
              <h3>Record Harvest Yield</h3>
              <button onClick={() => setShowActionModal(null)} className={styles.modalCloseBtn}>
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className={styles.modalBody}>
              <p>Register crop yield tonnage harvested from field <strong>{selectedFieldId}</strong>.</p>
              <Input
                label="Tons Harvested"
                type="number"
                placeholder="210"
                value={harvestWeight}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setHarvestWeight(e.target.value)}
              />
            </div>
            <div className={styles.modalFooter}>
              <button onClick={() => setShowActionModal(null)} className={styles.cancelBtn}>Cancel</button>
              <button onClick={handleAddHarvest} className={styles.confirmBtn} disabled={!harvestWeight}>Complete Harvest</button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
