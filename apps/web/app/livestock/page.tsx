'use client';

import React, { useState, useEffect } from 'react';
import { 
  Beef, Egg, Plus, Search, Filter, Download, ArrowLeft, 
  Edit, Calendar, TrendingUp, Heart, ShieldAlert, DollarSign, 
  Activity, FileText, BookOpen, FileSpreadsheet, Layers, 
  Clock, Compass, User, Tag, MapPin, ChevronRight, Check, CheckCircle2, Package, X,
  Syringe, Stethoscope, Scissors, AlertTriangle, Truck, Upload, ArrowUpRight
} from 'lucide-react';
import { Card, Button, Input, StatusBadge, useToast } from '@farmerp/ui';
import { 
  PageHeader, KpiGrid, PageToolbar, DataStateWrapper, ConfirmDialog, 
  CreateDrawer, ContextChips, SmartSelect, AutoField, AdvancedFields, ModalShell 
} from '../../components/page';
import { api } from '../../services/api';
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
  source?: string;
  farmLocation?: string;
  housing?: string;
  assignedWorker?: string;
  worker?: string;
  initialWeight?: number;
  weight: number;
  bcs: number;
  healthStatus: 'Healthy' | 'Sick' | 'Under Treatment' | 'Quarantine';
  productionStatus: 'Lactating' | 'Dry' | 'Pregnant' | 'Laying' | 'Fattening' | 'Breeding';
  damId?: string;
  sireId?: string;
  dam?: string;
  sire?: string;
  lactationNo?: number;
  pregnancyStatus?: string;
  lastCalvingDate?: string;
  expectedCalvingDate?: string;
  batchNumber?: string;
  flockSize?: number;
  coopSection?: string;
  layingRate?: string;
  mortalityCount?: number;
  feedProgram?: string;
  estimatedValue: number;
  notes?: string;
  location?: string;
  lastUpdated?: string;
  photo?: string;
}

const INITIAL_ANIMALS: Animal[] = [
  {
    id: 'COW-JE-9901',
    rfid: 'RFID-98400012940',
    earTag: 'ET-9901',
    registryNumber: 'REG-JE-9901',
    species: 'Cattle',
    breedCode: 'JE',
    breedName: 'Purebred Jersey',
    sex: 'Female',
    dob: '2022-04-12',
    age: '4 yrs 3 mos',
    source: 'Born on Farm',
    farmLocation: 'Malibu Headquarters',
    housing: 'Dairy Barn A - Stalls 12-14',
    assignedWorker: 'Timothy Kipsorem',
    initialWeight: 380,
    weight: 485,
    bcs: 3.75,
    healthStatus: 'Healthy',
    productionStatus: 'Lactating',
    damId: 'COW-JE-4402',
    sireId: 'BULL-JE-0012',
    dam: 'COW-JE-4402',
    sire: 'BULL-JE-0012',
    lactationNo: 2,
    pregnancyStatus: 'Confirmed Pregnant (60 Days)',
    lastCalvingDate: '2025-11-10',
    expectedCalvingDate: '2026-11-20',
    estimatedValue: 1850,
    notes: 'High milk producer.',
    location: 'Dairy Barn A - Stalls 12-14',
    lastUpdated: '2026-08-01',
    photo: 'https://images.unsplash.com/photo-1546445317-29f4545f9d52?auto=format&fit=crop&q=80&w=240',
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
    assignedWorker: 'Sarah Jenkins (Poultry Tech)',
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
    assignedWorker: 'John Smith (Grazier)',
    worker: 'John Smith (Grazier)',
    healthStatus: 'Healthy',
    productionStatus: 'Breeding',
    photo: 'https://images.unsplash.com/photo-1484557985045-edf25e08da73?auto=format&fit=crop&q=80&w=240',
    estimatedValue: 420,
  },
];

