'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { 
  Sprout, Beef, Warehouse, Users, TrendingUp, TrendingDown, 
  CloudSun, Calendar, Bell, Plus, ChevronRight, Activity, MapPin, 
  CheckSquare, Sparkles, Sliders, DollarSign, HeartPulse, Check
} from 'lucide-react';
import { KPICard, Card, StatusBadge, Button } from '@farmerp/ui';
import { api } from '../../services/api';
import { useAuth } from '../../hooks/useAuth';
import styles from './dashboard.module.css';

export default function DashboardPage() {
  const router = useRouter();
  const { user } = useAuth();

  const [farmerName, setFarmerName] = useState('Farmer');
  const [activeFarm, setActiveFarm] = useState('Enterprise Farm');
  const [overview, setOverview] = useState<any>(null);
  const [completedTasks, setCompletedTasks] = useState<Record<string, boolean>>({
    'task-1': false,
    'task-2': false,
    'task-3': false,
    'task-4': false,
  });

  const syncProfile = () => {
    if (typeof window !== 'undefined') {
      const savedName = localStorage.getItem('agrifamm_farmer_name');
      const savedFarm = localStorage.getItem('agrifamm_farm_name');
      if (savedName) setFarmerName(savedName);
      else if (user?.name) setFarmerName(user.name);

      if (savedFarm) setActiveFarm(savedFarm);
    }
  };

  useEffect(() => {
    syncProfile();
    window.addEventListener('agrifamm_profile_updated', syncProfile);
    return () => window.removeEventListener('agrifamm_profile_updated', syncProfile);
  }, [user]);

  useEffect(() => {
    async function loadDashboard() {
      try {
        // Backend now handles tenant isolation via JWT - no need to pass farmId
        const data: any = await api.get('dashboard/overview');
        if (data) {
          setOverview(data);
          if (data.farmName) setActiveFarm(data.farmName);
          if (data.ownerName) setFarmerName(data.ownerName);
        }
      } catch (e) {
        console.warn('Backend fetch dashboard overview failed, using isolated metrics:', e);
      }
    }
    loadDashboard();
  }, []);

  const toggleTask = (id: string) => {
    setCompletedTasks(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const kpi = overview?.kpi || {};

  return (
    <div className={styles.dashboard}>
      {/* 1. ENTERPRISE HERO HEADER BANNER */}
      <div className={styles.heroBanner}>
        <div className={styles.heroLeft}>
          <h1 className={styles.heroGreeting}>Good morning, {farmerName}! 👋</h1>
          <p className={styles.heroSubtext}>Here's what's happening on {activeFarm} today.</p>

          <div className={styles.heroChips}>
            <div className={styles.chipItem} onClick={() => router.push('/farms')}>
              <MapPin className="w-4 h-4 text-emerald-400" />
              <span><strong>{kpi.totalLand || 50} ha</strong> Total Land</span>
            </div>
            <div className={styles.chipItem} onClick={() => router.push('/fields')}>
              <Warehouse className="w-4 h-4 text-emerald-400" />
              <span><strong>{kpi.activeFields ?? 0}</strong> Fields</span>
            </div>
            <div className={styles.chipItem} onClick={() => router.push('/crops')}>
              <Sprout className="w-4 h-4 text-emerald-400" />
              <span><strong>{kpi.activeCropCycles ?? 0}</strong> Crops</span>
            </div>
            <div className={styles.chipItem} onClick={() => router.push('/livestock')}>
              <Beef className="w-4 h-4 text-emerald-400" />
              <span><strong>{kpi.totalHerdSize ?? 0}</strong> Livestock</span>
            </div>
            <div className={styles.chipItem} onClick={() => router.push('/workforce')}>
              <Users className="w-4 h-4 text-emerald-400" />
              <span><strong>{kpi.fleetSize ?? 0}</strong> Personnel</span>
            </div>
          </div>
        </div>

        <div className={styles.heroRight}>
          <div className={styles.heroActions}>
            <button className={styles.customizeBtn} onClick={() => router.push('/settings')}>
              <Sliders className="w-4 h-4 mr-2" />
              <span>Customize</span>
            </button>
            <button className={styles.quickActionBtn} onClick={() => router.push('/tasks?action=add')}>
              <Plus className="w-4 h-4 mr-2" />
              <span>Quick Action</span>
            </button>
          </div>

          <div className={styles.farmScoreCard}>
            <div className={styles.scoreGauge}>
              <svg width="68" height="68" viewBox="0 0 36 36">
                <path stroke="rgba(255,255,255,0.15)" strokeWidth="3.5" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                <path stroke="#4ade80" strokeWidth="3.5" strokeDasharray="87, 100" strokeLinecap="round" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                <text x="18" y="19" fontSize="9" fontWeight="800" textAnchor="middle" fill="#ffffff">87</text>
                <text x="18" y="26" fontSize="4.5" textAnchor="middle" fill="rgba(255,255,255,0.7)">/100</text>
              </svg>
            </div>
            <div className={styles.scoreTextGroup}>
              <span className={styles.scoreLabel}>Today's Farm Score</span>
              <span className={styles.scoreDesc}>Great job! Your farm is performing well.</span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. 5 KPI METRICS ROW */}
      <div className={styles.metricsRow}>
        <div className={styles.metricCard}>
          <div className={styles.metricHeader}>
            <span className={styles.metricLabel}>Total Income</span>
            <div className={`${styles.metricIconBox} ${styles.greenBg}`}>
              <DollarSign className="w-4 h-4 text-emerald-600" />
            </div>
          </div>
          <div className={styles.metricValue}>KES {(kpi.totalIncomeKES ?? 0).toLocaleString()}</div>
          <div className={styles.metricFooter}>
            <span className={styles.trendPositive}><TrendingUp className="w-3.5 h-3.5 inline mr-1" />+12.5%</span>
            <span className={styles.trendLabel}>vs last month</span>
          </div>
          <div className={styles.sparkline}>
            <div className={styles.sparklineBar} style={{ height: '40%' }} />
            <div className={styles.sparklineBar} style={{ height: '55%' }} />
            <div className={styles.sparklineBar} style={{ height: '45%' }} />
            <div className={styles.sparklineBar} style={{ height: '70%' }} />
            <div className={styles.sparklineBar} style={{ height: '65%' }} />
            <div className={styles.sparklineBar} style={{ height: '85%' }} />
            <div className={`${styles.sparklineBar} ${styles.sparklineActive}`} style={{ height: '100%' }} />
          </div>
        </div>

        <div className={styles.metricCard}>
          <div className={styles.metricHeader}>
            <span className={styles.metricLabel}>Total Expenses</span>
            <div className={`${styles.metricIconBox} ${styles.redBg}`}>
              <DollarSign className="w-4 h-4 text-rose-600" />
            </div>
          </div>
          <div className={styles.metricValue}>KES {(kpi.totalExpenseKES ?? 0).toLocaleString()}</div>
          <div className={styles.metricFooter}>
            <span className={styles.trendNegative}><TrendingUp className="w-3.5 h-3.5 inline mr-1" />+8.3%</span>
            <span className={styles.trendLabel}>vs last month</span>
          </div>
          <div className={styles.sparkline}>
            <div className={styles.sparklineBarRed} style={{ height: '30%' }} />
            <div className={styles.sparklineBarRed} style={{ height: '45%' }} />
            <div className={styles.sparklineBarRed} style={{ height: '60%' }} />
            <div className={styles.sparklineBarRed} style={{ height: '50%' }} />
            <div className={styles.sparklineBarRed} style={{ height: '75%' }} />
            <div className={styles.sparklineBarRed} style={{ height: '65%' }} />
            <div className={`${styles.sparklineBarRed} ${styles.sparklineActiveRed}`} style={{ height: '90%' }} />
          </div>
        </div>

        <div className={styles.metricCard}>
          <div className={styles.metricHeader}>
            <span className={styles.metricLabel}>Net Profit</span>
            <div className={`${styles.metricIconBox} ${styles.tealBg}`}>
              <TrendingUp className="w-4 h-4 text-teal-600" />
            </div>
          </div>
          <div className={styles.metricValue}>KES {(kpi.netProfitKES ?? 0).toLocaleString()}</div>
          <div className={styles.metricFooter}>
            <span className={styles.trendPositive}><TrendingUp className="w-3.5 h-3.5 inline mr-1" />+18.7%</span>
            <span className={styles.trendLabel}>vs last month</span>
          </div>
          <div className={styles.sparkline}>
            <div className={styles.sparklineBar} style={{ height: '50%' }} />
            <div className={styles.sparklineBar} style={{ height: '60%' }} />
            <div className={styles.sparklineBar} style={{ height: '55%' }} />
            <div className={styles.sparklineBar} style={{ height: '75%' }} />
            <div className={styles.sparklineBar} style={{ height: '80%' }} />
            <div className={styles.sparklineBar} style={{ height: '90%' }} />
            <div className={`${styles.sparklineBar} ${styles.sparklineActive}`} style={{ height: '100%' }} />
          </div>
        </div>

        <div className={styles.metricCard}>
          <div className={styles.metricHeader}>
            <span className={styles.metricLabel}>Crop Production</span>
            <div className={`${styles.metricIconBox} ${styles.greenBg}`}>
              <Sprout className="w-4 h-4 text-emerald-600" />
            </div>
          </div>
          <div className={styles.metricValue}>{kpi.activeCropCycles ?? 0} <span className={styles.metricUnit}>cycles</span></div>
          <div className={styles.metricFooter}>
            <span className={styles.trendPositive}><TrendingUp className="w-3.5 h-3.5 inline mr-1" />+15.2%</span>
            <span className={styles.trendLabel}>vs last season</span>
          </div>
          <div className={styles.sparkline}>
            <div className={styles.sparklineBar} style={{ height: '35%' }} />
            <div className={styles.sparklineBar} style={{ height: '50%' }} />
            <div className={styles.sparklineBar} style={{ height: '65%' }} />
            <div className={styles.sparklineBar} style={{ height: '60%' }} />
            <div className={styles.sparklineBar} style={{ height: '80%' }} />
            <div className={styles.sparklineBar} style={{ height: '85%' }} />
            <div className={`${styles.sparklineBar} ${styles.sparklineActive}`} style={{ height: '95%' }} />
          </div>
        </div>

        <div className={styles.metricCard}>
          <div className={styles.metricHeader}>
            <span className={styles.metricLabel}>Livestock Health</span>
            <div className={`${styles.metricIconBox} ${styles.emeraldBg}`}>
              <HeartPulse className="w-4 h-4 text-emerald-600" />
            </div>
          </div>
          <div className={styles.metricValue}>{kpi.livestockHealthRate ?? '0%'}</div>
          <div className={styles.metricFooter}>
            <span className={styles.trendPositive}><TrendingUp className="w-3.5 h-3.5 inline mr-1" />+6.4%</span>
            <span className={styles.trendLabel}>vs last month</span>
          </div>
          <div className={styles.sparkline}>
            <div className={styles.sparklineBar} style={{ height: '70%' }} />
            <div className={styles.sparklineBar} style={{ height: '75%' }} />
            <div className={styles.sparklineBar} style={{ height: '80%' }} />
            <div className={styles.sparklineBar} style={{ height: '85%' }} />
            <div className={styles.sparklineBar} style={{ height: '88%' }} />
            <div className={styles.sparklineBar} style={{ height: '90%' }} />
            <div className={`${styles.sparklineBar} ${styles.sparklineActive}`} style={{ height: '92%' }} />
          </div>
        </div>
      </div>

      {/* 3. MIDDLE SECTION: MAP OVERVIEW, RECENT ACTIVITIES, WEATHER FORECAST */}
      <div className={styles.middleGrid}>
        {/* Farm Map Overview Card */}
        <div className={styles.sectionCard}>
          <div className={styles.cardHeader}>
            <h3 className={styles.cardTitle}>Farm Map Overview</h3>
            <Link href="/fields" className={styles.viewLinkBtn}>View Full Map</Link>
          </div>

          <div className={styles.mapContainer}>
            <div className={styles.mapGraphic}>
              <div className={`${styles.mapFieldSector} ${styles.fieldSectorA}`}>
                <span className={styles.fieldDotGreen} />
                <span>Maize Field A</span>
                <small>Healthy</small>
              </div>
              <div className={`${styles.mapFieldSector} ${styles.fieldSectorB}`}>
                <span className={styles.fieldDotYellow} />
                <span>Maize Field B</span>
                <small>Moderate</small>
              </div>
              <div className={`${styles.mapFieldSector} ${styles.fieldSectorC}`}>
                <span className={styles.fieldDotGreen} />
                <span>Pasture Field</span>
                <small>Healthy</small>
              </div>
              <div className={`${styles.mapFieldSector} ${styles.fieldSectorD}`}>
                <span className={styles.fieldDotRed} />
                <span>Dairy Field</span>
                <small>Stressed</small>
              </div>
              <div className={`${styles.mapFieldSector} ${styles.fieldSectorE}`}>
                <span className={styles.fieldDotGreen} />
                <span>Vegetable Field</span>
                <small>Healthy</small>
              </div>
            </div>

            <div className={styles.mapLegendList}>
              <div className={styles.legendRow}>
                <span className={styles.legendDotGreen} />
                <span className={styles.legendText}>Maize Field A</span>
                <span className={styles.legendStatus}>Healthy</span>
              </div>
              <div className={styles.legendRow}>
                <span className={styles.legendDotYellow} />
                <span className={styles.legendText}>Maize Field B</span>
                <span className={styles.legendStatus}>Moderate</span>
              </div>
              <div className={styles.legendRow}>
                <span className={styles.legendDotGreen} />
                <span className={styles.legendText}>Pasture Field</span>
                <span className={styles.legendStatus}>Healthy</span>
              </div>
              <div className={styles.legendRow}>
                <span className={styles.legendDotRed} />
                <span className={styles.legendText}>Dairy Field</span>
                <span className={styles.legendStatus}>Stressed</span>
              </div>
              <div className={styles.legendRow}>
                <span className={styles.legendDotGreen} />
                <span className={styles.legendText}>Vegetable Field</span>
                <span className={styles.legendStatus}>Healthy</span>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Activities Card */}
        <div className={styles.sectionCard}>
          <div className={styles.cardHeader}>
            <h3 className={styles.cardTitle}>Recent Activities</h3>
            <Link href="/reports" className={styles.viewLinkBtn}>View All</Link>
          </div>

          <div className={styles.activityFeed}>
            <div className={styles.activityItem}>
              <div className={`${styles.activityIconBox} ${styles.greenIconBg}`}>
                <Beef size={18} className="text-current" />
              </div>
              <div className={styles.activityContent}>
                <div className={styles.activityTitle}>New calf born: BRV-2024-0156</div>
                <div className={styles.activityTime}>2 hours ago</div>
              </div>
            </div>

            <div className={styles.activityItem}>
              <div className={`${styles.activityIconBox} ${styles.blueIconBg}`}>
                <Sprout size={18} className="text-current" />
              </div>
              <div className={styles.activityContent}>
                <div className={styles.activityTitle}>Irrigation completed in Maize Field A</div>
                <div className={styles.activityTime}>4 hours ago</div>
              </div>
            </div>

            <div className={styles.activityItem}>
              <div className={`${styles.activityIconBox} ${styles.purpleIconBg}`}>
                <Activity size={18} className="text-current" />
              </div>
              <div className={styles.activityContent}>
                <div className={styles.activityTitle}>Veterinary check for 5 cattle</div>
                <div className={styles.activityTime}>Yesterday</div>
              </div>
            </div>

            <div className={styles.activityItem}>
              <div className={`${styles.activityIconBox} ${styles.amberIconBg}`}>
                <Warehouse size={18} className="text-current" />
              </div>
              <div className={styles.activityContent}>
                <div className={styles.activityTitle}>Fertilizer applied in Pasture Field</div>
                <div className={styles.activityTime}>Yesterday</div>
              </div>
            </div>

            <div className={styles.activityItem}>
              <div className={`${styles.activityIconBox} ${styles.tealIconBg}`}>
                <MapPin size={18} className="text-current" />
              </div>
              <div className={styles.activityContent}>
                <div className={styles.activityTitle}>Soil GPS telemetry updated</div>
                <div className={styles.activityTime}>2 days ago</div>
              </div>
            </div>
          </div>
        </div>

        {/* Weather Forecast Card */}
        <div className={styles.sectionCard}>
          <div className={styles.cardHeader}>
            <h3 className={styles.cardTitle}>Weather Forecast</h3>
            <Link href="/weather" className={styles.viewLinkBtn}>View Full Forecast</Link>
          </div>
          <div className={styles.weatherLocation}>Nakuru, Kenya</div>

          <div className={styles.weatherHeroRow}>
            <div className={styles.weatherHeroLeft}>
              <div className={styles.weatherTempLarge}>24<span>°C</span></div>
              <div className={styles.weatherConditionText}>Partly Cloudy</div>
            </div>
            <div className={styles.weatherHeroIcon}>
              <CloudSun className="w-12 h-12 text-amber-500" />
            </div>
          </div>

          <div className={styles.weatherMetricsGrid}>
            <div className={styles.weatherMetricCell}>
              <span className={styles.weatherMetricLabel}>Humidity</span>
              <span className={styles.weatherMetricVal}>62%</span>
            </div>
            <div className={styles.weatherMetricCell}>
              <span className={styles.weatherMetricLabel}>Wind Speed</span>
              <span className={styles.weatherMetricVal}>12 km/h</span>
            </div>
            <div className={styles.weatherMetricCell}>
              <span className={styles.weatherMetricLabel}>Rain Probability</span>
              <span className={styles.weatherMetricVal}>20%</span>
            </div>
          </div>

          <div className={styles.forecastStrip}>
            <div className={styles.forecastDayCell}>
              <span className={styles.dayName}>Today</span>
              <CloudSun className="w-5 h-5 text-amber-500 my-1" />
              <span className={styles.dayTemp}>24° / 16°</span>
            </div>
            <div className={styles.forecastDayCell}>
              <span className={styles.dayName}>Wed</span>
              <CloudSun className="w-5 h-5 text-blue-500 my-1" />
              <span className={styles.dayTemp}>25° / 17°</span>
            </div>
            <div className={styles.forecastDayCell}>
              <span className={styles.dayName}>Thu</span>
              <CloudSun className="w-5 h-5 text-amber-500 my-1" />
              <span className={styles.dayTemp}>23° / 15°</span>
            </div>
            <div className={styles.forecastDayCell}>
              <span className={styles.dayName}>Fri</span>
              <CloudSun className="w-5 h-5 text-amber-500 my-1" />
              <span className={styles.dayTemp}>22° / 14°</span>
            </div>
            <div className={styles.forecastDayCell}>
              <span className={styles.dayName}>Sat</span>
              <CloudSun className="w-5 h-5 text-amber-500 my-1" />
              <span className={styles.dayTemp}>24° / 16°</span>
            </div>
          </div>
        </div>
      </div>

      {/* 4. BOTTOM 4-CARD GRID: LIVESTOCK, CROPS, TASKS, AI INSIGHTS */}
      <div className={styles.fourGrid}>
        {/* Livestock Summary Donut Chart */}
        <div className={styles.sectionCard}>
          <div className={styles.cardHeader}>
            <h3 className={styles.cardTitle}>Livestock Summary</h3>
            <Link href="/livestock" className={styles.viewLinkBtn}>View All</Link>
          </div>

          <div className={styles.donutRow}>
            <div className={styles.donutGraphic}>
              <svg width="120" height="120" viewBox="0 0 36 36">
                <circle cx="18" cy="18" r="14" fill="none" stroke="#f3f4f6" strokeWidth="4" />
                <circle cx="18" cy="18" r="14" fill="none" stroke="#22c55e" strokeWidth="4" strokeDasharray="43, 100" strokeDashoffset="0" />
                <circle cx="18" cy="18" r="14" fill="none" stroke="#3b82f6" strokeWidth="4" strokeDasharray="29, 100" strokeDashoffset="-43" />
                <circle cx="18" cy="18" r="14" fill="none" stroke="#f59e0b" strokeWidth="4" strokeDasharray="17, 100" strokeDashoffset="-72" />
                <circle cx="18" cy="18" r="14" fill="none" stroke="#a855f7" strokeWidth="4" strokeDasharray="7, 100" strokeDashoffset="-89" />
                <circle cx="18" cy="18" r="14" fill="none" stroke="#ef4444" strokeWidth="4" strokeDasharray="4, 100" strokeDashoffset="-96" />
                <text x="18" y="17" fontSize="8" fontWeight="800" textAnchor="middle" fill="var(--text-primary)">42</text>
                <text x="18" y="23" fontSize="4" textAnchor="middle" fill="var(--text-muted)">Total</text>
              </svg>
            </div>

            <div className={styles.donutLegend}>
              <div className={styles.donutLegendItem}>
                <span className={styles.dotGreen} />
                <span className={styles.itemLabel}>Dairy Cattle</span>
                <span className={styles.itemCount}>18 (43%)</span>
              </div>
              <div className={styles.donutLegendItem}>
                <span className={styles.dotBlue} />
                <span className={styles.itemLabel}>Beef Cattle</span>
                <span className={styles.itemCount}>12 (29%)</span>
              </div>
              <div className={styles.donutLegendItem}>
                <span className={styles.dotAmber} />
                <span className={styles.itemLabel}>Goats</span>
                <span className={styles.itemCount}>7 (17%)</span>
              </div>
              <div className={styles.donutLegendItem}>
                <span className={styles.dotPurple} />
                <span className={styles.itemLabel}>Sheep</span>
                <span className={styles.itemCount}>3 (7%)</span>
              </div>
              <div className={styles.donutLegendItem}>
                <span className={styles.dotRed} />
                <span className={styles.itemLabel}>Poultry</span>
                <span className={styles.itemCount}>2 (4%)</span>
              </div>
            </div>
          </div>
        </div>

        {/* Crop Performance Progress Bars */}
        <div className={styles.sectionCard}>
          <div className={styles.cardHeader}>
            <h3 className={styles.cardTitle}>Crop Performance</h3>
            <Link href="/crops" className={styles.viewLinkBtn}>View Report</Link>
          </div>

          <div className={styles.cropProgressList}>
            <div className={styles.cropProgressRow}>
              <div className={styles.cropInfo}>
                <span className={styles.cropName}>Maize</span>
                <span className={styles.cropPct}>85%</span>
              </div>
              <div className={styles.progressBarBg}>
                <div className={styles.progressBarFill} style={{ width: '85%', background: '#22c55e' }} />
              </div>
            </div>

            <div className={styles.cropProgressRow}>
              <div className={styles.cropInfo}>
                <span className={styles.cropName}>Beans</span>
                <span className={styles.cropPct}>72%</span>
              </div>
              <div className={styles.progressBarBg}>
                <div className={styles.progressBarFill} style={{ width: '72%', background: '#3b82f6' }} />
              </div>
            </div>

            <div className={styles.cropProgressRow}>
              <div className={styles.cropInfo}>
                <span className={styles.cropName}>Vegetables</span>
                <span className={styles.cropPct}>90%</span>
              </div>
              <div className={styles.progressBarBg}>
                <div className={styles.progressBarFill} style={{ width: '90%', background: '#10b981' }} />
              </div>
            </div>

            <div className={styles.cropProgressRow}>
              <div className={styles.cropInfo}>
                <span className={styles.cropName}>Sunflower</span>
                <span className={styles.cropPct}>65%</span>
              </div>
              <div className={styles.progressBarBg}>
                <div className={styles.progressBarFill} style={{ width: '65%', background: '#f59e0b' }} />
              </div>
            </div>

            <div className={styles.cropProgressRow}>
              <div className={styles.cropInfo}>
                <span className={styles.cropName}>Pasture</span>
                <span className={styles.cropPct}>88%</span>
              </div>
              <div className={styles.progressBarBg}>
                <div className={styles.progressBarFill} style={{ width: '88%', background: '#84cc16' }} />
              </div>
            </div>
          </div>
        </div>

        {/* Tasks & Reminders Checklist */}
        <div className={styles.sectionCard}>
          <div className={styles.cardHeader}>
            <h3 className={styles.cardTitle}>Tasks & Reminders</h3>
            <Link href="/tasks" className={styles.viewLinkBtn}>View Calendar</Link>
          </div>

          <div className={styles.tasksChecklist}>
            <div className={styles.taskCheckRow} onClick={() => toggleTask('task-1')}>
              <div className={`${styles.checkboxBox} ${completedTasks['task-1'] ? styles.checked : ''}`}>
                {completedTasks['task-1'] && <Check className="w-3.5 h-3.5 text-white" />}
              </div>
              <div className={styles.taskContent}>
                <span className={`${styles.taskText} ${completedTasks['task-1'] ? styles.taskDone : ''}`}>
                  Fertilizer application - Maize Field A
                </span>
                <span className={styles.taskDueTag}>Today</span>
              </div>
            </div>

            <div className={styles.taskCheckRow} onClick={() => toggleTask('task-2')}>
              <div className={`${styles.checkboxBox} ${completedTasks['task-2'] ? styles.checked : ''}`}>
                {completedTasks['task-2'] && <Check className="w-3.5 h-3.5 text-white" />}
              </div>
              <div className={styles.taskContent}>
                <span className={`${styles.taskText} ${completedTasks['task-2'] ? styles.taskDone : ''}`}>
                  Vaccination - 10 cattle
                </span>
                <span className={styles.taskDueTagMuted}>Tomorrow</span>
              </div>
            </div>

            <div className={styles.taskCheckRow} onClick={() => toggleTask('task-3')}>
              <div className={`${styles.checkboxBox} ${completedTasks['task-3'] ? styles.checked : ''}`}>
                {completedTasks['task-3'] && <Check className="w-3.5 h-3.5 text-white" />}
              </div>
              <div className={styles.taskContent}>
                <span className={`${styles.taskText} ${completedTasks['task-3'] ? styles.taskDone : ''}`}>
                  Irrigation maintenance
                </span>
                <span className={styles.taskDueTagMuted}>May 22, 2025</span>
              </div>
            </div>

            <div className={styles.taskCheckRow} onClick={() => toggleTask('task-4')}>
              <div className={`${styles.checkboxBox} ${completedTasks['task-4'] ? styles.checked : ''}`}>
                {completedTasks['task-4'] && <Check className="w-3.5 h-3.5 text-white" />}
              </div>
              <div className={styles.taskContent}>
                <span className={`${styles.taskText} ${completedTasks['task-4'] ? styles.taskDone : ''}`}>
                  Weed control - Vegetable Field
                </span>
                <span className={styles.taskDueTagMuted}>May 24, 2025</span>
              </div>
            </div>
          </div>
        </div>

        {/* AI Farm Insights */}
        <div className={styles.sectionCard}>
          <div className={styles.cardHeader}>
            <div className="flex items-center gap-2">
              <h3 className={styles.cardTitle}>AI Farm Insights</h3>
              <span className={styles.newBadge}>New</span>
            </div>
          </div>

          <p className={styles.aiDesc}>Based on current data and trends, here are our recommendations:</p>

          <div className={styles.aiRecommendations}>
            <div className={styles.aiRecItem}>
              <Sprout className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Increase irrigation in Maize Field A by 15%</span>
            </div>

            <div className={styles.aiRecItem}>
              <Calendar className="w-4 h-4 text-teal-600 shrink-0" />
              <span>Ideal time for planting beans: May 28 - June 5</span>
            </div>

            <div className={styles.aiRecItemAlert}>
              <Bell className="w-4 h-4 text-amber-600 shrink-0" />
              <span>Check for leaf rust in Maize Field B</span>
            </div>
          </div>

          <button className={styles.askAiBtn}>
            <Sparkles className="w-4 h-4 mr-2" />
            <span>Ask AI Assistant</span>
          </button>
        </div>
      </div>

      {/* 5. PRODUCTION TRENDS CHART */}
      <div className={styles.sectionCard}>
        <div className={styles.cardHeader}>
          <div>
            <h3 className={styles.cardTitle}>Production Trends</h3>
            <p className={styles.cardSubtitle}>Historical yields and operational volumes across seasons</p>
          </div>

          <div className={styles.chartControls}>
            <select className={styles.dateDropdown} defaultValue="6months">
              <option value="6months">Last 6 Months</option>
              <option value="year">This Year</option>
              <option value="season">Last Season</option>
            </select>
          </div>
        </div>

        <div className={styles.productionLegend}>
          <div className={styles.legendItem}><span className={styles.dotGreen} /> Crops (ton)</div>
          <div className={styles.legendItem}><span className={styles.dotBlue} /> Livestock (kg)</div>
          <div className={styles.legendItem}><span className={styles.dotPurple} /> Milk (L)</div>
        </div>

        <div className={styles.trendGraphGraphic}>
          <svg width="100%" height="160" viewBox="0 0 600 160" preserveAspectRatio="none">
            {/* Grid Lines */}
            <line x1="0" y1="20" x2="600" y2="20" stroke="#f3f4f6" strokeDasharray="4,4" />
            <line x1="0" y1="60" x2="600" y2="60" stroke="#f3f4f6" strokeDasharray="4,4" />
            <line x1="0" y1="100" x2="600" y2="100" stroke="#f3f4f6" strokeDasharray="4,4" />
            <line x1="0" y1="140" x2="600" y2="140" stroke="#f3f4f6" strokeDasharray="4,4" />

            {/* Line 1: Crops (Green) */}
            <path fill="none" stroke="#22c55e" strokeWidth="3" d="M 0 120 Q 100 80, 200 100 T 400 40 T 600 30" />
            {/* Line 2: Livestock (Blue) */}
            <path fill="none" stroke="#3b82f6" strokeWidth="3" d="M 0 130 Q 100 110, 200 90 T 400 70 T 600 50" />
            {/* Line 3: Milk (Purple) */}
            <path fill="none" stroke="#a855f7" strokeWidth="3" d="M 0 140 Q 100 120, 200 110 T 400 90 T 600 80" />
          </svg>

          <div className={styles.graphXAxis}>
            <span>Jan</span>
            <span>Feb</span>
            <span>Mar</span>
            <span>Apr</span>
            <span>May</span>
            <span>Jun</span>
          </div>
        </div>
      </div>
    </div>
  );
}
