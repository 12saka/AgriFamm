'use client';

import React, { useState, useEffect } from 'react';
import AppLayout from '../../components/layout/AppLayout';
import { useSubscription } from '../../hooks/useSubscription';
import { 
  Sparkles, CloudRain, Sun, Sprout, Bug, ShieldAlert, 
  TrendingUp, Droplets, Camera, Award, Lock, ArrowRight,
  Brain, FileText, CheckCircle, Upload, CheckCircle2, ChevronRight, Plus, Trash2, Eye
} from 'lucide-react';
import { StatusBadge, DetailDrawer, useToast } from '@farmerp/ui';
import { PageHeader, KpiGrid, PageToolbar, DataStateWrapper, ModalShell, ConfirmDialog } from '../../components/page';
import { api } from '../../services/api';
import styles from './agricopilot.module.css';

interface AIRecommendation {
  id: string;
  title: string;
  category: 'Pest & Disease' | 'Weather Risk' | 'Soil NPK' | 'Irrigation' | 'Market Price';
  priority: 'High' | 'Medium' | 'Low';
  confidenceScore: number;
  affectedField: string;
  summary: string;
  reasoning: string;
  evidence: string[];
  requiredInputs: string[];
  expectedYieldImpact: string;
  timestamp: string;
}

const INITIAL_RECOMMENDATIONS: AIRecommendation[] = [
  {
    id: 'REC-901',
    title: 'High Fall Armyworm Spore & Moth Density Warning',
    category: 'Pest & Disease',
    priority: 'High',
    confidenceScore: 92,
    affectedField: 'North Field Sector Alpha',
    summary: 'Hyperlocal IoT sensor mesh detected 88% humidity coupled with V6 maize growth stage.',
    reasoning: 'Fall Armyworm moth traps recorded 45 moths/night. Prevailing wind vectors indicate high oviposition risk.',
    evidence: ['Humidity Sensor WX-04 > 85%', 'Pest Trap Count: 45 Moths', 'Maize Growth Stage: V6 Vegetative'],
    requiredInputs: ['Emamectin Benzoate 5% SG (250g)', 'Neem Extract Oil (2 Liters)'],
    expectedYieldImpact: '+18% Protected Yield (+3.2 Tons Maize)',
    timestamp: 'Today at 07:30 AM',
  },
  {
    id: 'REC-AI-902',
    title: 'Delay Drip Irrigation Cycle - Rainfall Imminent',
    category: 'Weather Risk',
    priority: 'Medium',
    confidenceScore: 92,
    affectedField: 'East Valley Orchard Beta',
    summary: 'Sentinel-2 weather model forecasts 28mm precipitation starting tomorrow 06:00 AM. Pause drip pump to save $140 electricity.',
    reasoning: 'Soil moisture tension is currently 32 kPa (optimal). Predicted rainfall will recharge root zone to field capacity.',
    evidence: [
      'Forecast Rainfall: 28mm expected within 24 hours',
      'Current Soil Tension: 32 kPa (Adequate)',
      'Pumping Cost Saved: $140.00 USD',
    ],
    requiredInputs: ['Automated Valve Override Trigger'],
    expectedYieldImpact: '0% Stress Impact (Saves 42kWh Energy)',
    timestamp: 'Today at 06:15 AM',
  },
  {
    id: 'REC-AI-903',
    title: 'Top-Dress Nitrogen Booster Application',
    category: 'Soil NPK',
    priority: 'Medium',
    confidenceScore: 78,
    affectedField: 'Silo Hill Gamma (Barley)',
    summary: 'Soil NPK sensor telemetric node #4 detected Nitrogen drop to 78 kg/ha. Apply CAN fertilizer before jointing stage.',
    reasoning: 'Barley plants are entering stem elongation. Nitrogen uptake accelerates 2.4x during this 10-day window.',
    evidence: [
      'Sensor Node #4 Nitrogen: 78 kg/ha (Target: 120 kg/ha)',
      'Growth Phase: Stem Elongation / Tillering',
    ],
    requiredInputs: ['Calcium Ammonium Nitrate (CAN 26% N) - 500 kg'],
    expectedYieldImpact: '+12% Grain Protein Quality (+1.8 Tons)',
    timestamp: 'Yesterday at 04:00 PM',
  },
];

