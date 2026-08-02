'use client';

import React, { useState } from 'react';
import { 
  Beef, Egg, Plus, Search, Filter, Download, ArrowLeft, 
  Edit, Calendar, TrendingUp, Heart, ShieldAlert, DollarSign, 
  Activity, FileText, BookOpen, FileSpreadsheet, Layers, 
  Clock, Compass, User, Tag, MapPin, ChevronRight, Check, CheckCircle2, Package, X,
  Syringe, Stethoscope, Scissors, AlertTriangle, Truck, Upload, ArrowUpRight
} from 'lucide-react';
import { Card, Button, Input, StatusBadge } from '@farmerp/ui';
import { 
  PageHeader, KpiGrid, PageToolbar, DataStateWrapper, ConfirmDialog, 
  CreateDrawer, ContextChips, SmartSelect, AutoField, AdvancedFields 
} from '../../components/page';
import styles from './livestock.module.css';

interface Animal {
  id: string;
  rfid: string;
  earTag: string;
  registryNumber: string;
  species: 'Cattle' | 'Poultry' | 'Sheep' | 'Goats';
  breedCode: string;
  breedName: string;
  sex: 'Female' | 'Male';
  dob: string;
  age: string;
  weight: number;
  bcs: number;
  location: string;
  worker: string;
  healthStatus: 'Healthy' | 'Sick' | 'Quarantined';
  productionStatus: 'Active' | 'Dry' | 'Breeding' | 'Laying' | 'Gestation';
  photo: string;
  estimatedValue: number;
  // Cattle specific
  dam?: string;
  sire?: string;
  lactationStatus?: string;
  pregnancyStatus?: string;
  lastCalvingDate?: string;
  expectedCalvingDate?: string;
  // Poultry specific
  batchNumber?: string;
  flockSize?: number;
  coopSection?: string;
  layingRate?: string;
  mortalityCount?: number;
  feedProgram?: string;
}

const INITIAL_ANIMALS: Animal[] = [
  {
    id: 'CK-8942',
    rfid: 'RFID-984000129482',
    earTag: 'ET-8942',
    registryNumber: 'REG-US-8942001',
    species: 'Cattle',
    breedCode: 'JE',
    breedName: 'Jersey Dairy Cow',
    sex: 'Female',
    dob: '2022-03-15',
    age: '4 Years 4 Mos',
    weight: 480,
    bcs: 3.5,
    location: 'Main Dairy Barn - Pen 4',
    worker: 'Timothy Kiprop (Senior Herder)',
    healthStatus: 'Healthy',
    productionStatus: 'Active',
    photo: 'https://images.unsplash.com/photo-1546445317-29f454589d52?auto=format&fit=crop&q=80&w=240',
    estimatedValue: 1850,
    dam: 'CK-5501 (Grand Champion)',
    sire: 'BULL-JE-9901 (Elite Line)',
    lactationStatus: 'Lactation #2 (Month 5)',
    pregnancyStatus: 'Confirmed Pregnant (3 Months)',
    lastCalvingDate: '2026-03-10',
    expectedCalvingDate: '2026-12-14',
  },
  {
    id: 'FLOCK-POUL-902',
    rfid: 'RFID-984000902111',
    earTag: 'FLOCK-902',
    registryNumber: 'REG-POUL-902',
    species: 'Poultry',
    breedCode: 'ISA',
    breedName: 'ISA Brown Layers',
    sex: 'Female',
    dob: '2025-09-01',
    age: '11 Months',
    weight: 1.9,
    bcs: 4.0,
    location: 'Coop Alpha - Layer House 2',
    worker: 'Sarah Jenkins (Poultry Tech)',
    healthStatus: 'Healthy',
    productionStatus: 'Laying',
    photo: 'https://images.unsplash.com/photo-1548550023-2bdb3c5beed7?auto=format&fit=crop&q=80&w=240',
    estimatedValue: 3200,
    batchNumber: 'BATCH-2025-ISA-9',
    flockSize: 450,
    coopSection: 'Section A2 (Tier 3 Cages)',
    layingRate: '94.2% Daily Production',
    mortalityCount: 2,
    feedProgram: 'High Protein Layer Mash 17%',
  },
  {
    id: 'SH-4410',
    rfid: 'RFID-984000441099',
    earTag: 'ET-4410',
    registryNumber: 'REG-SH-4410',
    species: 'Sheep',
    breedCode: 'DOR',
    breedName: 'Dorper Breeding Ewe',
    sex: 'Female',
    dob: '2023-05-20',
    age: '3 Years 2 Mos',
    weight: 72,
    bcs: 4.0,
    location: 'Paddock Sector 3 (Grazing)',
    worker: 'John Smith (Grazier)',
    healthStatus: 'Healthy',
    productionStatus: 'Breeding',
    photo: 'https://images.unsplash.com/photo-1484557985045-edf25e08da73?auto=format&fit=crop&q=80&w=240',
    estimatedValue: 420,
  },
];

