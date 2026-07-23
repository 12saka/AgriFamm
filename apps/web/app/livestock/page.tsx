'use client';

import React, { useState } from 'react';
import { 
  Beef, Egg, Plus, Search, Filter, Download, ArrowLeft, 
  Edit, Calendar, TrendingUp, Heart, ShieldAlert, DollarSign, 
  Activity, FileText, BookOpen, FileSpreadsheet, Layers, 
  Clock, Compass, User, Tag, MapPin, ChevronRight, Check, CheckCircle2, Package, X 
} from 'lucide-react';
import { Card, Button, Input } from '@farmerp/ui';
import styles from './livestock.module.css';

// Mock Interfaces
interface Animal {
  id: string;
  rfid: string;
  earTag: string;
  registryNumber: string;
  species: 'Cattle' | 'Poultry' | 'Sheep';
  breedCode: string;
  breedName: string;
  sex: 'Female' | 'Male';
  dob: string;
  age: string;
  weight: number; // in kg
  bcs: number; // Body Condition Score 1-5
  location: string;
  worker: string;
  healthStatus: 'Healthy' | 'Sick' | 'Quarantined';
  productionStatus: 'Active' | 'Dry' | 'Breeding' | 'Laying' | 'Gestation';
  photo: string;
  estimatedValue: number;
}