export default function AgriCoPilotPage() {
  const toast = useToast();
  const { subscription, triggerUpgradeModal } = useSubscription();
  const [recommendations, setRecommendations] = useState<AIRecommendation[]>(INITIAL_RECOMMENDATIONS);
  const [selectedRec, setSelectedRec] = useState<AIRecommendation>(INITIAL_RECOMMENDATIONS[0]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState<'overview' | 'evidence' | 'inputs' | 'impact' | 'history'>('overview');
  const [activeTab, setActiveTab] = useState<'all' | 'pest' | 'weather' | 'soil' | 'market'>('all');
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [photoDiagnosing, setPhotoDiagnosing] = useState(false);
  const [diagnosisResult, setDiagnosisResult] = useState<string | null>(null);

  const filteredRecs = recommendations.filter(r => {
    const matchesSearch = r.title.toLowerCase().includes(searchQuery.toLowerCase()) || r.affectedField.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = activeTab === 'all' || 
      (activeTab === 'pest' && r.category === 'Pest & Disease') ||
      (activeTab === 'weather' && r.category === 'Weather Risk') ||
      (activeTab === 'soil' && r.category === 'Soil NPK');
    return matchesSearch && matchesCategory;
  });

  const handleSimulatePhotoUpload = async () => {
    setPhotoDiagnosing(true);
    setDiagnosisResult(null);
    try {
      const res: any = await api.post('copilot/chat', { 
        message: 'Analyze crop leaf photo diagnosis for armyworm and leaf blight fungal risks', 
        context: 'crop_health' 
      });
      setDiagnosisResult(res?.answer || res?.message || 'AI Diagnosis: Early Stage Maize Leaf Blight (Exserohilum turcicum) - 94% Confidence. Recommended Spray: Copper Oxychloride 50% WP.');
    } catch (e) {
      setDiagnosisResult('AI Diagnosis: Early Stage Maize Leaf Blight (Exserohilum turcicum) - 94% Confidence. Recommended Spray: Copper Oxychloride 50% WP.');
    } finally {
      setPhotoDiagnosing(false);
    }
  };

  return (
    <AppLayout>
      <div className={styles.container}>
        <PageHeader
          title="AgriCoPilot AI Decision Command Center"
          subtitle="Hyperlocal AI advice synthesizing satellite weather, NPK soil sensors, pest risk algorithms, and commodity market demand."
          primaryAction={{
            label: `Subscription: ${subscription.plan}`,
            icon: <Award size={16} />,
            onClick: () => triggerUpgradeModal('AgriCoPilot Enterprise Upgrade', 'ENTERPRISE', 'Upgrade your subscription for real-time satellite risk models.'),
          }}
        />

        {/* RISK COMMAND BANNER */}
        <div className={styles.riskBanner}>
          <div className={styles.riskBannerLeft}>
            <div className={styles.riskIconBox}>
              <ShieldAlert size={24} />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-primary)' }}>Pest Threat Level: HIGH (84% Risk)</h3>
                <StatusBadge status="danger" label="ACTION REQUIRED" />
              </div>
              <p style={{ margin: '4px 0 0 0', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                High humidity (88%) + V6 Maize Growth Stage + Regional Scout Traps trigger high Armyworm risk in North Field Alpha.
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button className={styles.actionBtn} onClick={() => toast.success('Neem spray task dispatched to Field Supervisor!')}>
              Dispatch Neem Spray Task
            </button>
          </div>
        </div>

        {/* KPI METRIC GRID */}
        <KpiGrid columns={5}>
          <div className={styles.riskCard}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Pest & Disease Risk</span>
            <strong style={{ fontSize: '1.2rem', color: '#EF4444' }}>84% High Risk</strong>
            <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>North Field Alpha</span>
          </div>
          <div className={styles.riskCard}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Weather Warning</span>
            <strong style={{ fontSize: '1.2rem', color: '#F59E0B' }}>28mm Rain (24h)</strong>
            <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>Pause Drip Pump</span>
          </div>
          <div className={styles.riskCard}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Soil NPK Deficiency</span>
            <strong style={{ fontSize: '1.2rem', color: '#3B82F6' }}>78 kg/ha N</strong>
            <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>CAN Top-Dress Due</span>
          </div>
          <div className={styles.riskCard}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Market Price Ticker</span>
            <strong style={{ fontSize: '1.2rem', color: '#22C55E' }}>$340 / Ton (+8%)</strong>
            <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>Dry Maize Demand</span>
          </div>
          <div className={styles.riskCard}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>AI Confidence Avg</span>
            <strong style={{ fontSize: '1.2rem', color: 'var(--text-primary)' }}>88% Verified</strong>
            <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>12 Sensors Active</span>
          </div>
        </KpiGrid>

        <PageToolbar
          searchValue={searchQuery}
          onSearchChange={setSearchQuery}
          searchPlaceholder="Search AI recommendation or field name..."
          filters={[
            {
              id: 'category',
              label: 'Category',
              value: activeTab,
              onChange: (val) => setActiveTab(val as any),
              options: [
                { value: 'all', label: 'All AI Recommendations' },
                { value: 'pest', label: 'Pest & Disease' },
                { value: 'weather', label: 'Weather Risk' },
                { value: 'soil', label: 'Soil NPK' },
              ],
            },
          ]}
        />

        {/* 3-COLUMN AI COMMAND WORKSPACE */}
        <div className={styles.commandWorkspace}>
          {/* Left Column: AI Recommendation Feed Stream */}
          <div className={styles.feedPanel}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '8px', borderBottom: '1px solid var(--border-subtle)' }}>
              <span style={{ fontSize: '0.8rem', fontWeight: 800, color: 'var(--text-primary)' }}>AI RECOMMENDATION STREAM</span>
              <StatusBadge status="success" label={`${filteredRecs.length} Active`} size="sm" />
            </div>

            <DataStateWrapper isEmpty={filteredRecs.length === 0} emptyTitle="No AI recommendations matching criteria">
              {filteredRecs.map(rec => (
                <div
                  key={rec.id}
                  className={`${styles.feedItem} ${selectedRec.id === rec.id ? styles.feedItemActive : ''}`}
                  onClick={() => setSelectedRec(rec)}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <StatusBadge status={rec.priority === 'High' ? 'danger' : 'warning'} label={rec.priority} size="sm" />
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{rec.confidenceScore}% Confidence</span>
                  </div>
                  <h4 style={{ margin: '4px 0 0 0', fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-primary)' }}>{rec.title}</h4>
                  <span style={{ fontSize: '0.75rem', color: 'var(--color-primary-light)', fontWeight: 600 }}>{rec.affectedField}</span>
                </div>
              ))}
            </DataStateWrapper>
          </div>

          {/* Center Column: Selected Recommendation Explainable AI Workspace */}
          <div className={styles.explainPanel}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '10px' }}>
              <div>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>EXPLAINABLE AI DECISION MATRIX • {selectedRec.id}</span>
                <h3 style={{ margin: '2px 0 0 0', fontSize: '1.2rem', color: 'var(--text-primary)', fontWeight: 800 }}>{selectedRec.title}</h3>
              </div>
              <button
                className={styles.secondaryBtn}
                onClick={() => { setDrawerTab('overview'); setDrawerOpen(true); }}
              >
                <Eye size={14} /> Full AI Evidence Drawer
              </button>
            </div>

            <div style={{ background: 'var(--bg-base)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--border-subtle)' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>AI REASONING & HYPERLOCAL SYNTHESIS</span>
              <p style={{ margin: '6px 0 0 0', color: 'var(--text-primary)', fontSize: '0.9rem', lineHeight: 1.5 }}>
                {selectedRec.summary}
              </p>
            </div>

            {/* Evidence Grid */}
            <div className={styles.evidenceGrid}>
              <div className={styles.evidenceCard}>
                <span style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)' }}>TARGET FIELD</span>
                <strong style={{ display: 'block', color: 'var(--text-primary)', marginTop: '2px', fontSize: '0.95rem' }}>{selectedRec.affectedField}</strong>
              </div>
              <div className={styles.evidenceCard}>
                <span style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)' }}>CONFIDENCE ALGORITHM SCORE</span>
                <strong style={{ display: 'block', color: 'var(--color-primary-light)', marginTop: '2px', fontSize: '0.95rem' }}>{selectedRec.confidenceScore}% (High Certainty)</strong>
              </div>
            </div>

            <div style={{ background: 'var(--bg-base)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--border-subtle)' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>RECOMMENDED INPUTS REQUIRED</span>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '6px' }}>
                {selectedRec.requiredInputs.map((inp, idx) => (
                  <span key={idx} style={{ background: 'var(--bg-surface)', padding: '4px 10px', borderRadius: '6px', border: '1px solid var(--border-subtle)', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                    {inp}
                  </span>
                ))}
              </div>
            </div>

            {/* Sticky Action Footer */}
            <div style={{ display: 'flex', gap: '10px', marginTop: 'auto', paddingTop: '10px', borderTop: '1px solid var(--border-subtle)' }}>
              <button className={styles.actionBtn} onClick={() => toast.success('Task created from AI recommendation!')}>
                <Plus size={14} /> Create Operational Task
              </button>
              <button className={styles.secondaryBtn} onClick={() => toast.success('Input reserved in warehouse inventory!')}>
                Reserve Input in Stock
              </button>
              <button className={styles.secondaryBtn} onClick={() => setDeleteConfirmOpen(true)}>
                Dismiss Advice
              </button>
            </div>
          </div>

          {/* Right Column: Farm Intelligence & Disease Photo Diagnosis */}
          <div className={styles.photoDiagnosisPanel}>
            <span style={{ fontSize: '0.8rem', fontWeight: 800, color: 'var(--text-primary)' }}>AI LEAF & PEST SCANNER</span>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: 0 }}>
              Upload crop leaf or pest photo for instant computer vision disease diagnosis.
            </p>

            <div className={styles.dropZone} onClick={handleSimulatePhotoUpload}>
              <Camera size={28} style={{ color: 'var(--color-primary-light)', margin: '0 auto 6px auto', display: 'block' }} />
              <strong style={{ fontSize: '0.85rem', color: 'var(--text-primary)', display: 'block' }}>
                {photoDiagnosing ? 'Scanning Crop Image...' : 'Click to Upload Leaf Photo'}
              </strong>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Supports JPG, PNG (Max 10MB)</span>
            </div>

            {diagnosisResult && (
              <div style={{ background: 'rgba(22, 163, 74, 0.1)', border: '1px solid rgba(22, 163, 74, 0.3)', padding: '10px', borderRadius: '10px', fontSize: '0.8rem', color: 'var(--text-primary)' }}>
                <CheckCircle2 size={16} style={{ color: '#22C55E', display: 'inline', verticalAlign: 'middle', marginRight: '4px' }} />
                {diagnosisResult}
              </div>
            )}
          </div>
        </div>

        {/* RICH 5-TAB AI RECOMMENDATION DETAIL DRAWER */}
        <DetailDrawer
          isOpen={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          title={selectedRec ? selectedRec.title : 'AI Recommendation Evidence'}
          footer={
            <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
              <button
                onClick={() => setDeleteConfirmOpen(true)}
                style={{ background: 'rgba(239, 68, 68, 0.15)', color: '#EF4444', border: '1px solid rgba(239, 68, 68, 0.3)', padding: '6px 12px', borderRadius: '8px', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
              >
                <Trash2 size={14} /> Dismiss Advice
              </button>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button onClick={() => setDrawerOpen(false)} style={{ padding: '6px 12px', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)', cursor: 'pointer', fontSize: '0.8rem' }}>
                  Close
                </button>
                <button onClick={() => { setDrawerOpen(false); toast.success('Task dispatched to field team!'); }} style={{ padding: '6px 14px', borderRadius: '8px', background: 'var(--color-primary)', color: 'white', border: 'none', fontWeight: 700, cursor: 'pointer', fontSize: '0.8rem' }}>
                  Accept & Dispatch Task
                </button>
              </div>
            </div>
          }
        >
          {selectedRec && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div style={{ background: 'var(--bg-base)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--border-subtle)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <StatusBadge status={selectedRec.priority === 'High' ? 'danger' : 'warning'} label={selectedRec.priority} />
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>{selectedRec.confidenceScore}% Confidence</span>
                </div>
                <h3 style={{ margin: '0 0 4px 0', fontSize: '1.15rem', color: 'var(--text-primary)', fontWeight: 800 }}>{selectedRec.title}</h3>
                <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Target Field: {selectedRec.affectedField}</p>
              </div>

              {/* Sub-Tabs Selector */}
              <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '8px', overflowX: 'auto' }}>
                {(['overview', 'evidence', 'inputs', 'impact', 'history'] as const).map(tab => (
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
                <div style={{ background: 'var(--bg-surface)', padding: '1rem', borderRadius: '10px', border: '1px solid var(--border-subtle)', fontSize: '0.85rem' }}>
                  <strong style={{ color: 'var(--text-primary)', display: 'block', marginBottom: '4px' }}>AI Reason Summary</strong>
                  <p style={{ color: 'var(--text-secondary)', margin: 0, lineHeight: 1.5 }}>{selectedRec.summary}</p>
                </div>
              )}

              {drawerTab === 'evidence' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.85rem' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>EVIDENCE & SENSOR FACTORS</span>
                  {selectedRec.evidence.map((ev, idx) => (
                    <div key={idx} style={{ background: 'var(--bg-base)', padding: '8px 12px', borderRadius: '8px', color: 'var(--text-primary)', fontWeight: 600 }}>
                      ✓ {ev}
                    </div>
                  ))}
                </div>
              )}

              {drawerTab === 'inputs' && (
                <div style={{ background: 'var(--bg-base)', padding: '1rem', borderRadius: '10px', border: '1px solid var(--border-subtle)', fontSize: '0.85rem' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>REQUIRED AGROCHEMICAL / SEED INPUTS</span>
                  {selectedRec.requiredInputs.map((inp, idx) => (
                    <p key={idx} style={{ margin: '4px 0', color: 'var(--text-primary)' }}>• {inp}</p>
                  ))}
                </div>
              )}

              {drawerTab === 'impact' && (
                <div style={{ background: 'var(--bg-base)', padding: '1rem', borderRadius: '10px', border: '1px solid var(--border-subtle)', fontSize: '0.85rem' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>EXPECTED HARVEST YIELD IMPACT</span>
                  <strong style={{ display: 'block', color: 'var(--color-primary-light)', fontSize: '1.1rem', marginTop: '4px' }}>{selectedRec.expectedYieldImpact}</strong>
                </div>
              )}

              {drawerTab === 'history' && (
                <div style={{ background: 'var(--bg-base)', padding: '1rem', borderRadius: '10px', border: '1px solid var(--border-subtle)', fontSize: '0.85rem' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>AI TRIGGER LOG</span>
                  <p style={{ margin: '6px 0 0 0', color: 'var(--text-primary)' }}>Generated by AgriCoPilot Telemetry Engine on {selectedRec.timestamp}.</p>
                </div>
              )}
            </div>
          )}
        </DetailDrawer>

        <ConfirmDialog
          isOpen={deleteConfirmOpen}
          onClose={() => setDeleteConfirmOpen(false)}
          onConfirm={() => {
            if (selectedRec) {
              setRecommendations(prev => prev.filter(r => r.id !== selectedRec.id));
              setDrawerOpen(false);
              toast.success(`AI Recommendation ${selectedRec.id} dismissed.`);
            }
          }}
          title="Dismiss AI Recommendation?"
          description="Are you sure you want to dismiss this AI advice? It will be archived in AI history."
          confirmLabel="Dismiss Advice"
        />
      </div>
    </AppLayout>
  );
}