export default function LivestockPage() {
  const [animals, setAnimals] = useState<Animal[]>(INITIAL_ANIMALS);
  const [selectedAnimalId, setSelectedAnimalId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<
    'overview' | 'health' | 'treatment' | 'vaccination' | 'breeding' | 'production' | 'feed' | 'movement' | 'finance' | 'docs' | 'timeline'
  >('overview');

  // Drawers & Modals
  const [isAddAnimalOpen, setIsAddAnimalOpen] = useState(false);
  const [addSpecies, setAddSpecies] = useState<'Cattle' | 'Poultry' | 'Sheep' | 'Goats'>('Cattle');
  const [isTreatmentOpen, setIsTreatmentOpen] = useState(false);
  const [isVetVisitOpen, setIsVetVisitOpen] = useState(false);
  const [isVaccinationOpen, setIsVaccinationOpen] = useState(false);
  const [isCalvingOpen, setIsCalvingOpen] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [speciesFilter, setSpeciesFilter] = useState('All');

  const selectedAnimal = animals.find(a => a.id === selectedAnimalId) || animals[0];

  const filteredAnimals = animals.filter(a => {
    const matchesSearch = a.id.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          a.earTag.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          a.breedName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesSpecies = speciesFilter === 'All' || a.species === speciesFilter;
    return matchesSearch && matchesSpecies;
  });

  const handleAddAnimalSubmit = () => {
    setIsAddAnimalOpen(false);
    alert(`New ${addSpecies} registered into active herd registry with context auto-fill!`);
  };

  return (
    <div className={styles.container}>
        <PageHeader
          title="Livestock & Herd Operations Command"
          subtitle="Real-time RFID animal tracking, veterinary medical compliance, species-tailored yield logs, and lifetime financial P&L."
          primaryAction={{
            label: 'Add Animal Record',
            icon: <Plus size={16} />,
            onClick: () => setIsAddAnimalOpen(true),
          }}
        />

        {/* TOP SUMMARY KPIS */}
        <KpiGrid columns={5}>
          <Card className={styles.kpiCard}>
            <span className={styles.statLabel}>Active Herd Size</span>
            <h3 className={styles.statVal}>{animals.length} Head</h3>
            <span className={styles.statSub}>100% RFID Tagged</span>
          </Card>
          <Card className={styles.kpiCard}>
            <span className={styles.statLabel}>Daily Milk Yield</span>
            <h3 className={styles.statVal}>1,240 L</h3>
            <span className={styles.statSub}>Avg 28.5 L/cow/day</span>
          </Card>
          <Card className={styles.kpiCard}>
            <span className={styles.statLabel}>Poultry Laying Rate</span>
            <h3 className={styles.statVal}>94.2%</h3>
            <span className={styles.statSub}>424 Eggs / 450 Hens</span>
          </Card>
          <Card className={styles.kpiCard}>
            <span className={styles.statLabel}>Health Compliance</span>
            <h3 className={styles.statVal} style={{ color: '#22C55E' }}>100% Healthy</h3>
            <span className={styles.statSub}>0 Quarantine Cases</span>
          </Card>
          <Card className={styles.kpiCard}>
            <span className={styles.statLabel}>Total Herd Asset Value</span>
            <h3 className={styles.statVal}>${animals.reduce((acc, a) => acc + a.estimatedValue, 0).toLocaleString()}</h3>
            <span className={styles.statSub}>Valuation audited</span>
          </Card>
        </KpiGrid>

        <PageToolbar
          searchValue={searchQuery}
          onSearchChange={setSearchQuery}
          searchPlaceholder="Search by ID, Ear Tag, RFID or Breed..."
          filters={[
            {
              id: 'species',
              label: 'Species Filter',
              value: speciesFilter,
              onChange: setSpeciesFilter,
              options: [
                { value: 'All', label: 'All Species' },
                { value: 'Cattle', label: 'Cattle (Dairy/Beef)' },
                { value: 'Poultry', label: 'Poultry (Layers/Broilers)' },
                { value: 'Sheep', label: 'Sheep (Dorper/Merino)' },
                { value: 'Goats', label: 'Goats (Dairy/Meat)' },
              ],
            },
          ]}
        />

        {/* MAIN HERD REGISTRY TABLE OR SELECTED ANIMAL WORKSPACE */}
        {!selectedAnimalId ? (
          <div className={styles.tableCard}>
            <DataStateWrapper isEmpty={filteredAnimals.length === 0} emptyTitle="No livestock records found">
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Photo</th>
                    <th>Animal ID</th>
                    <th>RFID Tag</th>
                    <th>Ear Tag</th>
                    <th>Species</th>
                    <th>Breed Name</th>
                    <th>Age</th>
                    <th>Weight</th>
                    <th>Health</th>
                    <th>Location</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredAnimals.map(animal => (
                    <tr 
                      key={animal.id}
                      className={styles.tableRow}
                      onClick={() => { setSelectedAnimalId(animal.id); setActiveTab('overview'); }}
                    >
                      <td><img src={animal.photo} alt={animal.id} className={styles.tableAvatar} /></td>
                      <td className={styles.boldCol}>{animal.id}</td>
                      <td className={styles.rfidText}>{animal.rfid}</td>
                      <td>{animal.earTag}</td>
                      <td>{animal.species}</td>
                      <td>{animal.breedName}</td>
                      <td>{animal.age}</td>
                      <td>{animal.weight} kg</td>
                      <td><StatusBadge status={animal.healthStatus === 'Healthy' ? 'success' : 'danger'} label={animal.healthStatus} /></td>
                      <td>{animal.location}</td>
                      <td>
                        <button className={styles.rowActionBtn}>Inspect Record →</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </DataStateWrapper>
          </div>
        ) : (
          /* DEEP 11-TAB ANIMAL RECORD WORKSPACE */
          <div className={styles.workspace}>
            <div className={styles.workspaceHeaderNav}>
              <button className={styles.backBtn} onClick={() => setSelectedAnimalId(null)}>
                <ArrowLeft size={16} /> Back to Full Herd Registry
              </button>
              <div className={styles.workspaceHeaderMeta}>
                <span>Inspecting Animal:</span>
                <strong>{selectedAnimal.breedName} ({selectedAnimal.id})</strong>
              </div>
            </div>

            {/* JUMBOTRON HEADER CARD */}
            <div className={styles.jumbotronCard}>
              <img src={selectedAnimal.photo} alt={selectedAnimal.id} className={styles.jumboPhoto} />
              
              <div className={styles.jumboDetails}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
                  <div>
                    <h2 style={{ margin: 0, fontSize: '1.4rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                      {selectedAnimal.breedName} — {selectedAnimal.id}
                    </h2>
                    <div style={{ display: 'flex', gap: '8px', marginTop: '6px', alignItems: 'center' }}>
                      <StatusBadge status={selectedAnimal.healthStatus === 'Healthy' ? 'success' : 'danger'} label={selectedAnimal.healthStatus} />
                      <StatusBadge status="info" label={selectedAnimal.productionStatus} />
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>Location: {selectedAnimal.location}</span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    <button className={styles.secondaryBtn} onClick={() => setIsTreatmentOpen(true)}>
                      <Syringe size={14} /> Record Treatment
                    </button>
                    <button className={styles.secondaryBtn} onClick={() => setIsVetVisitOpen(true)}>
                      <Stethoscope size={14} /> Schedule Vet Visit
                    </button>
                    <button className={styles.secondaryBtn} onClick={() => setIsVaccinationOpen(true)}>
                      <CheckCircle2 size={14} /> Vaccination
                    </button>
                    {selectedAnimal.species === 'Cattle' && (
                      <button className={styles.actionBtn} onClick={() => setIsCalvingOpen(true)}>
                        <Beef size={14} /> Record Calving
                      </button>
                    )}
                  </div>
                </div>

                {/* 8-CARD METRIC SUMMARY GRID */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(8, 1fr)', gap: '8px', marginTop: '1rem' }}>
                  <div className={styles.metricMini}>
                    <span>Age</span>
                    <strong>{selectedAnimal.age}</strong>
                  </div>
                  <div className={styles.metricMini}>
                    <span>Weight</span>
                    <strong>{selectedAnimal.weight} kg</strong>
                  </div>
                  <div className={styles.metricMini}>
                    <span>BCS</span>
                    <strong>{selectedAnimal.bcs} / 5.0</strong>
                  </div>
                  <div className={styles.metricMini}>
                    <span>Health Risk</span>
                    <strong style={{ color: '#22C55E' }}>LOW (2%)</strong>
                  </div>
                  <div className={styles.metricMini}>
                    <span>Production</span>
                    <strong>{selectedAnimal.species === 'Poultry' ? selectedAnimal.layingRate : '28.5 L/day'}</strong>
                  </div>
                  <div className={styles.metricMini}>
                    <span>Pregnancy</span>
                    <strong>{selectedAnimal.pregnancyStatus || 'N/A'}</strong>
                  </div>
                  <div className={styles.metricMini}>
                    <span>Est. Value</span>
                    <strong>${selectedAnimal.estimatedValue}</strong>
                  </div>
                  <div className={styles.metricMini}>
                    <span>Open Alerts</span>
                    <strong style={{ color: '#22C55E' }}>0 Alerts</strong>
                  </div>
                </div>
              </div>
            </div>

            {/* 11 PROFESSIONAL LIVESTOCK TABS */}
            <div className={styles.workspaceTabsContainer}>
              <div className={styles.tabsMenu}>
                {(['overview', 'health', 'treatment', 'vaccination', 'breeding', 'production', 'feed', 'movement', 'finance', 'docs', 'timeline'] as const).map(tab => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`${styles.tabBtn} ${activeTab === tab ? styles.tabBtnActive : ''}`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>

            {/* TAB CONTENTS */}
            <div className={styles.tabContentPanel}>
              {activeTab === 'overview' && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div style={{ background: 'var(--bg-base)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--border-subtle)' }}>
                    <h4 style={{ margin: '0 0 10px 0', fontSize: '0.9rem', color: 'var(--text-primary)' }}>IDENTIFICATION & PEDIGREE</h4>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.85rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Ear Tag:</span><strong>{selectedAnimal.earTag}</strong></div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>RFID Chip:</span><strong>{selectedAnimal.rfid}</strong></div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Registry #:</span><strong>{selectedAnimal.registryNumber}</strong></div>
                      {selectedAnimal.dam && <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Dam (Mother):</span><strong style={{ color: 'var(--color-primary-light)' }}>{selectedAnimal.dam}</strong></div>}
                      {selectedAnimal.sire && <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Sire (Father):</span><strong style={{ color: 'var(--color-primary-light)' }}>{selectedAnimal.sire}</strong></div>}
                    </div>
                  </div>

                  <div style={{ background: 'var(--bg-base)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--border-subtle)' }}>
                    <h4 style={{ margin: '0 0 10px 0', fontSize: '0.9rem', color: 'var(--text-primary)' }}>ASSIGNMENT & HOUSING</h4>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.85rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Housing Unit:</span><strong>{selectedAnimal.location}</strong></div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Assigned Worker:</span><strong>{selectedAnimal.worker}</strong></div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Date of Birth:</span><strong>{selectedAnimal.dob}</strong></div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'treatment' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h4 style={{ margin: 0, fontSize: '0.95rem', color: 'var(--text-primary)' }}>VETERINARY TREATMENT COMPLIANCE LOG</h4>
                    <button className={styles.actionBtn} onClick={() => setIsTreatmentOpen(true)}>+ Add Medical Treatment</button>
                  </div>

                  <div style={{ background: 'var(--bg-base)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--border-subtle)', fontSize: '0.85rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '8px' }}>
                      <div>
                        <strong style={{ color: 'var(--text-primary)', fontSize: '0.95rem' }}>Prophylactic Mastitis Intramammary Infusion</strong>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Administered on 2026-06-12 by Dr. Michael Brown (Senior Vet)</div>
                      </div>
                      <StatusBadge status="success" label="Withdrawal Period Passed" />
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px', marginTop: '10px' }}>
                      <div><span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>MEDICINE</span><br /><strong>Cefquinome 75mg</strong></div>
                      <div><span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>ROUTE</span><br /><strong>Intramammary Injection</strong></div>
                      <div><span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>SAFE MILK DATE</span><br /><strong style={{ color: '#22C55E' }}>2026-06-17 (Cleared)</strong></div>
                      <div><span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>TREATMENT COST</span><br /><strong>$48.50 USD</strong></div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'vaccination' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h4 style={{ margin: 0, fontSize: '0.95rem', color: 'var(--text-primary)' }}>IMMUNIZATION & VACCINE SCHEDULE</h4>
                    <button className={styles.actionBtn} onClick={() => setIsVaccinationOpen(true)}>+ Record Vaccination</button>
                  </div>

                  <table className={styles.table}>
                    <thead>
                      <tr>
                        <th>Vaccine Name</th>
                        <th>Disease Covered</th>
                        <th>Dose Administered</th>
                        <th>Date Administered</th>
                        <th>Next Due Date</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td>Foot & Mouth Disease (FMD) Quadrivalent</td>
                        <td>Aphthovirus (Types O, A, C, SAT1)</td>
                        <td>2.0 mL Subcutaneous</td>
                        <td>2026-01-15</td>
                        <td>2027-01-15</td>
                        <td><StatusBadge status="success" label="Complete" /></td>
                      </tr>
                      <tr>
                        <td>Anthrax & Blackquarter Dual Vaccine</td>
                        <td>Bacillus anthracis & Clostridium chauvoei</td>
                        <td>1.0 mL Intramuscular</td>
                        <td>2025-11-10</td>
                        <td>2026-11-10</td>
                        <td><StatusBadge status="warning" label="Due in 3 Months" /></td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              )}

              {activeTab === 'breeding' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <h4 style={{ margin: 0, fontSize: '0.95rem', color: 'var(--text-primary)' }}>BREEDING & PREGNANCY LOGS</h4>
                  <div style={{ background: 'var(--bg-base)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--border-subtle)', fontSize: '0.85rem' }}>
                    <strong style={{ color: 'var(--text-primary)' }}>Artificial Insemination (AI) Service — Sire: BULL-JE-9901</strong>
                    <p style={{ margin: '4px 0', color: 'var(--text-muted)' }}>Service Date: 2026-03-10 • AI Technician: Dr. Michael Brown</p>
                    <p style={{ margin: '4px 0', color: '#22C55E', fontWeight: 700 }}>Pregnancy Diagnosis: Confirmed Positive (Ultrasonic Scan 2026-05-15)</p>
                    <strong style={{ color: 'var(--color-primary-light)', display: 'block', marginTop: '6px' }}>Expected Calving Date: 2026-12-14</strong>
                  </div>
                </div>
              )}

              {activeTab === 'production' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <h4 style={{ margin: 0, fontSize: '0.95rem', color: 'var(--text-primary)' }}>PRODUCTION YIELD & LACTATION RECORDS</h4>
                  <div style={{ background: 'var(--bg-base)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--border-subtle)', fontSize: '0.85rem' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px' }}>
                      <div><span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>DAILY YIELD</span><br /><strong>28.5 Liters / day</strong></div>
                      <div><span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>LACTATION NUMBER</span><br /><strong>Lactation #2</strong></div>
                      <div><span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>MILK FAT CONTENT</span><br /><strong>4.8% Premium Grade</strong></div>
                      <div><span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>PEAK LACTATION YIELD</span><br /><strong>34.0 Liters (Day 45)</strong></div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'finance' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <h4 style={{ margin: 0, fontSize: '0.95rem', color: 'var(--text-primary)' }}>LIFETIME FINANCIAL P&L LEDGER</h4>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem' }}>
                    <div style={{ background: 'var(--bg-base)', padding: '12px', borderRadius: '10px', border: '1px solid var(--border-subtle)' }}>
                      <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>PURCHASE / BIRTH COST</span>
                      <strong style={{ display: 'block', fontSize: '1.1rem', color: 'var(--text-primary)' }}>$600.00</strong>
                    </div>
                    <div style={{ background: 'var(--bg-base)', padding: '12px', borderRadius: '10px', border: '1px solid var(--border-subtle)' }}>
                      <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>CUMULATIVE VET & FEED</span>
                      <strong style={{ display: 'block', fontSize: '1.1rem', color: '#EF4444' }}>$420.00</strong>
                    </div>
                    <div style={{ background: 'var(--bg-base)', padding: '12px', borderRadius: '10px', border: '1px solid var(--border-subtle)' }}>
                      <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>CUMULATIVE MILK REVENUE</span>
                      <strong style={{ display: 'block', fontSize: '1.1rem', color: '#22C55E' }}>$3,840.00</strong>
                    </div>
                    <div style={{ background: 'var(--bg-base)', padding: '12px', borderRadius: '10px', border: '1px solid var(--border-subtle)' }}>
                      <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>NET ANIMAL MARGIN</span>
                      <strong style={{ display: 'block', fontSize: '1.1rem', color: '#22C55E' }}>+$2,820.00</strong>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* SPECIES-DEPENDENT ADD ANIMAL SMART DRAWER */}
        <CreateDrawer
          isOpen={isAddAnimalOpen}
          onClose={() => setIsAddAnimalOpen(false)}
          title="Register New Livestock Animal"
          subtitle="Add cattle, poultry flock, sheep, or goats to active herd registry with context auto-fill."
          onSubmit={handleAddAnimalSubmit}
          submitLabel="Register Animal"
        >
          <ContextChips
            items={[
              { label: 'Farm Estate', value: 'Malibu HQ Estate' },
              { label: 'Registered By', value: 'Timothy K. (Owner)' },
            ]}
          />

          <SmartSelect
            id="add-species-select"
            label="Livestock Species"
            value={addSpecies}
            onChange={(val) => setAddSpecies(val as any)}
            options={[
              { value: 'Cattle', label: 'Cattle (Dairy & Beef)', metaText: 'Pedigree & milk tracking' },
              { value: 'Poultry', label: 'Poultry (Layers & Broilers)', metaText: 'Flock batch tracking' },
              { value: 'Sheep', label: 'Sheep (Dorper & Wool)', metaText: 'Flock weight gain' },
              { value: 'Goats', label: 'Goats (Dairy & Meat)', metaText: 'Milk & meat yield' },
            ]}
          />

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <Input id="add-tag" label="Ear Tag / ID" placeholder="e.g. ET-9940" />
            <Input id="add-rfid" label="RFID Tag Number" placeholder="e.g. RFID-98400012" />
            <Input id="add-breed" label="Breed Name" placeholder="e.g. Jersey / ISA Brown" />
            <Input id="add-weight" label="Initial Weight (kg)" placeholder="e.g. 480" />
          </div>

          {/* SPECIES DEPENDENT FIELDS */}
          {addSpecies === 'Cattle' && (
            <div style={{ background: 'var(--bg-base)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--border-subtle)', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--color-primary-light)' }}>CATTLE SPECIES DEPENDENT FIELDS</span>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <Input id="add-dam" label="Dam (Mother Tag)" placeholder="e.g. CK-5501" />
                <Input id="add-sire" label="Sire (Father Tag/Bull)" placeholder="e.g. BULL-JE-9901" />
                <Input id="add-lact" label="Lactation Status" placeholder="e.g. Lactation #2" />
                <Input id="add-calving" label="Expected Calving Date" placeholder="2026-12-14" />
              </div>
            </div>
          )}

          {addSpecies === 'Poultry' && (
            <div style={{ background: 'var(--bg-base)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--border-subtle)', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--color-primary-light)' }}>POULTRY FLOCK DEPENDENT FIELDS</span>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <Input id="add-flock-size" label="Flock Size (Count)" placeholder="e.g. 450 Hens" />
                <Input id="add-coop" label="Coop Section" placeholder="e.g. Layer House 2" />
                <Input id="add-laying" label="Laying Rate Target %" placeholder="e.g. 95%" />
                <Input id="add-feed-prog" label="Feed Program" placeholder="Layer Mash 17%" />
              </div>
            </div>
          )}

          <AdvancedFields title="Estimated Value, Registry # & Overrides">
            <Input id="add-reg" label="Official Registry Number" placeholder="e.g. REG-US-9940" />
            <Input id="add-val" label="Estimated Valuation ($)" placeholder="1850" />
            <Input id="add-photo" label="Photo URL" placeholder="https://..." />
          </AdvancedFields>
        </CreateDrawer>

        {/* DEEP MEDICAL TREATMENT DRAWER */}
        <CreateDrawer
          isOpen={isTreatmentOpen}
          onClose={() => setIsTreatmentOpen(false)}
          title="Register Veterinary Medical Treatment"
          subtitle={`Log clinical treatment and withdrawal period safety dates for animal ${selectedAnimal.id}.`}
          onSubmit={() => {
            setIsTreatmentOpen(false);
            alert(`Medical treatment logged for ${selectedAnimal.id}. Withdrawal period safety dates calculated.`);
          }}
          submitLabel="Log Medical Treatment"
        >
          <ContextChips
            items={[
              { label: 'Animal ID', value: selectedAnimal.id },
              { label: 'Species', value: selectedAnimal.species },
              { label: 'Weight', value: `${selectedAnimal.weight} kg` },
              { label: 'Location', value: selectedAnimal.location },
            ]}
          />

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <Input id="treat-diag" label="Clinical Diagnosis" placeholder="e.g. Mild Mastitis / Foot Rot" />
            <Input id="treat-med" label="Medicine / Product Name" placeholder="e.g. Cefquinome 75mg" />
            <Input id="treat-dose" label="Dosage & Route" placeholder="e.g. 2.0 mL Intramammary" />
            <Input id="treat-vet" label="Attending Vet / Tech" placeholder="e.g. Dr. Michael Brown" />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <AutoField label="Calculated Safe Milk Date" value="2026-06-17 (5-Day Withdrawal)" highlight />
            <AutoField label="Calculated Safe Meat Date" value="2026-06-26 (14-Day Withdrawal)" />
          </div>
        </CreateDrawer>

        {/* VET VISIT DRAWER */}
        <CreateDrawer
          isOpen={isVetVisitOpen}
          onClose={() => setIsVetVisitOpen(false)}
          title="Schedule Veterinary Visit"
          subtitle={`Schedule routine inspection, AI breeding scan, or emergency vet check for ${selectedAnimal.id}.`}
          onSubmit={() => {
            setIsVetVisitOpen(false);
            alert(`Vet visit scheduled for ${selectedAnimal.id}!`);
          }}
          submitLabel="Schedule Visit"
        >
          <SmartSelect
            id="vet-type"
            label="Visit Type"
            value="routine"
            onChange={() => {}}
            options={[
              { value: 'routine', label: 'Routine Clinical Inspection', metaText: 'Herd health check' },
              { value: 'pregnancy', label: 'Pregnancy Diagnosis / Ultrasound Scan', metaText: 'Breeding confirmation' },
              { value: 'emergency', label: 'Emergency Response Visit', metaText: 'High priority' },
            ]}
          />

          <Input id="vet-reason" label="Reason for Visit" placeholder="e.g. Ultrasonic pregnancy check at 60 days" />
          <Input id="vet-clinic" label="Veterinary Clinic / Doctor" placeholder="e.g. Eldoret Livestock Vet Clinic" />
        </CreateDrawer>

        {/* VACCINATION DRAWER */}
        <CreateDrawer
          isOpen={isVaccinationOpen}
          onClose={() => setIsVaccinationOpen(false)}
          title="Record Immunization & Vaccine"
          onSubmit={() => {
            setIsVaccinationOpen(false);
            alert(`Vaccination logged for ${selectedAnimal.id}! Next booster due date auto-scheduled.`);
          }}
          submitLabel="Record Vaccine"
        >
          <SmartSelect
            id="vax-name"
            label="Vaccine Name"
            value="fmd"
            onChange={() => {}}
            options={[
              { value: 'fmd', label: 'FMD Quadrivalent (Foot & Mouth)', metaText: 'Annual booster' },
              { value: 'anthrax', label: 'Anthrax & Blackquarter Dual Vaccine', metaText: 'Bi-annual booster' },
              { value: 'brucellosis', label: 'Brucellosis Strain 19', metaText: 'Heifer immunization' },
            ]}
          />
          <Input id="vax-batch" label="Vaccine Batch / Lot #" placeholder="e.g. BATCH-FMD-2026-09" />
        </CreateDrawer>
    </div>
  );
}