export default function LivestockPage() {
  const [selectedAnimalId, setSelectedAnimalId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'pedigree' | 'health' | 'vet' | 'breeding' | 'production' | 'feed' | 'docs' | 'timeline'>('overview');
  
  // Quick Action Modal states
  const [showActionModal, setShowActionModal] = useState<string | null>(null);
  const [newWeight, setNewWeight] = useState('');
  const [newTemp, setNewTemp] = useState('');
  const [newBCS, setNewBCS] = useState('');
  const [vetReason, setVetReason] = useState('');
  
  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [speciesFilter, setSpeciesFilter] = useState('All');
  const [healthFilter, setHealthFilter] = useState('All');

  // URL Action Check
  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      if (urlParams.get('action') === 'add') {
        setShowActionModal('add');
      }
    }
  }, []);

  // Livestock database
  const [animals, setAnimals] = useState<Animal[]>([
    {
      id: 'CK-8942',
      rfid: 'RFID-984000382210',
      earTag: 'ET-8942',
      registryNumber: 'REG-US-984210',
      species: 'Cattle',
      breedCode: 'JE',
      breedName: 'Jersey Dairy Cow',
      sex: 'Female',
      dob: '2022-04-12',
      age: '4.2 Years',
      weight: 480,
      bcs: 3.8,
      location: 'Barn A - Pen 3',
      worker: 'Timothy Kip',
      healthStatus: 'Healthy',
      productionStatus: 'Active',
      photo: 'https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?auto=format&fit=crop&q=80&w=240',
      estimatedValue: 2400
    },
    {
      id: 'PL-2091',
      rfid: 'RFID-984000382352',
      earTag: 'ET-2091',
      registryNumber: 'REG-US-209120',
      species: 'Poultry',
      breedCode: 'RIR',
      breedName: 'Rhode Island Red',
      sex: 'Female',
      dob: '2024-08-01',
      age: '10 Months',
      weight: 2.2,
      bcs: 4.2,
      location: 'Coop B - Section 2',
      worker: 'Grace Omwamba',
      healthStatus: 'Healthy',
      productionStatus: 'Laying',
      photo: 'https://images.unsplash.com/photo-1548550023-2bdb3c5beed7?auto=format&fit=crop&q=80&w=240',
      estimatedValue: 25
    },
    {
      id: 'SH-0773',
      rfid: 'RFID-984000382500',
      earTag: 'ET-0773',
      registryNumber: 'REG-US-077312',
      species: 'Sheep',
      breedCode: 'ME',
      breedName: 'Merino Sheep',
      sex: 'Male',
      dob: '2023-01-15',
      age: '3.5 Years',
      weight: 78,
      bcs: 3.5,
      location: 'Pasture 4 - East',
      worker: 'Timothy Kip',
      healthStatus: 'Sick',
      productionStatus: 'Dry',
      photo: 'https://images.unsplash.com/photo-1484557052118-f32bd25b45b5?auto=format&fit=crop&q=80&w=240',
      estimatedValue: 350
    },
    {
      id: 'CK-5012',
      rfid: 'RFID-984000382902',
      earTag: 'ET-5012',
      registryNumber: 'REG-US-501240',
      species: 'Cattle',
      breedCode: 'HF',
      breedName: 'Holstein Friesian',
      sex: 'Female',
      dob: '2021-11-20',
      age: '4.6 Years',
      weight: 560,
      bcs: 4.0,
      location: 'Barn A - Pen 1',
      worker: 'Grace Omwamba',
      healthStatus: 'Healthy',
      productionStatus: 'Gestation',
      photo: 'https://images.unsplash.com/photo-1596733430284-f7437764b1a9?auto=format&fit=crop&q=80&w=240',
      estimatedValue: 3100
    }
  ]);

  // Selected animal data
  const selectedAnimal = animals.find(a => a.id === selectedAnimalId);

  // Filtered List
  const filteredAnimals = animals.filter(animal => {
    const matchesSearch = 
      animal.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      animal.earTag.toLowerCase().includes(searchQuery.toLowerCase()) ||
      animal.breedName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      animal.rfid.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesSpecies = speciesFilter === 'All' || animal.species === speciesFilter;
    const matchesHealth = healthFilter === 'All' || animal.healthStatus === healthFilter;

    return matchesSearch && matchesSpecies && matchesHealth;
  });

  // Calculate Overview Stats
  const totalAnimals = animals.length;
  const healthyCount = animals.filter(a => a.healthStatus === 'Healthy').length;
  const sickCount = animals.filter(a => a.healthStatus === 'Sick').length;
  const pregnantCount = animals.filter(a => a.productionStatus === 'Gestation').length;
  const quarantineCount = animals.filter(a => a.healthStatus === 'Quarantined').length;
  const estimatedValue = animals.reduce((sum, a) => sum + a.estimatedValue, 0);

  // Quick Action execution mocks
  const handleRecordWeight = () => {
    if (!selectedAnimalId || !newWeight) return;
    setAnimals(prev => prev.map(a => {
      if (a.id === selectedAnimalId) {
        return { ...a, weight: parseFloat(newWeight) };
      }
      return a;
    }));
    setNewWeight('');
    setShowActionModal(null);
    alert(`Successfully recorded weight for animal ${selectedAnimalId}`);
  };

  const handleRegisterTreatment = () => {
    if (!selectedAnimalId) return;
    setAnimals(prev => prev.map(a => {
      if (a.id === selectedAnimalId) {
        return { ...a, healthStatus: 'Healthy' };
      }
      return a;
    }));
    setShowActionModal(null);
    alert(`Administered treatment. Animal ${selectedAnimalId} health status updated.`);
  };

  const handleAddVetVisit = () => {
    if (!selectedAnimalId || !vetReason) return;
    setShowActionModal(null);
    setVetReason('');
    alert(`Registered Vet Visit for animal ${selectedAnimalId}. Reason: ${vetReason}`);
  };

  return (
    <div className={styles.container}>
      {/* 1. HEADER SECTION */}
      {!selectedAnimalId ? (
        <>
          <header className={styles.header}>
            <div>
              <h1 className={styles.title}>Livestock & Herd Registry</h1>
              <p className={styles.subtitle}>Track individual tagging metrics, health sheets, production cycles, and visual pedigree trees.</p>
            </div>
            
            <div className={styles.headerActions}>
              <button className={styles.exportBtn}>
                <Download className="w-4 h-4 mr-2" />
                <span>Export CSV</span>
              </button>
              <button className={styles.addBtn} onClick={() => alert('Add Animal workflow would trigger here')}>
                <Plus className="w-4 h-4 mr-2" />
                <span>Add Animal</span>
              </button>
            </div>
          </header>

          {/* 2. OVERVIEW CARDS */}
          <section className={styles.statsGrid}>
            <Card className={styles.statCard}>
              <div className={styles.statIconBox}>
                <Beef className="w-5 h-5 text-emerald-600" />
              </div>
              <div className={styles.statContent}>
                <span className={styles.statLabel}>Total Herd Size</span>
                <h3 className={styles.statVal}>{totalAnimals}</h3>
                <span className={styles.statSub}>4 Active Breeds</span>
              </div>
            </Card>

            <Card className={styles.statCard}>
              <div className={styles.statIconBox} style={{ backgroundColor: '#ecfdf5' }}>
                <Heart className="w-5 h-5 text-emerald-500" />
              </div>
              <div className={styles.statContent}>
                <span className={styles.statLabel}>Healthy Animals</span>
                <h3 className={styles.statVal} style={{ color: 'var(--color-primary-light)' }}>{healthyCount}</h3>
                <span className={styles.statSub}>{((healthyCount/totalAnimals)*100).toFixed(0)}% of herd</span>
              </div>
            </Card>

            <Card className={styles.statCard}>
              <div className={styles.statIconBox} style={{ backgroundColor: '#fffbeb' }}>
                <Calendar className="w-5 h-5 text-amber-500" />
              </div>
              <div className={styles.statContent}>
                <span className={styles.statLabel}>Pregnant Cows</span>
                <h3 className={styles.statVal} style={{ color: '#f59e0b' }}>{pregnantCount}</h3>
                <span className={styles.statSub}>Gestation cycles</span>
              </div>
            </Card>

            <Card className={styles.statCard}>
              <div className={styles.statIconBox} style={{ backgroundColor: '#fef2f2' }}>
                <ShieldAlert className="w-5 h-5 text-rose-500" />
              </div>
              <div className={styles.statContent}>
                <span className={styles.statLabel}>Sick & Quarantined</span>
                <h3 className={styles.statVal} style={{ color: 'var(--color-danger)' }}>{sickCount + quarantineCount}</h3>
                <span className={styles.statSub}>Active treatments</span>
              </div>
            </Card>

            <Card className={styles.statCard}>
              <div className={styles.statIconBox} style={{ backgroundColor: '#f5f3ff' }}>
                <DollarSign className="w-5 h-5 text-purple-500" />
              </div>
              <div className={styles.statContent}>
                <span className={styles.statLabel}>Est. Assets Value</span>
                <h3 className={styles.statVal}>${estimatedValue.toLocaleString()}</h3>
                <span className={styles.statSub}>Average $1.4k per tag</span>
              </div>
            </Card>
          </section>

          {/* 3. FILTERING & SEARCH TOOLBAR */}
          <section className={styles.toolbarCard}>
            <div className={styles.searchBox}>
              <Search className="w-4 h-4 text-emerald-600 mr-2" />
              <input 
                type="text" 
                placeholder="Search by ID, Ear Tag, Breed or RFID..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={styles.searchInput}
              />
            </div>
            
            <div className={styles.filters}>
              <div className={styles.filterItem}>
                <Filter className="w-3.5 h-3.5 mr-1.5 text-emerald-600" />
                <select value={speciesFilter} onChange={(e) => setSpeciesFilter(e.target.value)} className={styles.filterSelect}>
                  <option value="All">All Species</option>
                  <option value="Cattle">Cattle (Beef/Dairy)</option>
                  <option value="Poultry">Poultry</option>
                  <option value="Sheep">Sheep</option>
                </select>
              </div>

              <div className={styles.filterItem}>
                <select value={healthFilter} onChange={(e) => setHealthFilter(e.target.value)} className={styles.filterSelect}>
                  <option value="All">All Health Statuses</option>
                  <option value="Healthy">Healthy</option>
                  <option value="Sick">Sick</option>
                  <option value="Quarantined">Quarantined</option>
                </select>
              </div>
            </div>
          </section>

          {/* 4. HERD LISTING TABLE */}
          <section className={styles.tableCard}>
            <div className={styles.tableResponsive}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Photo</th>
                    <th>Animal ID</th>
                    <th>RFID Tag</th>
                    <th>Ear Tag</th>
                    <th>Species</th>
                    <th>Breed Name</th>
                    <th>Sex</th>
                    <th>Age</th>
                    <th>Weight</th>
                    <th>Health</th>
                    <th>Location</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredAnimals.map((animal) => (
                    <tr 
                      key={animal.id} 
                      className={styles.tableRow}
                      onClick={() => {
                        setSelectedAnimalId(animal.id);
                        setActiveTab('overview');
                      }}
                    >
                      <td>
                        <img src={animal.photo} alt={animal.id} className={styles.tableAvatar} />
                      </td>
                      <td className={styles.boldCol}>{animal.id}</td>
                      <td className={styles.rfidText}>{animal.rfid}</td>
                      <td>{animal.earTag}</td>
                      <td>{animal.species}</td>
                      <td>{animal.breedName}</td>
                      <td>{animal.sex}</td>
                      <td>{animal.age}</td>
                      <td>{animal.weight} kg</td>
                      <td>
                        <span className={`${styles.badge} ${
                          animal.healthStatus === 'Healthy' ? styles.badgeGreen : 
                          animal.healthStatus === 'Sick' ? styles.badgeRed : styles.badgeYellow
                        }`}>
                          {animal.healthStatus}
                        </span>
                      </td>
                      <td>{animal.location}</td>
                      <td onClick={(e) => e.stopPropagation()}>
                        <button 
                          className={styles.rowActionBtn} 
                          onClick={() => {
                            setSelectedAnimalId(animal.id);
                            setActiveTab('overview');
                          }}
                        >
                          View Workspace
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filteredAnimals.length === 0 && (
                    <tr>
                      <td colSpan={12} className={styles.tableEmpty}>No animals found matching filters.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </>
      ) : (
        /* 5. INDIVIDUAL ANIMAL PROFILE WORKSPACE */
        <div className={styles.workspace}>
          {/* Workspace Back Header */}
          <div className={styles.workspaceHeaderNav}>
            <button className={styles.backBtn} onClick={() => setSelectedAnimalId(null)}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              <span>Back to Herd Registry</span>
            </button>
            <div className={styles.workspaceHeaderMeta}>
              <span>Selected Animal:</span>
              <strong>{selectedAnimal?.breedName} ({selectedAnimal?.id})</strong>
            </div>
          </div>

          {/* Profile Jumbotron Card */}
          <div className={styles.jumbotronCard}>
            <img src={selectedAnimal?.photo} alt={selectedAnimal?.id} className={styles.jumboPhoto} />
            
            <div className={styles.jumboDetails}>
              <div className={styles.jumboTitleRow}>
                <h2 className={styles.jumboTitle}>{selectedAnimal?.breedName} - {selectedAnimal?.id}</h2>
                <span className={`${styles.badge} ${
                  selectedAnimal?.healthStatus === 'Healthy' ? styles.badgeGreen : styles.badgeRed
                }`}>
                  {selectedAnimal?.healthStatus}
                </span>
                <span className={`${styles.badge} ${styles.badgeActive}`}>
                  {selectedAnimal?.productionStatus}
                </span>
              </div>
              
              <div className={styles.jumboMetaGrid}>
                <div>
                  <span className={styles.jumboMetaLabel}>RFID E-Tag</span>
                  <span className={styles.jumboMetaVal}>{selectedAnimal?.rfid}</span>
                </div>
                <div>
                  <span className={styles.jumboMetaLabel}>Registry No.</span>
                  <span className={styles.jumboMetaVal}>{selectedAnimal?.registryNumber}</span>
                </div>
                <div>
                  <span className={styles.jumboMetaLabel}>Pen Allocation</span>
                  <span className={styles.jumboMetaVal}>{selectedAnimal?.location}</span>
                </div>
                <div>
                  <span className={styles.jumboMetaLabel}>Assigned Worker</span>
                  <span className={styles.jumboMetaVal}>{selectedAnimal?.worker}</span>
                </div>
              </div>

              {/* Quick Action Dashboard Buttons */}
              <div className={styles.quickActionBox}>
                <button className={styles.actionBtn} onClick={() => setShowActionModal('weight')}>
                  Record Weight
                </button>
                <button className={styles.actionBtn} onClick={() => setShowActionModal('vet')}>
                  Add Vet Visit
                </button>
                <button className={styles.actionBtn} onClick={() => setShowActionModal('treatment')}>
                  Register Treatment
                </button>
                <button className={styles.actionBtn} onClick={() => alert('Animal passport exported to printer queue.')}>
                  Print Passport
                </button>
              </div>
            </div>
          </div>

          {/* WORKSPACE TAB SECTION */}
          <div className={styles.workspaceTabsContainer}>
            <div className={styles.tabsMenu}>
              {[
                { id: 'overview', label: 'Overview', icon: <BookOpen className="w-4 h-4" /> },
                { id: 'pedigree', label: 'Pedigree & Ancestry', icon: <Layers className="w-4 h-4" /> },
                { id: 'health', label: 'Health Indicators', icon: <Heart className="w-4 h-4" /> },
                { id: 'vet', label: 'Veterinary Visits', icon: <Activity className="w-4 h-4" /> },
                { id: 'breeding', label: 'Reproduction Log', icon: <Calendar className="w-4 h-4" /> },
                { id: 'production', label: 'Production Yield', icon: <TrendingUp className="w-4 h-4" /> },
                { id: 'feed', label: 'Feed & Weights', icon: <Package className="w-4 h-4" /> },
                { id: 'docs', label: 'Documents', icon: <FileSpreadsheet className="w-4 h-4" /> },
                { id: 'timeline', label: 'Life Timeline', icon: <Clock className="w-4 h-4" /> }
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
                    <h3 className={styles.cardHeaderTitle}>Official Identification</h3>
                    <div className={styles.detailsGrid}>
                      <div className={styles.detailRow}><span>Animal Tag ID:</span> <strong>{selectedAnimal?.id}</strong></div>
                      <div className={styles.detailRow}><span>RFID Chip Tag:</span> <strong>{selectedAnimal?.rfid}</strong></div>
                      <div className={styles.detailRow}><span>Ear Tag Code:</span> <strong>{selectedAnimal?.earTag}</strong></div>
                      <div className={styles.detailRow}><span>Registry Reference:</span> <strong>{selectedAnimal?.registryNumber}</strong></div>
                      <div className={styles.detailRow}><span>Species Category:</span> <strong>{selectedAnimal?.species}</strong></div>
                      <div className={styles.detailRow}><span>Breed Code & Name:</span> <strong>{selectedAnimal?.breedCode} - {selectedAnimal?.breedName}</strong></div>
                      <div className={styles.detailRow}><span>Birth Gender:</span> <strong>{selectedAnimal?.sex}</strong></div>
                    </div>
                  </Card>

                  <Card className={styles.contentCard}>
                    <h3 className={styles.cardHeaderTitle}>Lifecycle & Insurance</h3>
                    <div className={styles.detailsGrid}>
                      <div className={styles.detailRow}><span>Date of Birth:</span> <strong>{selectedAnimal?.dob}</strong></div>
                      <div className={styles.detailRow}><span>Calculated Age:</span> <strong>{selectedAnimal?.age}</strong></div>
                      <div className={styles.detailRow}><span>Country of Origin:</span> <strong>United States (Imported)</strong></div>
                      <div className={styles.detailRow}><span>Insurance Policy:</span> <strong>#INS-LV-98004</strong></div>
                      <div className={styles.detailRow}><span>Purchase Price:</span> <strong>$1,850.00</strong></div>
                      <div className={styles.detailRow}><span>Estimated Value:</span> <strong>${selectedAnimal?.estimatedValue}</strong></div>
                      <div className={styles.detailRow}><span>Current Lifecycle:</span> <strong>Production Tier A</strong></div>
                    </div>
                  </Card>
                </div>
              )}

              {/* TAB 2: PEDIGREE */}
              {activeTab === 'pedigree' && (
                <Card className={styles.contentCard}>
                  <h3 className={styles.cardHeaderTitle}>Ancestry & Interactive Family Tree</h3>
                  <p className={styles.cardSubText}>Purity Index: <strong>98.4% Studbook Registered</strong>. EBV score: <strong>1.45 (Optimal Growth)</strong>. Hover nodes for details.</p>
                  
                  {/* Interactive SVG Family Tree */}
                  <div style={{ overflowX: 'auto', padding: '8px 0' }}>
                    <svg viewBox="0 0 700 320" style={{ width: '100%', minWidth: '500px', height: 'auto' }}>
                      {/* Connection Lines */}
                      {/* Subject → Sire */}
                      <line x1="350" y1="70" x2="200" y2="140" stroke="#d1d5db" strokeWidth="2" />
                      {/* Subject → Dam */}
                      <line x1="350" y1="70" x2="500" y2="140" stroke="#d1d5db" strokeWidth="2" />
                      {/* Sire → GrandSire1 */}
                      <line x1="200" y1="175" x2="110" y2="240" stroke="#e5e7eb" strokeWidth="1.5" />
                      {/* Sire → GrandDam1 */}
                      <line x1="200" y1="175" x2="280" y2="240" stroke="#e5e7eb" strokeWidth="1.5" />
                      {/* Dam → GrandSire2 */}
                      <line x1="500" y1="175" x2="420" y2="240" stroke="#e5e7eb" strokeWidth="1.5" />
                      {/* Dam → GrandDam2 */}
                      <line x1="500" y1="175" x2="590" y2="240" stroke="#e5e7eb" strokeWidth="1.5" />

                      {/* Subject Node (Generation 0) */}
                      <g className={styles.pedigreeNodeGroup}>
                        <rect x="295" y="22" width="110" height="55" rx="12" fill="var(--color-primary)" stroke="var(--color-primary-dark)" strokeWidth="2" />
                        <text x="350" y="44" textAnchor="middle" fill="white" fontSize="10" fontWeight="700">SUBJECT</text>
                        <text x="350" y="58" textAnchor="middle" fill="rgba(255,255,255,0.85)" fontSize="9">{selectedAnimal?.id}</text>
                        <text x="350" y="70" textAnchor="middle" fill="rgba(255,255,255,0.7)" fontSize="7">{selectedAnimal?.breedName} • {selectedAnimal?.sex === 'Female' ? '♀' : '♂'}</text>
                        <title>Subject: {selectedAnimal?.id} | Breed: {selectedAnimal?.breedName} | Weight: {selectedAnimal?.weight}kg | BCS: {selectedAnimal?.bcs}/5</title>
                      </g>

                      {/* Sire Node (Generation 1) */}
                      <g className={styles.pedigreeNodeGroup}>
                        <rect x="145" y="130" width="110" height="50" rx="10" fill="var(--bg-surface)" stroke="var(--color-info)" strokeWidth="1.5" />
                        <circle cx="165" cy="155" r="10" fill="rgba(56, 189, 248, 0.15)" stroke="var(--color-info)" strokeWidth="1" />
                        <text x="165" y="158" textAnchor="middle" fill="var(--color-info)" fontSize="9" fontWeight="600">♂</text>
                        <text x="215" y="150" textAnchor="middle" fill="var(--text-primary)" fontSize="9" fontWeight="700">SR-Jersey-44</text>
                        <text x="215" y="163" textAnchor="middle" fill="var(--text-muted)" fontSize="7">Sire (Father)</text>
                        <text x="215" y="175" textAnchor="middle" fill="var(--color-primary-light)" fontSize="7" fontWeight="600">Purity: 99.1%</text>
                        <title>Sire: SR-Jersey-44 | Age: 6 yrs | Weight: 820kg | Breed Purity: 99.1% | Vaccinated: ✓</title>
                      </g>

                      {/* Dam Node (Generation 1) */}
                      <g className={styles.pedigreeNodeGroup}>
                        <rect x="445" y="130" width="110" height="50" rx="10" fill="var(--bg-surface)" stroke="#f472b6" strokeWidth="1.5" />
                        <circle cx="465" cy="155" r="10" fill="rgba(244, 114, 182, 0.15)" stroke="#f472b6" strokeWidth="1" />
                        <text x="465" y="158" textAnchor="middle" fill="#f472b6" fontSize="9" fontWeight="600">♀</text>
                        <text x="515" y="150" textAnchor="middle" fill="var(--text-primary)" fontSize="9" fontWeight="700">DM-Jersey-12</text>
                        <text x="515" y="163" textAnchor="middle" fill="var(--text-muted)" fontSize="7">Dam (Mother)</text>
                        <text x="515" y="175" textAnchor="middle" fill="var(--color-primary-light)" fontSize="7" fontWeight="600">Purity: 97.8%</text>
                        <title>Dam: DM-Jersey-12 | Age: 5 yrs | Weight: 540kg | Breed Purity: 97.8% | Lactations: 3</title>
                      </g>

                      {/* GrandSire 1 (Generation 2) */}
                      <g className={styles.pedigreeNodeGroup}>
                        <rect x="55" y="232" width="110" height="44" rx="8" fill="var(--bg-surface)" stroke="var(--border-subtle)" strokeWidth="1.5" />
                        <text x="110" y="252" textAnchor="middle" fill="var(--text-primary)" fontSize="8" fontWeight="600">GS-Oak-09</text>
                        <text x="110" y="265" textAnchor="middle" fill="var(--text-muted)" fontSize="7">Paternal Grandsire</text>
                        <title>GS-Oak-09 | Age: 11 yrs | Champion Bull 2019 | EBV: 1.62</title>
                      </g>

                      {/* GrandDam 1 (Generation 2) */}
                      <g className={styles.pedigreeNodeGroup}>
                        <rect x="225" y="232" width="110" height="44" rx="8" fill="var(--bg-surface)" stroke="var(--border-subtle)" strokeWidth="1.5" />
                        <text x="280" y="252" textAnchor="middle" fill="var(--text-primary)" fontSize="8" fontWeight="600">GD-Oak-04</text>
                        <text x="280" y="265" textAnchor="middle" fill="var(--text-muted)" fontSize="7">Paternal Granddam</text>
                        <title>GD-Oak-04 | Age: 10 yrs | Lactations: 7 | Calving Ease: Excellent</title>
                      </g>

                      {/* GrandSire 2 (Generation 2) */}
                      <g className={styles.pedigreeNodeGroup}>
                        <rect x="365" y="232" width="110" height="44" rx="8" fill="var(--bg-surface)" stroke="var(--border-subtle)" strokeWidth="1.5" />
                        <text x="420" y="252" textAnchor="middle" fill="var(--text-primary)" fontSize="8" fontWeight="600">GS-Meadow-7</text>
                        <text x="420" y="265" textAnchor="middle" fill="var(--text-muted)" fontSize="7">Maternal Grandsire</text>
                        <title>GS-Meadow-7 | Age: 9 yrs | Breed Purity: 98.9% | AI Sire</title>
                      </g>

                      {/* GrandDam 2 (Generation 2) */}
                      <g className={styles.pedigreeNodeGroup}>
                        <rect x="535" y="232" width="110" height="44" rx="8" fill="var(--bg-surface)" stroke="var(--border-subtle)" strokeWidth="1.5" />
                        <text x="590" y="252" textAnchor="middle" fill="var(--text-primary)" fontSize="8" fontWeight="600">GD-Meadow-3</text>
                        <text x="590" y="265" textAnchor="middle" fill="var(--text-muted)" fontSize="7">Maternal Granddam</text>
                        <title>GD-Meadow-3 | Age: 8 yrs | Lactations: 5 | Production: High</title>
                      </g>

                      {/* Generation Labels */}
                      <text x="10" y="50" fontSize="8" fill="var(--text-muted)" fontWeight="600">Gen 0</text>
                      <text x="10" y="155" fontSize="8" fill="var(--text-muted)" fontWeight="600">Gen 1</text>
                      <text x="10" y="255" fontSize="8" fill="var(--text-muted)" fontWeight="600">Gen 2</text>
                    </svg>
                  </div>
                </Card>
              )}

              {/* TAB 3: HEALTH RECORDS */}
              {activeTab === 'health' && (
                <div className={styles.grid2}>
                  <Card className={styles.contentCard}>
                    <h3 className={styles.cardHeaderTitle}>Live Diagnostic Vital Signs</h3>
                    <div className={styles.detailsGrid}>
                      <div className={styles.detailRow}><span>Body Temp:</span> <strong>38.6 °C (Normal)</strong></div>
                      <div className={styles.detailRow}><span>Heart Rate:</span> <strong>64 bpm (Stable)</strong></div>
                      <div className={styles.detailRow}><span>Respiration Rate:</span> <strong>18 breaths/min</strong></div>
                      <div className={styles.detailRow}><span>Body Condition (BCS):</span> <strong>{selectedAnimal?.bcs} / 5.0</strong></div>
                      <div className={styles.detailRow}><span>Hydration Status:</span> <strong>Excellent</strong></div>
                      <div className={styles.detailRow}><span>Mobility Score:</span> <strong>0 (No Lameness)</strong></div>
                      <div className={styles.detailRow}><span>Appetite Level:</span> <strong>High (Regular feeding)</strong></div>
                    </div>
                  </Card>

                  <Card className={styles.contentCard}>
                    <h3 className={styles.cardHeaderTitle}>Active Medical Plan</h3>
                    <div className={styles.detailsGrid}>
                      <div className={styles.detailRow}><span>Last Deworming:</span> <strong>2026-05-10 (Valbazen)</strong></div>
                      <div className={styles.detailRow}><span>Vaccination Due:</span> <strong>2026-07-20 (Foot & Mouth Booster)</strong></div>
                      <div className={styles.detailRow}><span>Medication Log:</span> <strong>None Active</strong></div>
                      <div className={styles.detailRow}><span>Quarantine Status:</span> <strong>Cleared</strong></div>
                      <div className={styles.detailRow}><span>Disease History:</span> <strong>None recorded</strong></div>
                    </div>
                  </Card>
                </div>
              )}

              {/* TAB 4: VET VISITS */}
              {activeTab === 'vet' && (
                <Card className={styles.contentCard}>
                  <h3 className={styles.cardHeaderTitle}>Professional Veterinary Clinical Audits</h3>
                  <div className={styles.vetLog}>
                    <div className={styles.vetLogItem}>
                      <div className={styles.vetLogHeader}>
                        <strong>Dr. Robert Vance (License #VET-9842)</strong>
                        <span className={styles.logDate}>2026-06-04</span>
                      </div>
                      <p className={styles.vetNotes}>
                        "Routine pregnancy ultrasound examination performed. Fetal heart rate is active and normal. Confirmed gestation at approximately 120 days. Recommended standard pasture access with enhanced calcium concentrates."
                      </p>
                      <div className={styles.vetMedicationBox}>
                        <span>Prescriptions: Calcium Feed Booster (Batch #CFB-902)</span>
                        <span>• Withdrawal Period: 0 Days</span>
                      </div>
                    </div>
                  </div>
                </Card>
              )}

              {/* TAB 5: BREEDING */}
              {activeTab === 'breeding' && (
                <Card className={styles.contentCard}>
                  <h3 className={styles.cardHeaderTitle}>Reproductive & Gestation Log</h3>
                  <div className={styles.detailsGrid}>
                    <div className={styles.detailRow}><span>Mating Date:</span> <strong>2026-02-04</strong></div>
                    <div className={styles.detailRow}><span>Insemination Method:</span> <strong>Artificial Insemination (AI)</strong></div>
                    <div className={styles.detailRow}><span>Sire Assigned:</span> <strong>Sire Jersey #US-0912</strong></div>
                    <div className={styles.detailRow}><span>Pregnancy Check Date:</span> <strong>2026-06-04 (Confirmed Positive)</strong></div>
                    <div className={styles.detailRow}><span>Expected Calving Date:</span> <strong>2026-11-14</strong></div>
                    <div className={styles.detailRow}><span>Total Calves Sired:</span> <strong>2 (Previous deliveries)</strong></div>
                  </div>
                </Card>
              )}

              {/* TAB 6: PRODUCTION */}
              {activeTab === 'production' && (
                <Card className={styles.contentCard}>
                  <h3 className={styles.cardHeaderTitle}>Dynamic Production Yield Tracker</h3>
                  
                  {/* Dynamic description/content based on species */}
                  {selectedAnimal?.species === 'Cattle' && (
                    <div className={styles.speciesDataBox}>
                      <p className={styles.cardSubText}>Daily dairy yield analytics for cow <strong>{selectedAnimal.id}</strong>.</p>
                      <div className={styles.statsGridSmall}>
                        <div className={styles.statBox}><span>Daily Average</span> <strong>28.4 Liters</strong></div>
                        <div className={styles.statBox}><span>Fat Content</span> <strong>4.2%</strong></div>
                        <div className={styles.statBox}><span>Protein Index</span> <strong>3.6%</strong></div>
                        <div className={styles.statBox}><span>Somatic Cell Count</span> <strong>120k / mL</strong></div>
                      </div>
                      
                      {/* Simple mock yield bar graph */}
                      <div className={styles.mockBarGraph}>
                        <div className={styles.mockBar} style={{ height: '70%' }}><span>26L</span><label>Mon</label></div>
                        <div className={styles.mockBar} style={{ height: '80%' }}><span>28L</span><label>Tue</label></div>
                        <div className={styles.mockBar} style={{ height: '85%' }}><span>29L</span><label>Wed</label></div>
                        <div className={styles.mockBar} style={{ height: '80%' }}><span>28L</span><label>Thu</label></div>
                        <div className={styles.mockBar} style={{ height: '90%' }}><span>31L</span><label>Fri</label></div>
                      </div>
                    </div>
                  )}

                  {selectedAnimal?.species === 'Poultry' && (
                    <div className={styles.speciesDataBox}>
                      <p className={styles.cardSubText}>Egg laying analytics for layer hen <strong>{selectedAnimal.id}</strong>.</p>
                      <div className={styles.statsGridSmall}>
                        <div className={styles.statBox}><span>Weekly Egg Count</span> <strong>6 Eggs</strong></div>
                        <div className={styles.statBox}><span>Egg Quality Grade</span> <strong>Grade AA (Jumbo)</strong></div>
                        <div className={styles.statBox}><span>Laying Efficiency</span> <strong>85.7%</strong></div>
                        <div className={styles.statBox}><span>Clutch Period</span> <strong>12 Days</strong></div>
                      </div>
                    </div>
                  )}

                  {selectedAnimal?.species === 'Sheep' && (
                    <div className={styles.speciesDataBox}>
                      <p className={styles.cardSubText}>Wool and weight indexes for ram <strong>{selectedAnimal.id}</strong>.</p>
                      <div className={styles.statsGridSmall}>
                        <div className={styles.statBox}><span>Last Shear Yield</span> <strong>8.4 kg</strong></div>
                        <div className={styles.statBox}><span>Wool Micron Count</span> <strong>18.5µ (Ultra Fine)</strong></div>
                        <div className={styles.statBox}><span>Staple Length</span> <strong>92 mm</strong></div>
                        <div className={styles.statBox}><span>Yield Percentage</span> <strong>62%</strong></div>
                      </div>
                    </div>
                  )}
                </Card>
              )}

              {/* TAB 7: FEED HISTORY */}
              {activeTab === 'feed' && (
                <div className={styles.grid2}>
                  <Card className={styles.contentCard}>
                    <h3 className={styles.cardHeaderTitle}>Feeding Formulations & Cost</h3>
                    <div className={styles.detailsGrid}>
                      <div className={styles.detailRow}><span>Daily Ration Feed:</span> <strong>Silage & Concentrates (Mixed Rations)</strong></div>
                      <div className={styles.detailRow}><span>Consumption Quantity:</span> <strong>12.5 kg / Day</strong></div>
                      <div className={styles.detailRow}><span>Water Intake:</span> <strong>45 Liters / Day</strong></div>
                      <div className={styles.detailRow}><span>Feed Conversion Ratio:</span> <strong>1.52 (FCR)</strong></div>
                      <div className={styles.detailRow}><span>Daily Feed Cost:</span> <strong>$3.42 / Day</strong></div>
                      <div className={styles.detailRow}><span>Supplier:</span> <strong>Valley Agro-Feeds Ltd</strong></div>
                    </div>
                  </Card>

                  <Card className={styles.contentCard}>
                    <h3 className={styles.cardHeaderTitle}>Weight Gain Timeline</h3>
                    <p className={styles.cardSubText}>Average Daily Gain (ADG): <strong>+0.85 kg/day</strong>.</p>
                    <div className={styles.weightGainGraph}>
                      <div className={styles.graphPoint}><span>440kg</span><label>Mar</label></div>
                      <div className={styles.graphPoint}><span>455kg</span><label>Apr</label></div>
                      <div className={styles.graphPoint}><span>470kg</span><label>May</label></div>
                      <div className={styles.graphPoint} style={{ fontWeight: 'bold', color: 'var(--color-primary)' }}><span>{selectedAnimal?.weight}kg</span><label>Jun</label></div>
                    </div>
                  </Card>
                </div>
              )}

              {/* TAB 8: DOCUMENTS */}
              {activeTab === 'docs' && (
                <Card className={styles.contentCard}>
                  <h3 className={styles.cardHeaderTitle}>Registered Animal Documentation</h3>
                  <div className={styles.docsList}>
                    <div className={styles.docItem}>
                      <FileText className="w-5 h-5 text-emerald-600 mr-3" />
                      <div>
                        <strong>Pedigree Registry Certificate.pdf</strong>
                        <span>Issued by American Jersey Cattle Club • 450 KB</span>
                      </div>
                    </div>
                    <div className={styles.docItem}>
                      <FileText className="w-5 h-5 text-emerald-600 mr-3" />
                      <div>
                        <strong>Health Inspection & Import Permit.pdf</strong>
                        <span>USDA Quarantine Clearance Certificate • 1.2 MB</span>
                      </div>
                    </div>
                    <div className={styles.docItem}>
                      <FileText className="w-5 h-5 text-emerald-600 mr-3" />
                      <div>
                        <strong>Insurance Policy Document.pdf</strong>
                        <span>Crop & Livestock Insurance Partners Corp • 2.4 MB</span>
                      </div>
                    </div>
                  </div>
                </Card>
              )}

              {/* TAB 9: LIFE TIMELINE */}
              {activeTab === 'timeline' && (
                <Card className={styles.contentCard}>
                  <h3 className={styles.cardHeaderTitle}>Herd Event Log Timeline</h3>
                  <div className={styles.timelineList}>
                    <div className={styles.timelineItem}>
                      <span className={styles.timelineDot} />
                      <div className={styles.timelineHeader}>
                        <strong>Weight Update</strong>
                        <span className={styles.timelineDate}>2026-06-15</span>
                      </div>
                      <p className={styles.timelineDesc}>Recorded weight updated to {selectedAnimal?.weight} kg by supervisor.</p>
                    </div>

                    <div className={styles.timelineItem}>
                      <span className={styles.timelineDot} />
                      <div className={styles.timelineHeader}>
                        <strong>Pregnancy Check</strong>
                        <span className={styles.timelineDate}>2026-06-04</span>
                      </div>
                      <p className={styles.timelineDesc}>Ultrasound confirmation positive for calve gestation. Dr. Vance.</p>
                    </div>

                    <div className={styles.timelineItem}>
                      <span className={styles.timelineDot} />
                      <div className={styles.timelineHeader}>
                        <strong>Deworming Logged</strong>
                        <span className={styles.timelineDate}>2026-05-10</span>
                      </div>
                      <p className={styles.timelineDesc}>Administered Valbazen drench by Grace Omwamba.</p>
                    </div>

                    <div className={styles.timelineItem}>
                      <span className={styles.timelineDot} />
                      <div className={styles.timelineHeader}>
                        <strong>RFID Tag Assigned</strong>
                        <span className={styles.timelineDate}>2022-04-14</span>
                      </div>
                      <p className={styles.timelineDesc}>Assigned RFID e-tag and registered ear tag ID CK-8942.</p>
                    </div>
                  </div>
                </Card>
              )}

            </div>
          </div>
        </div>
      )}

      {/* QUICK ACTION MODALS (MOCKED UI OVERLAY) */}
      {showActionModal === 'add' && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal} style={{ maxWidth: '640px' }}>
            <div className={styles.modalHeader}>
              <h3>Register New Animal</h3>
              <button onClick={() => setShowActionModal(null)} className={styles.modalCloseBtn}>
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className={styles.modalBody} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <Input label="Ear Tag / Animal ID" placeholder="e.g. CK-8950" />
              <Input label="RFID E-Tag Serial" placeholder="e.g. RFID-984000382250" />
              <Input label="Species / Category" placeholder="e.g. Cattle, Sheep, Goat" />
              <Input label="Breed Name & Code" placeholder="e.g. Jersey Dairy Cow (JE)" />
              <Input label="Sex / Gender" placeholder="Female / Male" />
              <Input label="Date of Birth" type="date" />
              <Input label="Initial Weight (kg)" type="number" placeholder="480" />
              <Input label="Body Condition Score (1-5)" type="number" step="0.1" placeholder="3.5" />
              <Input label="Barn & Pen Location" placeholder="e.g. Barn A - Pen 4" />
              <Input label="Assigned Handler / Worker" placeholder="e.g. Timothy Kip" />
              <Input label="Health Status" placeholder="Healthy / Observation" />
              <Input label="Production Status" placeholder="Active / Dry / Gestation" />
              <Input label="Sire (Father) Tag ID" placeholder="e.g. SIRE-JK-04" />
              <Input label="Dam (Mother) Tag ID" placeholder="e.g. DAM-CK-41" />
              <Input label="Estimated Market Value ($)" type="number" placeholder="1850" />
            </div>
            <div className={styles.modalFooter}>
              <button onClick={() => setShowActionModal(null)} className={styles.cancelBtn}>Cancel</button>
              <button onClick={() => { alert('New animal registered successfully with full pedigree & health records!'); setShowActionModal(null); }} className={styles.confirmBtn}>Register Animal</button>
            </div>
          </div>
        </div>
      )}

      {showActionModal === 'weight' && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <div className={styles.modalHeader}>
              <h3>Record Animal Weight</h3>
              <button onClick={() => setShowActionModal(null)} className={styles.modalCloseBtn}>
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className={styles.modalBody}>
              <p>Register a new weight log for animal <strong>{selectedAnimalId}</strong>.</p>
              <Input
                label="New Weight (kg)"
                type="number"
                placeholder="485"
                value={newWeight}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewWeight(e.target.value)}
              />
            </div>
            <div className={styles.modalFooter}>
              <button onClick={() => setShowActionModal(null)} className={styles.cancelBtn}>Cancel</button>
              <button onClick={handleRecordWeight} className={styles.confirmBtn} disabled={!newWeight}>Save Log</button>
            </div>
          </div>
        </div>
      )}

      {showActionModal === 'vet' && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <div className={styles.modalHeader}>
              <h3>Add Vet Visit</h3>
              <button onClick={() => setShowActionModal(null)} className={styles.modalCloseBtn}>
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className={styles.modalBody}>
              <p>Add clinical details for animal <strong>{selectedAnimalId}</strong>.</p>
              <Input
                label="Reason for Veterinary Visit"
                type="text"
                placeholder="Mastitis check or Routine pregnancy check"
                value={vetReason}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setVetReason(e.target.value)}
              />
            </div>
            <div className={styles.modalFooter}>
              <button onClick={() => setShowActionModal(null)} className={styles.cancelBtn}>Cancel</button>
              <button onClick={handleAddVetVisit} className={styles.confirmBtn} disabled={!vetReason}>Log Visit</button>
            </div>
          </div>
        </div>
      )}

      {showActionModal === 'treatment' && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <div className={styles.modalHeader}>
              <h3>Register Medical Treatment</h3>
              <button onClick={() => setShowActionModal(null)} className={styles.modalCloseBtn}>
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className={styles.modalBody}>
              <p>This action marks the health status of animal <strong>{selectedAnimalId}</strong> as <strong>Healthy</strong> and logs treatment compliance.</p>
            </div>
            <div className={styles.modalFooter}>
              <button onClick={() => setShowActionModal(null)} className={styles.cancelBtn}>Cancel</button>
              <button onClick={handleRegisterTreatment} className={styles.confirmBtn}>Mark Healthy</button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