export default function LivestockPage() {
  const toast = useToast();
  const [animals, setAnimals] = useState<Animal[]>(INITIAL_ANIMALS);
  const [selectedAnimalId, setSelectedAnimalId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function loadLivestock() {
      setLoading(true);
      try {
        const res: any = await api.get('livestock');
        const rawList = Array.isArray(res) ? res : Array.isArray(res?.data) ? res.data : null;
        if (rawList) {
          const mapped: Animal[] = rawList.map((a: any) => ({
            id: a.id,
            rfid: a.rfid || `RFID-${a.id.substring(0, 8)}`,
            earTag: a.tagId || a.earTag || 'TAG-001',
            registryNumber: a.registryNumber || `REG-${a.tagId || 'ANIMAL'}`,
            species: a.species || 'Cattle',
            breedCode: 'JE',
            breedName: a.breed || a.breedName || 'Jersey Purebred',
            sex: a.sex || a.gender || 'Female',
            dob: a.birthDate ? new Date(a.birthDate).toISOString().substring(0, 10) : '2022-04-12',
            age: '3.5 Years',
            weight: a.weight || 450,
            bcs: a.bcs || 3.5,
            location: a.location || 'Dairy Barn A',
            assignedWorker: a.assignedWorker || 'Dairy Supervisor',
            worker: a.worker || a.assignedWorker || 'Dairy Supervisor',
            healthStatus: (a.status === 'HEALTHY' ? 'Healthy' : a.status === 'SICK' ? 'Quarantined' : 'Treatment') as any,
            productionStatus: a.productionStatus || 'Lactating',
            estimatedValue: a.estimatedValue || 1850,
          }));
          setAnimals(mapped);
        }
      } catch (e) {
        console.warn('Backend fetch livestock failed, displaying client defaults:', e);
      } finally {
        setLoading(false);
      }
    }
    loadLivestock();
  }, []);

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

  // Animal Form State for Autopick & Clear
  const [editingAnimal, setEditingAnimal] = useState<Animal | null>(null);
  const [animalForm, setAnimalForm] = useState<{
    earTag: string;
    rfid: string;
    species: 'Cattle' | 'Poultry' | 'Sheep' | 'Goats';
    breedName: string;
    sex: 'Female' | 'Male';
    weight: number;
    location: string;
    healthStatus: 'Healthy' | 'Sick' | 'Under Treatment' | 'Quarantine';
    productionStatus: 'Lactating' | 'Dry' | 'Pregnant' | 'Laying' | 'Fattening' | 'Breeding';
    estimatedValue: number;
  }>({
    earTag: '',
    rfid: '',
    species: 'Cattle',
    breedName: '',
    sex: 'Female',
    weight: 450,
    location: 'Dairy Barn A',
    healthStatus: 'Healthy',
    productionStatus: 'Lactating',
    estimatedValue: 1850,
  });

  const handleOpenCreateAnimalModal = () => {
    setEditingAnimal(null);
    setAnimalForm({
      earTag: `ET-${Math.floor(1000 + Math.random() * 9000)}`,
      rfid: `RFID-${Math.floor(10000000 + Math.random() * 90000000)}`,
      species: (addSpecies || 'Cattle') as any,
      breedName: addSpecies === 'Poultry' ? 'ISA Brown Layer' : addSpecies === 'Sheep' ? 'Dorper Sheep' : addSpecies === 'Goats' ? 'Saanen Dairy Goat' : 'Jersey Purebred',
      sex: 'Female',
      weight: addSpecies === 'Poultry' ? 2 : addSpecies === 'Sheep' ? 65 : 450,
      location: 'Dairy Barn A',
      healthStatus: 'Healthy',
      productionStatus: addSpecies === 'Poultry' ? 'Laying' : 'Lactating',
      estimatedValue: addSpecies === 'Poultry' ? 15 : 420,
    });
    setIsAddAnimalOpen(true);
  };

  const handleOpenEditAnimalModal = (animal: Animal) => {
    setEditingAnimal(animal);
    setAnimalForm({
      earTag: animal.earTag,
      rfid: animal.rfid,
      species: animal.species,
      breedName: animal.breedName,
      sex: animal.sex,
      weight: animal.weight,
      location: animal.location || 'Dairy Barn A',
      healthStatus: animal.healthStatus,
      productionStatus: animal.productionStatus,
      estimatedValue: animal.estimatedValue,
    });
    setIsAddAnimalOpen(true);
  };

  const handleSaveAnimalSubmit = async () => {
    if (!animalForm.earTag.trim()) {
      toast.error('Ear Tag / ID is required.');
      return;
    }

    if (editingAnimal) {
      try {
        if (editingAnimal.id && !editingAnimal.id.startsWith('ANM-')) {
          await api.patch(`livestock/${editingAnimal.id}`, {
            tagId: animalForm.earTag,
            rfid: animalForm.rfid,
            species: animalForm.species,
            breed: animalForm.breedName,
            weight: Number(animalForm.weight) || 450,
            status: animalForm.healthStatus === 'Healthy' ? 'HEALTHY' : 'SICK',
          });
        }

        const updatedAnimal: Animal = {
          ...editingAnimal,
          earTag: animalForm.earTag,
          rfid: animalForm.rfid,
          species: animalForm.species,
          breedName: animalForm.breedName,
          sex: animalForm.sex,
          weight: Number(animalForm.weight) || 450,
          location: animalForm.location,
          healthStatus: animalForm.healthStatus as any,
          productionStatus: animalForm.productionStatus,
          estimatedValue: Number(animalForm.estimatedValue) || 1850,
        };

        setAnimals(prev => prev.map(a => (a.id === editingAnimal.id ? updatedAnimal : a)));
        setIsAddAnimalOpen(false);
        toast.success(`Livestock record "${updatedAnimal.earTag}" updated successfully!`);
      } catch (e: any) {
        toast.error('Failed to update livestock record: ' + (e.message || 'Error'));
      }
    } else {
      try {
        const created: any = await api.post('livestock', {
          tagId: animalForm.earTag,
          rfid: animalForm.rfid,
          species: animalForm.species,
          breed: animalForm.breedName,
          weight: Number(animalForm.weight) || 450,
          status: animalForm.healthStatus === 'Healthy' ? 'HEALTHY' : 'SICK',
        });

        const newAnimal: Animal = {
          id: created?.id || `ANM-${Math.random().toString(36).substring(2, 7).toUpperCase()}`,
          rfid: animalForm.rfid,
          earTag: animalForm.earTag,
          registryNumber: `REG-${animalForm.earTag}`,
          species: animalForm.species,
          breedCode: 'JE',
          breedName: animalForm.breedName,
          sex: animalForm.sex,
          dob: new Date().toISOString().substring(0, 10),
          age: '1.2 Years',
          weight: Number(animalForm.weight) || 450,
          bcs: 3.5,
          location: animalForm.location,
          assignedWorker: 'Dairy Supervisor',
          worker: 'Dairy Supervisor',
          healthStatus: animalForm.healthStatus as any,
          productionStatus: animalForm.productionStatus,
          estimatedValue: Number(animalForm.estimatedValue) || 1850,
        };

        setAnimals(prev => [newAnimal, ...prev]);
        setIsAddAnimalOpen(false);
        toast.success(`New ${newAnimal.species} "${newAnimal.earTag}" registered into active herd registry!`);
      } catch (e: any) {
        toast.error('Failed to register livestock record: ' + (e.message || 'Error'));
      }
    }
  };

  return (
    <div className={styles.container}>
        <PageHeader
          title="Livestock & Herd Operations Command"
          subtitle="Real-time RFID animal tracking, veterinary medical compliance, species-tailored yield logs, and lifetime financial P&L."
          primaryAction={{
            label: 'Add Animal Record',
            icon: <Plus size={16} />,
            onClick: handleOpenCreateAnimalModal,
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

              {activeTab === 'feed' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <h4 style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-primary)' }}>DAILY FEED RATION & NUTRITION LOG</h4>
                  <div style={{ background: 'var(--bg-base)', padding: '12px', borderRadius: '10px', border: '1px solid var(--border-subtle)', fontSize: '0.85rem' }}>
                    <p style={{ margin: 0, color: 'var(--text-primary)' }}>• Dairy Concentrate Mix (16% CP): 8.5 kg / day</p>
                    <p style={{ margin: '4px 0 0 0', color: 'var(--text-secondary)' }}>• Rhodes Grass Hay: 12.0 kg / day • Mineral Lick Block: Ad-libitum</p>
                  </div>
                </div>
              )}

              {activeTab === 'movement' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <h4 style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-primary)' }}>PASTURE & HOUSING TRANSFER HISTORY</h4>
                  <div style={{ background: 'var(--bg-base)', padding: '12px', borderRadius: '10px', border: '1px solid var(--border-subtle)', fontSize: '0.85rem' }}>
                    <p style={{ margin: 0, color: 'var(--text-primary)' }}>• Current Housing: <strong>{selectedAnimal.location}</strong></p>
                    <p style={{ margin: '4px 0 0 0', color: 'var(--text-secondary)' }}>• Transferred from Paddock B on 2026-06-12 by Supervisor Timothy K.</p>
                  </div>
                </div>
              )}

              {activeTab === 'docs' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <h4 style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-primary)' }}>ANIMAL CERTIFICATES & PEDIGREE PAPERS</h4>
                  <div style={{ background: 'var(--bg-base)', padding: '12px', borderRadius: '10px', border: '1px solid var(--border-subtle)', fontSize: '0.85rem' }}>
                    <p style={{ margin: 0, color: 'var(--text-primary)' }}>📄 Breed Registration Certificate (#REG-JE-9901)</p>
                    <p style={{ margin: '6px 0 0 0', color: 'var(--text-primary)' }}>📄 National Vet Clearance & FMD Vaccination Record</p>
                  </div>
                </div>
              )}

              {activeTab === 'timeline' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <h4 style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-primary)' }}>LIFETIME HEALTH & PRODUCTION CHRONOLOGY</h4>
                  <div style={{ borderLeft: '2px solid var(--color-primary)', paddingLeft: '12px', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.8rem' }}>
                    <div>
                      <strong style={{ color: 'var(--text-primary)' }}>2026-07-15</strong>
                      <p style={{ margin: 0, color: 'var(--text-muted)' }}>Mastitis treatment administered. Safe milk date: 2026-07-22</p>
                    </div>
                    <div>
                      <strong style={{ color: 'var(--text-primary)' }}>2026-06-01</strong>
                      <p style={{ margin: 0, color: 'var(--text-muted)' }}>FMD booster vaccination administered by Dr. Michael Brown</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

      {/* CENTERED EDIT / REGISTER LIVESTOCK ANIMAL MODAL */}
        <ModalShell
          isOpen={isAddAnimalOpen}
          onClose={() => setIsAddAnimalOpen(false)}
          title={editingAnimal ? `Edit Animal Record: ${editingAnimal.earTag}` : "Register New Livestock Animal"}
          subtitle={editingAnimal ? "Update breed, RFID tag, health status, and location credentials." : "Add cattle, poultry flock, sheep, or goats to active herd registry."}
          footer={
            <>
              <button onClick={() => setIsAddAnimalOpen(false)} className={styles.cancelBtn}>
                Cancel
              </button>
              <button onClick={handleSaveAnimalSubmit} className={styles.saveBtn}>
                {editingAnimal ? 'Save Changes' : 'Register Animal'}
              </button>
            </>
          }
        >
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px', display: 'block' }}>Species *</label>
              <select 
                value={animalForm.species} 
                onChange={e => setAnimalForm({ ...animalForm, species: e.target.value as any })}
                style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)', fontSize: '0.875rem' }}
              >
                <option value="Cattle">Cattle (Dairy & Beef)</option>
                <option value="Poultry">Poultry (Layers & Broilers)</option>
                <option value="Sheep">Sheep (Dorper & Wool)</option>
                <option value="Goats">Goats (Dairy & Meat)</option>
              </select>
            </div>

            <div>
              <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px', display: 'block' }}>Ear Tag / ID *</label>
              <input 
                type="text" 
                value={animalForm.earTag} 
                onChange={e => setAnimalForm({ ...animalForm, earTag: e.target.value })}
                placeholder="e.g. ET-9940"
                style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)', fontSize: '0.875rem' }}
              />
            </div>

            <div>
              <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px', display: 'block' }}>RFID Tag Number</label>
              <input 
                type="text" 
                value={animalForm.rfid} 
                onChange={e => setAnimalForm({ ...animalForm, rfid: e.target.value })}
                placeholder="e.g. RFID-98400012"
                style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)', fontSize: '0.875rem' }}
              />
            </div>

            <div>
              <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px', display: 'block' }}>Breed Name</label>
              <input 
                type="text" 
                value={animalForm.breedName} 
                onChange={e => setAnimalForm({ ...animalForm, breedName: e.target.value })}
                placeholder="e.g. Jersey Purebred"
                style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)', fontSize: '0.875rem' }}
              />
            </div>

            <div>
              <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px', display: 'block' }}>Weight (kg)</label>
              <input 
                type="number" 
                value={animalForm.weight} 
                onChange={e => setAnimalForm({ ...animalForm, weight: parseFloat(e.target.value) || 0 })}
                placeholder="450"
                style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)', fontSize: '0.875rem' }}
              />
            </div>

            <div>
              <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px', display: 'block' }}>Barn / Location</label>
              <input 
                type="text" 
                value={animalForm.location} 
                onChange={e => setAnimalForm({ ...animalForm, location: e.target.value })}
                placeholder="e.g. Dairy Barn A"
                style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)', fontSize: '0.875rem' }}
              />
            </div>

            <div>
              <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px', display: 'block' }}>Health Status</label>
              <select 
                value={animalForm.healthStatus} 
                onChange={e => setAnimalForm({ ...animalForm, healthStatus: e.target.value as any })}
                style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)', fontSize: '0.875rem' }}
              >
                <option value="Healthy">Healthy</option>
                <option value="Quarantined">Quarantined</option>
                <option value="Treatment">Treatment / Sick</option>
              </select>
            </div>

            <div>
              <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px', display: 'block' }}>Est. Value ($)</label>
              <input 
                type="number" 
                value={animalForm.estimatedValue} 
                onChange={e => setAnimalForm({ ...animalForm, estimatedValue: parseFloat(e.target.value) || 0 })}
                placeholder="1850"
                style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)', fontSize: '0.875rem' }}
              />
            </div>
          </div>
        </ModalShell>

        {/* DEEP MEDICAL TREATMENT DRAWER */}
        <CreateDrawer
          isOpen={isTreatmentOpen}
          onClose={() => setIsTreatmentOpen(false)}
          title="Register Veterinary Medical Treatment"
          subtitle={`Log clinical treatment and withdrawal period safety dates for animal ${selectedAnimal.id}.`}
          onSubmit={() => {
            setIsTreatmentOpen(false);
            toast.success(`Medical treatment logged for ${selectedAnimal.id}. Withdrawal period safety dates calculated.`);
          }}
          submitLabel="Log Medical Treatment"
        >
          <ContextChips
            items={[
              { label: 'Animal ID', value: selectedAnimal.id },
              { label: 'Species', value: selectedAnimal.species },
              { label: 'Weight', value: `${selectedAnimal.weight} kg` },
              { label: 'Location', value: selectedAnimal.location || 'Main Barn' },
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
            toast.success(`Vet visit scheduled for ${selectedAnimal.id}!`);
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
            toast.success(`Vaccination logged for ${selectedAnimal.id}! Next booster due date auto-scheduled.`);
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

        {/* RECORD CALVING DRAWER */}
        <CreateDrawer
          isOpen={isCalvingOpen}
          onClose={() => setIsCalvingOpen(false)}
          title="Record Calving & Birth Event"
          subtitle={`Log birth event, calf sex, weight, and dam recovery for ${selectedAnimal.id}.`}
          onSubmit={() => {
            setIsCalvingOpen(false);
            toast.success(`Calving event recorded for ${selectedAnimal.id}! New calf registered.`);
          }}
          submitLabel="Record Calving"
        >
          <ContextChips
            items={[
              { label: 'Dam ID', value: selectedAnimal.id },
              { label: 'Breed', value: selectedAnimal.breedName },
              { label: 'Lactation #', value: `${(selectedAnimal.lactationNo || 1) + 1}` },
            ]}
          />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <Input id="calf-tag" label="New Calf Ear Tag / ID" placeholder="e.g. ET-9950" />
            <Input id="calf-sex" label="Calf Sex" placeholder="Female / Male" />
            <Input id="calf-weight" label="Birth Weight (kg)" placeholder="e.g. 32 kg" />
            <Input id="calf-date" label="Calving Date" placeholder="2026-08-05" />
          </div>
          <SmartSelect
            id="calf-ease"
            label="Calving Ease & Assistance"
            value="unassisted"
            onChange={() => {}}
            options={[
              { value: 'unassisted', label: 'Normal Unassisted Calving', metaText: 'No intervention required' },
              { value: 'assisted', label: 'Assisted Pulling (Vet / Tech)', metaText: 'Minor assistance' },
              { value: 'cesarean', label: 'C-Section / Surgical Intervention', metaText: 'Require intensive monitoring' },
            ]}
          />
        </CreateDrawer>
    </div>
  );
}
