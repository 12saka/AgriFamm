'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { 
  Building, MapPin, Plus, ChevronDown, Layers, Sprout, Droplet, 
  Leaf, ShieldCheck, User, Compass, Mountain, Thermometer, Waves, 
  CheckCircle2, Sun, CloudSun, CloudRain, TrendingUp, DollarSign, 
  Beef, Wrench, Calendar, Sparkles, ArrowRight, Eye, Check, X, 
  RotateCcw, Maximize2, Shield, Activity, FileText
} from 'lucide-react';
import { Input } from '@farmerp/ui';
import styles from './farms.module.css';

export default function FarmsPage() {
  const router = useRouter();
  const [mapType, setMapType] = useState<'satellite' | 'map'>('satellite');
  const [showAddModal, setShowAddModal] = useState(false);

  // Editable Farm Info with LocalStorage persistence
  const [farmName, setFarmName] = useState('Malibu Headquarters');
  const [farmerName, setFarmerName] = useState('Timothy Kipsorem');
  const [location, setLocation] = useState('Eldoret, Uasin Gishu');
  const [farmSize, setFarmSize] = useState('110 Hectares');
  const [completedTasks, setCompletedTasks] = useState<Record<string, boolean>>({
    'task-1': false,
    'task-2': false,
    'task-3': false,
    'task-4': false,
  });

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedFarm = localStorage.getItem('agrifamm_farm_name');
      const savedOwner = localStorage.getItem('agrifamm_farmer_name');
      const savedSize = localStorage.getItem('agrifamm_farm_size');
      const savedLoc = localStorage.getItem('agrifamm_location');
      
      if (savedFarm) setFarmName(savedFarm);
      if (savedOwner) setFarmerName(savedOwner);
      if (savedSize) setFarmSize(savedSize);
      if (savedLoc) setLocation(savedLoc);

      const urlParams = new URLSearchParams(window.location.search);
      if (urlParams.get('action') === 'add') {
        setShowAddModal(true);
      }
    }
  }, []);

  const toggleTask = (id: string) => {
    setCompletedTasks(prev => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className={styles.container}>
      {/* 1. HEADER BAR */}
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Farms Overview</h1>
          <p className={styles.subtitle}>Manage your agricultural plots, commercial headquarters, and associated fields.</p>
        </div>
        <div className={styles.headerActions}>
          <button className={styles.primaryBtn} onClick={() => setShowAddModal(true)}>
            <Plus size={16} /> Add New Farm Location
          </button>
          <button className={styles.secondaryBtn}>
            More Actions <ChevronDown size={14} />
          </button>
        </div>
      </header>

      {/* 2. 6 KPI CARDS GRID */}
      <section className={styles.kpiGrid}>
        <div className={styles.kpiCard}>
          <div className={styles.kpiHeader}>
            <div className={styles.kpiIconBox}><Building size={20} /></div>
          </div>
          <span className={styles.kpiTitle}>Active Farm Plots</span>
          <div className={styles.kpiValRow}>
            <span className={styles.kpiValue}>3</span>
          </div>
          <span className={styles.kpiSubtext}>2 Active • 1 Expansion</span>
        </div>

        <div className={styles.kpiCard}>
          <div className={styles.kpiHeader}>
            <div className={styles.kpiIconBox}><Layers size={20} /></div>
          </div>
          <span className={styles.kpiTitle}>Total Farm Size</span>
          <div className={styles.kpiValRow}>
            <span className={styles.kpiValue}>210.50 ha</span>
            <span className={styles.kpiTrendUp}>▲ 12%</span>
          </div>
          <span className={styles.kpiSubtext}>vs last season</span>
        </div>

        <div className={styles.kpiCard}>
          <div className={styles.kpiHeader}>
            <div className={styles.kpiIconBox}><Sprout size={20} /></div>
          </div>
          <span className={styles.kpiTitle}>Cultivated Area</span>
          <div className={styles.kpiValRow}>
            <span className={styles.kpiValue}>156.75 ha</span>
            <span className={styles.kpiTrendUp}>▲ 8%</span>
          </div>
          <span className={styles.kpiSubtext}>vs last season</span>
        </div>

        <div className={styles.kpiCard}>
          <div className={styles.kpiHeader}>
            <div className={styles.kpiIconBox}><Droplet size={20} /></div>
          </div>
          <span className={styles.kpiTitle}>Irrigated Area</span>
          <div className={styles.kpiValRow}>
            <span className={styles.kpiValue}>68.40 ha</span>
            <span className={styles.kpiTrendUp}>▲ 15%</span>
          </div>
          <span className={styles.kpiSubtext}>vs last season</span>
        </div>

        <div className={styles.kpiCard}>
          <div className={styles.kpiHeader}>
            <div className={styles.kpiIconBox}><Leaf size={20} /></div>
          </div>
          <span className={styles.kpiTitle}>Crop Varieties</span>
          <div className={styles.kpiValRow}>
            <span className={styles.kpiValue}>12</span>
          </div>
          <span className={styles.kpiSubtext}>4 Crop Types</span>
        </div>

        <div className={styles.kpiCard}>
          <div className={styles.kpiHeader}>
            <div className={styles.kpiIconBox}><ShieldCheck size={20} /></div>
          </div>
          <span className={styles.kpiTitle}>Enterprise Status</span>
          <div className={styles.kpiValRow}>
            <span className={styles.kpiValue} style={{ fontSize: '1.15rem' }}>Verified Active</span>
          </div>
          <span className={styles.kpiSubtext}>Commercial License ✓</span>
        </div>
      </section>

      {/* 3. 3-COLUMN MAIN ROW: MALIBU HQ, SATELLITE MAP, LOCAL WEATHER */}
      <section className={styles.threeGrid}>
        {/* Left Card: Malibu Headquarters */}
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <div>
              <div className={styles.cardHeaderLeft}>
                <h3 className={styles.cardTitle}>{farmName}</h3>
                <span className={styles.primaryBadge}>Primary</span>
              </div>
              <p className={styles.cardSub}>Primary operational farm registered in {location}, Kenya.</p>
            </div>
          </div>

          <div className={styles.infoList}>
            <div className={styles.infoRow}>
              <span className={styles.infoLabel}><User size={15} /> Owner Registered:</span>
              <span className={styles.infoVal}>{farmerName}</span>
            </div>
            <div className={styles.infoRow}>
              <span className={styles.infoLabel}><MapPin size={15} /> Location:</span>
              <span className={styles.infoVal}>{location}</span>
            </div>
            <div className={styles.infoRow}>
              <span className={styles.infoLabel}><Compass size={15} /> Coordinates:</span>
              <span className={styles.infoVal}>0.5143° N, 35.2698° E</span>
            </div>
            <div className={styles.infoRow}>
              <span className={styles.infoLabel}><Layers size={15} /> Total Size / Area:</span>
              <span className={styles.infoVal}>{farmSize}</span>
            </div>
            <div className={styles.infoRow}>
              <span className={styles.infoLabel}><Mountain size={15} /> Altitude:</span>
              <span className={styles.infoVal}>2,200 m ASL</span>
            </div>
            <div className={styles.infoRow}>
              <span className={styles.infoLabel}><Thermometer size={15} /> Soil Type:</span>
              <span className={styles.infoVal}>Loam (Very Fertile)</span>
            </div>
            <div className={styles.infoRow}>
              <span className={styles.infoLabel}><Waves size={15} /> Water Sources:</span>
              <span className={styles.infoVal}>Borehole, River</span>
            </div>
            <div className={styles.infoRow} style={{ borderBottom: 'none' }}>
              <span className={styles.infoLabel}><CheckCircle2 size={15} /> Operational Status:</span>
              <span className={styles.infoVal} style={{ color: '#22C55E' }}>
                <span className={styles.statusDotGreen} /> Active Operational
              </span>
            </div>
          </div>

          <div className={styles.hqActionRow}>
            <button className={styles.editBtn} onClick={() => router.push('/settings')}>
              Edit Details
            </button>
            <button className={styles.profileBtn} onClick={() => router.push('/profile')}>
              View Full Profile
            </button>
          </div>
        </div>

        {/* Middle Card: Farm Location & Field Map */}
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <h3 className={styles.cardTitle}>Farm Location & Field Map</h3>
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
            {/* Field Polygon Overlay Badges */}
            <div className={styles.mapOverlayField1}>
              <Sprout size={14} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '4px' }} />
              <strong>Maize Field A</strong>
              <div style={{ fontSize: '0.65rem', opacity: 0.9 }}>12.5 ha</div>
            </div>

            <div className={styles.mapOverlayField2}>
              <Sprout size={14} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '4px' }} />
              <strong>Beans Field</strong>
              <div style={{ fontSize: '0.65rem', opacity: 0.9 }}>8.3 ha</div>
            </div>

            <div className={styles.mapOverlayField3}>
              <Beef size={14} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '4px' }} />
              <strong>Dairy Unit</strong>
              <div style={{ fontSize: '0.65rem', opacity: 0.9 }}>15.2 ha</div>
            </div>

            <div className={styles.mapOverlayField4}>
              <Leaf size={14} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '4px' }} />
              <strong>Vegetable Field</strong>
              <div style={{ fontSize: '0.65rem', opacity: 0.9 }}>10.8 ha</div>
            </div>

            {/* Map Legend Box */}
            <div className={styles.mapLegendBox}>
              <div className={styles.mapLegendTitle}>Field Legend</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                <div><span className={styles.legendDot} style={{ background: '#22C55E' }} /> Maize</div>
                <div><span className={styles.legendDot} style={{ background: '#16A34A' }} /> Beans</div>
                <div><span className={styles.legendDot} style={{ background: '#84CC16' }} /> Pasture</div>
                <div><span className={styles.legendDot} style={{ background: '#10B981' }} /> Vegetables</div>
                <div><span className={styles.legendDot} style={{ background: '#EAB308' }} /> Facilities</div>
              </div>
            </div>

            {/* Map Controls */}
            <div className={styles.mapControls}>
              <button className={styles.mapCtrlBtn} title="Reset"><RotateCcw size={14} /></button>
              <button className={styles.mapCtrlBtn} title="Zoom In">+</button>
              <button className={styles.mapCtrlBtn} title="Zoom Out">-</button>
              <button className={styles.mapCtrlBtn} title="Fullscreen"><Maximize2 size={14} /></button>
            </div>
          </div>
        </div>

        {/* Right Card: Local Weather */}
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <div>
              <h3 className={styles.cardTitle}>Local Weather</h3>
              <p className={styles.cardSub}>Eldoret, Kenya</p>
            </div>
            <Link href="/weather" style={{ fontSize: '0.8rem', color: '#22C55E', fontWeight: 600, textDecoration: 'none' }}>
              View Forecast →
            </Link>
          </div>

          <div className={styles.weatherHero}>
            <div>
              <div className={styles.weatherTemp}>24°C</div>
              <div className={styles.weatherCond}>Partly Cloudy</div>
            </div>
            <CloudSun size={48} style={{ color: '#F59E0B' }} />
          </div>

          <div className={styles.weatherStatsList}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>💧 Humidity:</span>
              <strong style={{ color: 'var(--text-primary)' }}>62%</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>💨 Wind Speed:</span>
              <strong style={{ color: 'var(--text-primary)' }}>12 km/h</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>🌧 Rain Probability:</span>
              <strong style={{ color: 'var(--text-primary)' }}>20%</strong>
            </div>
          </div>

          <div className={styles.weatherStrip}>
            <div className={styles.weatherDayCell}>
              <span className={styles.dayTitle}>Today</span>
              <Sun size={14} style={{ color: '#F59E0B' }} />
              <span className={styles.dayTemp}>24°/16°</span>
            </div>
            <div className={styles.weatherDayCell}>
              <span className={styles.dayTitle}>Wed</span>
              <CloudSun size={14} style={{ color: '#3B82F6' }} />
              <span className={styles.dayTemp}>25°/17°</span>
            </div>
            <div className={styles.weatherDayCell}>
              <span className={styles.dayTitle}>Thu</span>
              <CloudSun size={14} style={{ color: '#F59E0B' }} />
              <span className={styles.dayTemp}>23°/15°</span>
            </div>
            <div className={styles.weatherDayCell}>
              <span className={styles.dayTitle}>Fri</span>
              <CloudRain size={14} style={{ color: '#3B82F6' }} />
              <span className={styles.dayTemp}>22°/14°</span>
            </div>
            <div className={styles.weatherDayCell}>
              <span className={styles.dayTitle}>Sat</span>
              <Sun size={14} style={{ color: '#F59E0B' }} />
              <span className={styles.dayTemp}>24°/16°</span>
            </div>
          </div>

          <div className={styles.weatherBanner}>
            <Sprout size={16} /> Good weather for spraying and field activities.
          </div>
        </div>
      </section>

      {/* 4. ROW 3: LAND UTILIZATION, CROP PERFORMANCE, QUICK ACTIONS */}
      <section className={styles.threeGrid}>
        {/* Land Utilization Donut Chart */}
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <div>
              <h3 className={styles.cardTitle}>Land Utilization</h3>
              <p className={styles.cardSub}>Current land use distribution</p>
            </div>
            <Link href="/fields" style={{ fontSize: '0.8rem', color: '#22C55E', fontWeight: 600, textDecoration: 'none' }}>
              View Details
            </Link>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', padding: '8px 0' }}>
            <div style={{ position: 'relative', width: '120px', height: '120px', flexShrink: 0 }}>
              <svg width="120" height="120" viewBox="0 0 36 36">
                <circle cx="18" cy="18" r="14" fill="none" stroke="#334155" strokeWidth="4" />
                <circle cx="18" cy="18" r="14" fill="none" stroke="#22C55E" strokeWidth="4" strokeDasharray="58, 100" strokeDashoffset="0" />
                <circle cx="18" cy="18" r="14" fill="none" stroke="#16A34A" strokeWidth="4" strokeDasharray="23, 100" strokeDashoffset="-58" />
                <circle cx="18" cy="18" r="14" fill="none" stroke="#3B82F6" strokeWidth="4" strokeDasharray="9, 100" strokeDashoffset="-81" />
                <circle cx="18" cy="18" r="14" fill="none" stroke="#F59E0B" strokeWidth="4" strokeDasharray="6, 100" strokeDashoffset="-90" />
                <circle cx="18" cy="18" r="14" fill="none" stroke="#A855F7" strokeWidth="4" strokeDasharray="4, 100" strokeDashoffset="-96" />
                <text x="18" y="17" className={styles.donutCenterText} textAnchor="middle">110</text>
                <text x="18" y="23" className={styles.donutSubText} textAnchor="middle">Total ha</text>
              </svg>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.8rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span className={styles.legendDot} style={{ background: '#22C55E' }} />
                <span style={{ color: 'var(--text-secondary)' }}>Crops</span>
                <strong style={{ marginLeft: 'auto', color: 'var(--text-primary)' }}>58% (63.8 ha)</strong>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span className={styles.legendDot} style={{ background: '#16A34A' }} />
                <span style={{ color: 'var(--text-secondary)' }}>Pasture</span>
                <strong style={{ marginLeft: 'auto', color: 'var(--text-primary)' }}>23% (25.3 ha)</strong>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span className={styles.legendDot} style={{ background: '#3B82F6' }} />
                <span style={{ color: 'var(--text-secondary)' }}>Livestock Units</span>
                <strong style={{ marginLeft: 'auto', color: 'var(--text-primary)' }}>9% (9.9 ha)</strong>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span className={styles.legendDot} style={{ background: '#F59E0B' }} />
                <span style={{ color: 'var(--text-secondary)' }}>Infrastructure</span>
                <strong style={{ marginLeft: 'auto', color: 'var(--text-primary)' }}>6% (6.6 ha)</strong>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span className={styles.legendDot} style={{ background: '#A855F7' }} />
                <span style={{ color: 'var(--text-secondary)' }}>Other</span>
                <strong style={{ marginLeft: 'auto', color: 'var(--text-primary)' }}>4% (4.4 ha)</strong>
              </div>
            </div>
          </div>
        </div>

        {/* Crop Performance Bar Chart */}
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <div>
              <h3 className={styles.cardTitle}>Crop Performance <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 500 }}>(Current Season)</span></h3>
            </div>
            <Link href="/crops" style={{ fontSize: '0.8rem', color: '#22C55E', fontWeight: 600, textDecoration: 'none' }}>
              View Report
            </Link>
          </div>

          <div className={styles.barChartContainer}>
            <div className={styles.barCol}>
              <span className={styles.barVal}>8.7</span>
              <div className={styles.barFill} style={{ height: '65%' }} />
              <span className={styles.barLabel}>Maize</span>
            </div>
            <div className={styles.barCol}>
              <span className={styles.barVal}>6.3</span>
              <div className={styles.barFill} style={{ height: '48%' }} />
              <span className={styles.barLabel}>Beans</span>
            </div>
            <div className={styles.barCol}>
              <span className={styles.barVal}>12.5</span>
              <div className={styles.barFill} style={{ height: '90%' }} />
              <span className={styles.barLabel}>Tomatoes</span>
            </div>
            <div className={styles.barCol}>
              <span className={styles.barVal}>9.8</span>
              <div className={styles.barFill} style={{ height: '72%' }} />
              <span className={styles.barLabel}>Vegetables</span>
            </div>
          </div>
        </div>

        {/* Quick Actions (3x2 Grid) */}
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <h3 className={styles.cardTitle}>Quick Actions</h3>
          </div>

          <div className={styles.quickActionsGrid}>
            <div className={styles.quickActionCard} onClick={() => router.push('/fields?action=add')}>
              <Sprout className={styles.quickActionIcon} size={22} />
              <span className={styles.quickActionLabel}>Add Field</span>
            </div>
            <div className={styles.quickActionCard} onClick={() => router.push('/crops?action=add')}>
              <Leaf className={styles.quickActionIcon} size={22} />
              <span className={styles.quickActionLabel}>Plant Crop</span>
            </div>
            <div className={styles.quickActionCard} onClick={() => router.push('/livestock?action=add')}>
              <Beef className={styles.quickActionIcon} size={22} />
              <span className={styles.quickActionLabel}>Add Livestock</span>
            </div>
            <div className={styles.quickActionCard} onClick={() => router.push('/crops')}>
              <Sprout className={styles.quickActionIcon} size={22} />
              <span className={styles.quickActionLabel}>Record Harvest</span>
            </div>
            <div className={styles.quickActionCard} onClick={() => router.push('/finance?action=add')}>
              <DollarSign className={styles.quickActionIcon} size={22} />
              <span className={styles.quickActionLabel}>Log Expense</span>
            </div>
            <div className={styles.quickActionCard} onClick={() => router.push('/reports')}>
              <FileText className={styles.quickActionIcon} size={22} />
              <span className={styles.quickActionLabel}>Generate Report</span>
            </div>
          </div>
        </div>
      </section>

      {/* 5. ROW 4: RECENT ACTIVITIES, UPCOMING TASKS, AI INSIGHTS */}
      <section className={styles.threeGrid}>
        {/* Recent Activities */}
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <h3 className={styles.cardTitle}>Recent Activities</h3>
            <Link href="/reports" style={{ fontSize: '0.8rem', color: '#22C55E', fontWeight: 600, textDecoration: 'none' }}>
              View All
            </Link>
          </div>

          <div className={styles.activityList}>
            <div className={styles.activityItem}>
              <div className={styles.activityIcon} style={{ background: 'rgba(14, 165, 233, 0.15)', color: '#0EA5E9' }}><Droplet size={16} /></div>
              <div>
                <div className={styles.activityTitle}>Irrigation completed in Maize Field A</div>
                <div className={styles.activityTime}>2 hours ago</div>
              </div>
            </div>

            <div className={styles.activityItem}>
              <div className={styles.activityIcon} style={{ background: 'rgba(34, 197, 94, 0.15)', color: '#22C55E' }}><Beef size={16} /></div>
              <div>
                <div className={styles.activityTitle}>New calf born: BRV-2024-0156</div>
                <div className={styles.activityTime}>4 hours ago</div>
              </div>
            </div>

            <div className={styles.activityItem}>
              <div className={styles.activityIcon} style={{ background: 'rgba(245, 158, 11, 0.15)', color: '#F59E0B' }}><Sprout size={16} /></div>
              <div>
                <div className={styles.activityTitle}>Fertilizer applied in Pasture Field</div>
                <div className={styles.activityTime}>Yesterday</div>
              </div>
            </div>

            <div className={styles.activityItem}>
              <div className={styles.activityIcon} style={{ background: 'rgba(168, 85, 247, 0.15)', color: '#A855F7' }}><Leaf size={16} /></div>
              <div>
                <div className={styles.activityTitle}>Harvested 2.5 tons of tomatoes</div>
                <div className={styles.activityTime}>2 days ago</div>
              </div>
            </div>
          </div>
        </div>

        {/* Upcoming Tasks */}
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <h3 className={styles.cardTitle}>Upcoming Tasks</h3>
            <Link href="/tasks" style={{ fontSize: '0.8rem', color: '#22C55E', fontWeight: 600, textDecoration: 'none' }}>
              View Calendar
            </Link>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {[
              { id: 'task-1', title: 'Fertilizer application - Maize Field B', priority: 'High', pColor: '#EF4444', pBg: 'rgba(239, 68, 68, 0.15)', due: 'Tomorrow' },
              { id: 'task-2', title: 'Vaccination - 10 cattle', priority: 'Medium', pColor: '#F59E0B', pBg: 'rgba(245, 158, 11, 0.15)', due: 'May 22, 2025' },
              { id: 'task-3', title: 'Planting beans - Field C', priority: 'Medium', pColor: '#F59E0B', pBg: 'rgba(245, 158, 11, 0.15)', due: 'May 24, 2025' },
              { id: 'task-4', title: 'Equipment maintenance - Tractor', priority: 'Low', pColor: '#22C55E', pBg: 'rgba(34, 197, 94, 0.15)', due: 'May 26, 2025' },
            ].map(t => (
              <div key={t.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', fontSize: '0.8rem', cursor: 'pointer' }} onClick={() => toggleTask(t.id)}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <input type="checkbox" checked={completedTasks[t.id]} onChange={() => {}} style={{ cursor: 'pointer' }} />
                  <span style={{ color: completedTasks[t.id] ? 'var(--text-muted)' : 'var(--text-primary)', textDecoration: completedTasks[t.id] ? 'line-through' : 'none' }}>
                    {t.title}
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '0.65rem', fontWeight: 700, padding: '2px 6px', borderRadius: '6px', background: t.pBg, color: t.pColor }}>
                    {t.priority}
                  </span>
                  <span style={{ fontSize: '0.7rem', color: '#22C55E' }}>{t.due}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* AI Insights */}
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <div className="flex items-center gap-2">
              <h3 className={styles.cardTitle}>AI Insights</h3>
            </div>
            <span style={{ background: 'rgba(34, 197, 94, 0.18)', color: '#22C55E', fontSize: '0.7rem', fontWeight: 700, padding: '2px 8px', borderRadius: '12px' }}>
              Powered by AI
            </span>
          </div>

          <div className={styles.aiRecList}>
            <div className={styles.aiRecItem}>
              <Sprout size={16} className={styles.aiRecIcon} />
              <span>Soil moisture in Maize Field A is optimal for planting.</span>
            </div>
            <div className={styles.aiRecItem}>
              <Leaf size={16} className={styles.aiRecIcon} />
              <span>Consider planting beans in Field C within 5 days.</span>
            </div>
            <div className={styles.aiRecItem}>
              <Droplet size={16} className={styles.aiRecIcon} />
              <span>Pasture Field requires irrigation in 2 days.</span>
            </div>
            <div className={styles.aiRecItem}>
              <TrendingUp size={16} className={styles.aiRecIcon} />
              <span>Market prices for maize are up by 12% this week.</span>
            </div>
          </div>

          <button className={styles.primaryBtn} style={{ marginTop: '8px', justifyContent: 'center' }} onClick={() => router.push('/reports')}>
            <Sparkles size={16} /> Get More Insights
          </button>
        </div>
      </section>

      {/* DETAILED ADD FARM MODAL OVERLAY */}
      {showAddModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '16px' }}>
          <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', borderRadius: '16px', width: '100%', maxWidth: '640px', padding: '24px', boxShadow: 'var(--shadow-xl)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '12px' }}>
              <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)' }}>Register New Farm Estate</h3>
              <button onClick={() => setShowAddModal(false)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '20px' }}>
              <Input id="farm-name-input" label="Farm Estate Name" placeholder="e.g. Kericho Tea Estate" />
              <Input id="farm-reg-input" label="Registration License #" placeholder="e.g. AGRI-KE-8842" />
              <Input id="farm-location-input" label="Country & Region" placeholder="e.g. Kericho County, Kenya" />
              <Input id="farm-size-input" label="Total Acreage / Size" placeholder="e.g. 250 Hectares" />
              <Input id="farm-ops-input" label="Primary Operations" placeholder="e.g. Dairy & Horticulture" />
              <Input id="farm-manager-input" label="Farm Manager Name" placeholder="e.g. Timothy Kip" />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button onClick={() => setShowAddModal(false)} style={{ padding: '8px 16px', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)', cursor: 'pointer' }}>
                Cancel
              </button>
              <button onClick={() => {
                const nameEl = document.getElementById('farm-name-input') as HTMLInputElement;
                const locEl = document.getElementById('farm-location-input') as HTMLInputElement;
                const sizeEl = document.getElementById('farm-size-input') as HTMLInputElement;

                if (nameEl?.value) setFarmName(nameEl.value);
                if (locEl?.value) setLocation(locEl.value);
                if (sizeEl?.value) setFarmSize(sizeEl.value);

                setShowAddModal(false);
                alert('New farm estate registered successfully!');
              }} className={styles.primaryBtn}>
                Register Farm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
