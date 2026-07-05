'use client';

import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { Card, Button } from '@farmerp/ui';
import { formatCurrency, formatArea } from '@farmerp/utils';
import { 
  Sprout, Beef, Warehouse, Package, Settings, Users, 
  TrendingUp, CloudRain, Calendar, Bell, DollarSign, 
  HelpCircle, Sparkles, ChevronRight, X, ArrowRight, Play 
} from 'lucide-react';
import styles from './dashboard.module.css';

export default function DashboardPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [farm, setFarm] = useState<any>(null);
  const [summary, setSummary] = useState<any>(null);
  const [weather, setWeather] = useState<any>(null);

  // Onboarding & Tour State
  const [isOnboarded, setIsOnboarded] = useState(false);
  const [farmerName, setFarmerName] = useState('Farmer');
  const [primaryFocus, setPrimaryFocus] = useState('');
  const [showTour, setShowTour] = useState(false);
  const [tourStep, setTourStep] = useState(1);

  const tourSteps = [
    {
      title: 'Welcome to AgriFamm! 🌾',
      desc: 'Let\'s take a 1-minute quick tour of your new digital agricultural headquarters.',
      target: 'Dashboard cockpit'
    },
    {
      title: '1. Fields & Land Mapping 🗺️',
      desc: 'Use the Fields module to map locations, configure acreage, and link soil telemetry coordinates.',
      target: 'Farms & Fields'
    },
    {
      title: '2. Sowing & Crop Planners 🌱',
      desc: 'Track seed dispatch, growth duration, pest alerts, and forecast harvest yields.',
      target: 'Crops'
    },
    {
      title: '3. Livestock Registry & Tags 🐄',
      desc: 'Log tag IDs, vaccine dates, feed schedules, and track daily milk/egg volumes.',
      target: 'Livestock'
    },
    {
      title: '4. Storage Silos & Cold Rooms ❄️',
      desc: 'Monitor silo capacities, check grain moisture, and set cold store alerts to prevent loss.',
      target: 'Storage'
    },
    {
      title: '5. Inventory & Reorder Alerts 📦',
      desc: 'Keep counts of seeds, fertilizers, fuel, and parts with low-stock warnings.',
      target: 'Inventory'
    },
    {
      title: '6. Expense Audits & Profits 💰',
      desc: 'Map cash flow, catalog expenses by crop type, and prepare Profit & Loss reports.',
      target: 'Finance'
    },
    {
      title: '7. Analytical Audits 📊',
      desc: 'Generate farm yields, machinery fuel reports, and export CSV/PDF audits for banks.',
      target: 'Reports'
    },
    {
      title: '8. Global Settings ⚙️',
      desc: 'Switch currencies, default unit logs (acres/hectares), and invite workforce supervisors.',
      target: 'Settings'
    }
  ];

  useEffect(() => {
    async function loadDashboardData() {
      // Check onboarding state first
      const onboarded = localStorage.getItem('agrifamm_onboarded') === 'true';
      if (onboarded) {
        setIsOnboarded(true);
        setFarmerName(localStorage.getItem('agrifamm_farmer_name') || 'Farmer');
        
        const storedFarmName = localStorage.getItem('agrifamm_farm_name') || 'Valley Farm';
        const storedFarmSize = localStorage.getItem('agrifamm_farm_size') || '120 Hectares';
        const storedFarmType = localStorage.getItem('agrifamm_farm_type') || 'Mixed Farming';
        setPrimaryFocus(localStorage.getItem('agrifamm_primary_focus') || 'Maize and Livestock');

        // Configure Mock Dashboard data for Onboarded user fallback
        setFarm({
          name: storedFarmName,
          size: parseFloat(storedFarmSize) || 120,
          location: localStorage.getItem('agrifamm_location') || 'Rift Valley, Kenya',
          type: storedFarmType
        });

        setSummary({
          counts: {
            fields: 6,
            crops: 3,
            livestock: 42,
            workforce: 8
          },
          finance: {
            totalIncome: 14200,
            totalExpense: 5400,
            netProfit: 8800
          },
          inventory: {
            totalItemsCount: 3,
            categories: {
              'Seeds': 1200,
              'Fertilizers': 850,
              'Animal Feed': 2400
            }
          }
        });

        setWeather({
          current: {
            temp: 24,
            condition: 'Sunny',
            humidity: 62,
            windSpeed: 12,
            uvIndex: 7
          }
        });

        // Trigger tour if not completed
        const tourDone = localStorage.getItem('agrifamm_tour_completed') === 'true';
        if (!tourDone) {
          setShowTour(true);
        }
        
        setLoading(false);
        return;
      }

      // Normal flow if not onboarding
      try {
        const farms = await api.get<any[]>('farms');
        if (farms && farms.length > 0) {
          const activeFarm = farms[0];
          setFarm(activeFarm);

          const reportSummary = await api.get<any>(`reports/summary?farmId=${activeFarm.id}`);
          setSummary(reportSummary);

          const weatherData = await api.get<any>(`weather?location=${encodeURIComponent(activeFarm.location)}`);
          setWeather(weatherData);
        } else {
          setError('No farms found. Please create a farm first.');
        }
      } catch (err: any) {
        console.error(err);
        setError('Failed to load dashboard data. Please make sure the backend server is running.');
      } finally {
        setLoading(false);
      }
    }

    loadDashboardData();
  }, []);

  const handleNextTourStep = () => {
    if (tourStep < tourSteps.length) {
      setStepStyle(tourStep + 1);
    } else {
      closeTour();
    }
  };

  const setStepStyle = (nextStep: number) => {
    setTourStep(nextStep);
  };

  const closeTour = () => {
    setShowTour(false);
    localStorage.setItem('agrifamm_tour_completed', 'true');
  };

  if (loading) {
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.spinner} />
        <p>Loading your farm dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.errorContainer}>
        <Card className={styles.errorCard}>
          <h2>Dashboard Error</h2>
          <p>{error}</p>
          <Button onClick={() => window.location.reload()}>Retry</Button>
        </Card>
      </div>
    );
  }

  const { counts, finance, inventory } = summary;

  return (
    <div className={styles.dashboard}>
      {/* 1. PERSONALIZED WELCOME BANNER */}
      {isOnboarded && (
        <Card className={styles.welcomeBanner}>
          <div className={styles.welcomeLeft}>
            <div className={styles.welcomeIconBox}>
              <Sparkles className="w-6 h-6 text-emerald-600" />
            </div>
            <div>
              <h2 className={styles.welcomeTitle}>Welcome to AgriFamm, {farmerName}!</h2>
              <p className={styles.welcomeDesc}>
                Your farm <strong>{farm.name}</strong> is fully set up. You are tracking <strong>{farm.size} Hectares</strong> focused on <strong>{primaryFocus}</strong>.
              </p>
            </div>
          </div>
          <div className={styles.welcomeRight}>
            <button 
              type="button" 
              onClick={() => {
                setTourStep(1);
                setShowTour(true);
              }} 
              className={styles.tourBtn}
            >
              <Play className="w-4 h-4 mr-2 fill-emerald-600 text-emerald-600" />
              <span>Restart Tour</span>
            </button>
          </div>
        </Card>
      )}

      {/* Header Info */}
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>{farm?.name || 'Green Valley Farm'}</h1>
          <p className={styles.subtitle}>Overview and active operational statistics</p>
        </div>
        <div className={styles.sizeBadge}>
          {formatArea(farm?.size || 120, 'ha')} Total Land
        </div>
      </header>

      {/* Grid: 4 Metric Cards */}
      <div className={styles.metricsGrid}>
        <Card className={styles.metricCard}>
          <div className={styles.metricIcon}>
            <Warehouse className="w-5 h-5" />
          </div>
          <div>
            <div className={styles.metricValue}>{counts.fields}</div>
            <div className={styles.metricLabel}>Total Fields</div>
          </div>
        </Card>

        <Card className={styles.metricCard}>
          <div className={styles.metricIcon}>
            <Sprout className="w-5 h-5" />
          </div>
          <div>
            <div className={styles.metricValue}>{counts.crops}</div>
            <div className={styles.metricLabel}>Planted Crops</div>
          </div>
        </Card>

        <Card className={styles.metricCard}>
          <div className={styles.metricIcon}>
            <Beef className="w-5 h-5" />
          </div>
          <div>
            <div className={styles.metricValue}>{counts.livestock}</div>
            <div className={styles.metricLabel}>Registered Livestock</div>
          </div>
        </Card>

        <Card className={styles.metricCard}>
          <div className={styles.metricIcon}>
            <Users className="w-5 h-5" />
          </div>
          <div>
            <div className={styles.metricValue}>{counts.workforce}</div>
            <div className={styles.metricLabel}>Active Workforce</div>
          </div>
        </Card>
      </div>

      {/* Main Section */}
      <div className={styles.mainGrid}>
        {/* Finance card */}
        <Card className={styles.financeCard}>
          <h2 className={styles.cardTitle}>Financial Summary</h2>
          <div className={styles.cashflowRow}>
            <div className={styles.cashflowItem}>
              <span className={styles.cashLabel}>Total Income</span>
              <span className={`${styles.cashValue} ${styles.income}`}>{formatCurrency(finance.totalIncome)}</span>
            </div>
            <div className={styles.cashflowItem}>
              <span className={styles.cashLabel}>Total Expenses</span>
              <span className={`${styles.cashValue} ${styles.expense}`}>{formatCurrency(finance.totalExpense)}</span>
            </div>
            <div className={styles.cashflowItem}>
              <span className={styles.cashLabel}>Net Profit</span>
              <span className={`${styles.cashValue} ${finance.netProfit >= 0 ? styles.income : styles.expense}`}>
                {formatCurrency(finance.netProfit)}
              </span>
            </div>
          </div>

          <div className={styles.chartContainer}>
            <div className={styles.chartLabel}>Cash Flow Allocation</div>
            <div className={styles.progressBar}>
              {finance.totalIncome + finance.totalExpense > 0 ? (
                <>
                  <div
                    className={styles.progressIncome}
                    style={{ width: `${(finance.totalIncome / (finance.totalIncome + finance.totalExpense)) * 100}%` }}
                    title="Income proportion"
                  />
                  <div
                    className={styles.progressExpense}
                    style={{ width: `${(finance.totalExpense / (finance.totalIncome + finance.totalExpense)) * 100}%` }}
                    title="Expense proportion"
                  />
                </>
              ) : (
                <div className={styles.progressEmpty} style={{ width: '100%' }}>No transactions logged</div>
              )}
            </div>
            <div className={styles.chartLegend}>
              <div className={styles.legendItem}><span className={styles.legendDotIncome} /> Income</div>
              <div className={styles.legendItem}><span className={styles.legendDotExpense} /> Expense</div>
            </div>
          </div>
        </Card>

        {/* Micro-Climate Weather */}
        {weather && (
          <Card className={styles.weatherCard}>
            <h2 className={styles.cardTitle}>Farm Microclimate</h2>
            <div className={styles.weatherBody}>
              <div className={styles.weatherHero}>
                <div className={styles.weatherConditionIcon}>
                  <CloudRain className="w-12 h-12 text-emerald-600" />
                </div>
                <div className={styles.weatherTemp}>
                  {weather.current.temp}<span>°C</span>
                </div>
              </div>
              <div className={styles.weatherCondition}>{weather.current.condition}</div>
            </div>

            <div className={styles.weatherDetails}>
              <div className={styles.weatherDetailItem}>
                <span className={styles.weatherDetailLabel}>Humidity</span>
                <span className={styles.weatherDetailValue}>{weather.current.humidity}%</span>
              </div>
              <div className={styles.weatherDetailItem}>
                <span className={styles.weatherDetailLabel}>Wind Speed</span>
                <span className={styles.weatherDetailValue}>{weather.current.windSpeed} km/h</span>
              </div>
              <div className={styles.weatherDetailItem}>
                <span className={styles.weatherDetailLabel}>UV Index</span>
                <span className={styles.weatherDetailValue}>{weather.current.uvIndex} / 10</span>
              </div>
            </div>
          </Card>
        )}
      </div>

      {/* Inventory Status Card */}
      <Card className={styles.inventoryCard}>
        <h2 className={styles.cardTitle}>Inventory Levels</h2>
        <div className={styles.inventoryList}>
          {inventory.totalItemsCount === 0 ? (
            <div className={styles.emptyInventory}>No inventory items logged</div>
          ) : (
            Object.entries(inventory.categories).map(([category, qty]: [string, any]) => (
              <div key={category} className={styles.inventoryItem}>
                <div className={styles.inventoryInfo}>
                  <span className={styles.inventoryCategory}>{category}</span>
                  <span className={styles.inventoryQty}>{qty} units</span>
                </div>
                <div className={styles.inventoryBar}>
                  <div
                    className={styles.inventoryFill}
                    style={{ width: `${Math.min((qty / 10000) * 100, 100)}%` }}
                  />
                </div>
              </div>
            ))
          )}
        </div>
      </Card>

      {/* WIZARD ONBOARDING TOUR MODAL OVERLAY */}
      {showTour && (
        <div className={styles.tourOverlay}>
          <div className={styles.tourModal}>
            <div className={styles.tourHeader}>
              <div className={styles.tourBadge}>
                <span>Step {tourStep} of {tourSteps.length}</span>
              </div>
              <button 
                type="button" 
                onClick={closeTour} 
                className={styles.tourCloseBtn}
                aria-label="Skip tour"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className={styles.tourBody}>
              <h3 className={styles.tourTitle}>{tourSteps[tourStep - 1].title}</h3>
              <p className={styles.tourDesc}>{tourSteps[tourStep - 1].desc}</p>
              
              {tourSteps[tourStep - 1].target && (
                <div className={styles.tourFocusArea}>
                  <span>Focus Module:</span>
                  <strong>{tourSteps[tourStep - 1].target}</strong>
                </div>
              )}
            </div>

            <div className={styles.tourFooter}>
              <button type="button" onClick={closeTour} className={styles.tourSkipBtn}>
                Skip Tour
              </button>
              <button 
                type="button" 
                onClick={handleNextTourStep} 
                className={styles.tourNextBtn}
              >
                <span>{tourStep === tourSteps.length ? 'Finish Tour' : 'Next Step'}</span>
                <ChevronRight className="w-4 h-4 ml-1" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
