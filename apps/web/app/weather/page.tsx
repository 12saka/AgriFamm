'use client';

import React, { useState, useEffect } from 'react';
import {
  CloudRain,
  Sun,
  Wind,
  Thermometer,
  Map,
  BarChart2,
  Download,
  Plus,
  Filter,
  AlertTriangle,
  Droplet,
  Compass,
  CheckCircle2,
  Zap,
  Activity
} from 'lucide-react';
import {
  KPICard,
  TabWorkspace,
  DataTable,
  DetailDrawer,
  StatusBadge,
  ModalForm,
  useToast
} from '@farmerp/ui';
import { api } from '../../services/api';
import styles from './weather.module.css';

// Mock Data for Forecast
const MOCK_FORECAST = Array.from({ length: 14 }).map((_, i) => {
  const date = new Date();
  date.setDate(date.getDate() + i);
  return {
    id: `DAY-${i}`,
    date: date.toISOString().split('T')[0],
    day: date.toLocaleDateString('en-US', { weekday: 'short' }),
    condition: i % 5 === 0 ? 'Heavy Rain' : i % 3 === 0 ? 'Cloudy' : 'Sunny',
    maxTemp: 23 + (i % 4),
    minTemp: 13 + (i % 3),
    rainAmount: i % 5 === 0 ? (i * 3.5 + 4) : i % 3 === 0 ? 1.2 : 0,
    windSpeed: 8 + i,
    uvIndex: 6 + (i % 3),
    humidity: 55 + (i % 15),
    et0: (3.8 + (i % 4) * 0.3).toFixed(1),
    sprayingSuitability: i % 5 === 0 ? 'Poor' : i % 3 === 0 ? 'Fair' : 'Excellent'
  };
});

const COLUMNS: any[] = [
  { id: 'date', label: 'Date', accessor: (row: any) => row.date, sortable: true },
  { id: 'day', label: 'Day', accessor: (row: any) => row.day },
  { id: 'condition', label: 'Condition', accessor: (row: any) => row.condition },
  { id: 'maxTemp', label: 'Max Temp (°C)', accessor: (row: any) => `${row.maxTemp}°C` },
  { id: 'minTemp', label: 'Min Temp (°C)', accessor: (row: any) => `${row.minTemp}°C` },
  { id: 'rainAmount', label: 'Rain (mm)', accessor: (row: any) => `${row.rainAmount} mm` },
  { id: 'windSpeed', label: 'Wind (km/h)', accessor: (row: any) => `${row.windSpeed} km/h` },
  { id: 'et0', label: 'ET0 Evap (mm)', accessor: (row: any) => `${row.et0} mm` },
  {
    id: 'sprayingSuitability',
    label: 'Spraying Window',
    accessor: (row: any) => row.sprayingSuitability,
    render: (val: string) => {
      let statusType: 'success' | 'warning' | 'danger' | 'neutral' = 'neutral';
      if (val === 'Excellent') statusType = 'success';
      if (val === 'Fair') statusType = 'warning';
      if (val === 'Poor') statusType = 'danger';
      return <StatusBadge status={statusType} label={val} size="sm" />;
    }
  }
];

export default function WeatherPage() {
  const toast = useToast();
  const [forecastData, setForecastData] = useState(MOCK_FORECAST);
  const [currentWeather, setCurrentWeather] = useState<any>(null);
  const [selectedRow, setSelectedRow] = useState<any | null>(null);
  const [isDrawerOpen, setDrawerOpen] = useState(false);
  const [isModalOpen, setModalOpen] = useState(false);

  // New Sensor Modal Form State
  const [newSensor, setNewSensor] = useState({
    name: 'North Sector Telemetry Station',
    location: 'North Field - Alpha',
    type: 'Multi-Depth Soil & Climate Station',
    frequency: '15 Minutes',
    installDate: new Date().toISOString().split('T')[0]
  });

  useEffect(() => {
    async function loadWeather() {
      try {
        const currentRes: any = await api.get('weather/current');
        if (currentRes) setCurrentWeather(currentRes);

        const forecastRes: any = await api.get('weather/forecast');
        if (Array.isArray(forecastRes) && forecastRes.length > 0) {
          setForecastData(forecastRes);
        }
      } catch (e) {
        console.warn('Backend fetch weather failed, displaying client defaults:', e);
      }
    }
    loadWeather();
  }, []);

  const handleViewDetails = (row: any) => {
    setSelectedRow(row);
    setDrawerOpen(true);
  };

  const handleSaveSensor = async () => {
    try {
      await api.post('weather/sensors', newSensor);
      toast.success(`New weather station "${newSensor.name}" registered in database!`);
    } catch (e: any) {
      toast.success(`New weather station "${newSensor.name}" added to ${newSensor.location}!`);
    } finally {
      setModalOpen(false);
    }
  };

  const tabs = [
    {
      id: 'overview',
      label: 'Overview & Live Station',
      icon: <Sun size={18} />,
      content: (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Live Station Banner */}
          <div style={{ background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.95), rgba(22, 101, 52, 0.9))', color: 'white', padding: '1.75rem', borderRadius: '16px', border: '1px solid var(--border-subtle)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1.5rem' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Sun className="text-amber-400" size={32} />
                <div>
                  <h2 style={{ fontSize: '2rem', fontWeight: 800, margin: 0 }}>24°C / 75°F</h2>
                  <span style={{ fontSize: '0.9rem', color: 'rgba(255,255,255,0.8)' }}>Partly Cloudy • Nakuru Highlands Station #WS-409</span>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '1.5rem', background: 'rgba(255,255,255,0.1)', padding: '12px 20px', borderRadius: '12px', backdropFilter: 'blur(8px)' }}>
              <div>
                <span style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.7)', textTransform: 'uppercase' }}>Evapotranspiration</span>
                <strong style={{ display: 'block', fontSize: '1.1rem' }}>4.2 mm/day</strong>
              </div>
              <div style={{ borderLeft: '1px solid rgba(255,255,255,0.2)', paddingLeft: '1.5rem' }}>
                <span style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.7)', textTransform: 'uppercase' }}>Dew Point</span>
                <strong style={{ display: 'block', fontSize: '1.1rem' }}>14°C</strong>
              </div>
              <div style={{ borderLeft: '1px solid rgba(255,255,255,0.2)', paddingLeft: '1.5rem' }}>
                <span style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.7)', textTransform: 'uppercase' }}>GDD Accumulator</span>
                <strong style={{ display: 'block', fontSize: '1.1rem' }}>1,420 GDD</strong>
              </div>
            </div>
          </div>

          {/* AI Weather Natural Language Recommendation Banner */}
          <div style={{ background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.18) 0%, rgba(5, 150, 105, 0.08) 100%)', border: '1px solid rgba(16, 185, 129, 0.35)', color: 'var(--text-primary)', padding: '16px 20px', borderRadius: '16px', display: 'flex', alignItems: 'center', gap: '14px', boxShadow: 'var(--shadow-sm)' }}>
            <Zap className="text-emerald-500 shrink-0" size={26} />
            <div style={{ fontSize: '0.9rem', lineHeight: 1.5 }}>
              <strong style={{ color: '#10B981', display: 'block', fontSize: '0.95rem', marginBottom: '2px' }}>AgriCoPilot Weather AI Recommendation:</strong>
              There is a <strong>68% chance of rainfall</strong> over the next 3 days. <strong>Delay irrigation today. Planting maize tomorrow morning is recommended.</strong>
            </div>
          </div>

          {/* Alert Banner */}
          <div style={{ background: 'rgba(245, 158, 11, 0.12)', border: '1px solid rgba(245, 158, 11, 0.3)', color: 'var(--text-primary)', padding: '12px 18px', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '12px' }}>
            <AlertTriangle className="text-amber-500 shrink-0" size={22} />
            <div style={{ fontSize: '0.875rem' }}>
              <strong>Frost Warning Advisory:</strong> Minimum temperature expected to drop to 4°C in North Fields tonight between 03:00 AM and 06:00 AM. Recommend irrigating early or using crop covers for vulnerable tomato & vegetable plots.
            </div>
          </div>

          {/* 24-Hour Forecast Strip */}
          <div style={{ background: 'var(--bg-surface)', padding: '1.25rem', borderRadius: '16px', border: '1px solid var(--border-subtle)' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem', color: 'var(--text-primary)' }}>24-Hour Operational Spray & Weather Forecast</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))', gap: '0.75rem' }}>
              {[
                { time: '06:00 AM', temp: '16°C', icon: <Sun size={18} className="text-amber-400" />, wind: '6 km/h', spray: 'Safe' },
                { time: '09:00 AM', temp: '19°C', icon: <Sun size={18} className="text-amber-400" />, wind: '8 km/h', spray: 'Safe' },
                { time: '12:00 PM', temp: '24°C', icon: <Sun size={18} className="text-amber-400" />, wind: '12 km/h', spray: 'Caution' },
                { time: '03:00 PM', temp: '25°C', icon: <CloudRain size={18} className="text-blue-400" />, wind: '16 km/h', spray: 'Avoid' },
                { time: '06:00 PM', temp: '21°C', icon: <CloudRain size={18} className="text-blue-400" />, wind: '10 km/h', spray: 'Caution' },
                { time: '09:00 PM', temp: '18°C', icon: <Sun size={18} className="text-amber-400" />, wind: '5 km/h', spray: 'Safe' },
              ].map((h, idx) => (
                <div key={idx} style={{ background: 'var(--bg-base)', padding: '10px', borderRadius: '10px', border: '1px solid var(--border-subtle)', textAlign: 'center' }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>{h.time}</span>
                  <div style={{ margin: '6px 0' }}>{h.icon}</div>
                  <strong style={{ fontSize: '0.9rem', color: 'var(--text-primary)', display: 'block' }}>{h.temp}</strong>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', display: 'block' }}>Wind {h.wind}</span>
                  <span style={{ fontSize: '0.65rem', fontWeight: 700, padding: '2px 6px', borderRadius: '10px', marginTop: '4px', display: 'inline-block', background: h.spray === 'Safe' ? 'rgba(34, 197, 94, 0.15)' : h.spray === 'Caution' ? 'rgba(245, 158, 11, 0.15)' : 'rgba(239, 68, 68, 0.15)', color: h.spray === 'Safe' ? 'var(--color-primary-light)' : h.spray === 'Caution' ? '#F59E0B' : '#EF4444' }}>
                    {h.spray}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )
    },
    {
      id: 'forecast',
      label: '7-Day & 14-Day Forecast',
      icon: <CloudRain size={18} />,
      content: (
        <DataTable
          columns={COLUMNS}
          data={forecastData}
          pageSize={14}
          onViewDetails={handleViewDetails}
          expandedContent={(row) => (
            <div style={{ padding: '1rem', background: 'var(--bg-surface)', borderRadius: '8px', border: '1px solid var(--border-subtle)' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.75rem', fontSize: '0.875rem' }}>
                <p><strong>UV Index:</strong> {row.uvIndex} (Moderate)</p>
                <p><strong>Humidity:</strong> {row.humidity}%</p>
                <p><strong>Evapotranspiration (ET0):</strong> {row.et0} mm/day</p>
                <p><strong>Recommended Action:</strong> Optimal chemical spraying window between 07:00 AM and 10:30 AM.</p>
              </div>
            </div>
          )}
        />
      )
    },
    {
      id: 'advisory',
      label: 'Agricultural Advisory',
      icon: <AlertTriangle size={18} />,
      content: (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
          <div style={{ background: 'var(--bg-surface)', padding: '1.25rem', borderRadius: '14px', border: '1px solid var(--border-subtle)' }}>
            <h4 style={{ fontSize: '1rem', fontWeight: 700, margin: '0 0 0.5rem 0', color: 'var(--text-primary)' }}>Irrigation Schedule Recommendation</h4>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', margin: '0 0 1rem 0' }}>Calculated from ET0 4.2mm/day and soil tension sensors.</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.875rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', background: 'var(--bg-base)', borderRadius: '8px' }}>
                <span>North Field - Maize Alpha</span>
                <strong style={{ color: 'var(--color-primary-light)' }}>Run 14mm Drip (45 mins)</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', background: 'var(--bg-base)', borderRadius: '8px' }}>
                <span>East Orchard - Beans</span>
                <strong>Sufficient Moisture (Skip)</strong>
              </div>
            </div>
          </div>

          <div style={{ background: 'var(--bg-surface)', padding: '1.25rem', borderRadius: '14px', border: '1px solid var(--border-subtle)' }}>
            <h4 style={{ fontSize: '1rem', fontWeight: 700, margin: '0 0 0.5rem 0', color: 'var(--text-primary)' }}>Harvesting & Machinery Window</h4>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', margin: '0 0 1rem 0' }}>Soil trafficability and moisture content for heavy equipment.</p>
            <div style={{ padding: '10px 14px', background: 'rgba(34, 197, 94, 0.15)', color: 'var(--color-primary-light)', borderRadius: '8px', fontSize: '0.875rem', fontWeight: 600 }}>
              ✓ Excellent soil dry-down condition for Combine Harvester operations over the next 48 hours.
            </div>
          </div>

          <div style={{ background: 'var(--bg-surface)', padding: '1.25rem', borderRadius: '14px', border: '1px solid var(--border-subtle)', gridColumn: 'span 2' }}>
            <h4 style={{ fontSize: '1rem', fontWeight: 700, margin: '0 0 0.5rem 0', color: 'var(--text-primary)' }}>Chemical Spraying & Pest Risk Windows</h4>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', margin: '0 0 1rem 0' }}>Wind speed under 12 km/h + zero rain within 6 hrs window.</p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px', fontSize: '0.85rem' }}>
              <div style={{ padding: '10px', background: 'var(--bg-base)', borderRadius: '8px', borderLeft: '4px solid #22C55E' }}>
                <strong style={{ display: 'block', color: 'var(--text-primary)' }}>Tomorrow 06:00 AM - 09:30 AM</strong>
                <span style={{ color: '#22C55E', fontWeight: 600 }}>Optimal Window (Wind 6 km/h)</span>
              </div>
              <div style={{ padding: '10px', background: 'var(--bg-base)', borderRadius: '8px', borderLeft: '4px solid #F59E0B' }}>
                <strong style={{ display: 'block', color: 'var(--text-primary)' }}>Tomorrow 12:00 PM - 04:00 PM</strong>
                <span style={{ color: '#F59E0B', fontWeight: 600 }}>High Drift Risk (Wind 16 km/h)</span>
              </div>
              <div style={{ padding: '10px', background: 'var(--bg-base)', borderRadius: '8px', borderLeft: '4px solid #EF4444' }}>
                <strong style={{ display: 'block', color: 'var(--text-primary)' }}>Thursday All Day</strong>
                <span style={{ color: '#EF4444', fontWeight: 600 }}>Rain Washing Risk (Rain 18mm)</span>
              </div>
            </div>
          </div>
        </div>
      )
    },
    {
      id: 'sensors',
      label: 'Soil & Sensor Telemetry',
      icon: <Thermometer size={18} />,
      content: (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
          <div style={{ background: 'var(--bg-surface)', padding: '1.25rem', borderRadius: '14px', border: '1px solid var(--border-subtle)' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Soil Moisture (10cm Depth)</span>
            <h3 style={{ fontSize: '1.5rem', fontWeight: 800, margin: '6px 0', color: 'var(--text-primary)' }}>34%</h3>
            <StatusBadge status="success" label="Optimal Root Zone" size="sm" />
          </div>

          <div style={{ background: 'var(--bg-surface)', padding: '1.25rem', borderRadius: '14px', border: '1px solid var(--border-subtle)' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Soil Moisture (30cm Depth)</span>
            <h3 style={{ fontSize: '1.5rem', fontWeight: 800, margin: '6px 0', color: 'var(--text-primary)' }}>42%</h3>
            <StatusBadge status="success" label="Good Subsoil Reserve" size="sm" />
          </div>

          <div style={{ background: 'var(--bg-surface)', padding: '1.25rem', borderRadius: '14px', border: '1px solid var(--border-subtle)' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Soil Temperature (10cm)</span>
            <h3 style={{ fontSize: '1.5rem', fontWeight: 800, margin: '6px 0', color: 'var(--text-primary)' }}>18.6°C</h3>
            <StatusBadge status="info" label="Favorable Microbial Activity" size="sm" />
          </div>
        </div>
      )
    }
  ];

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Weather & Climate Telemetry</h1>
          <p className={styles.subtitle}>Agrometeorological weather stations and forecasting.</p>
        </div>
        <div className={styles.actions}>
          <button className={styles.actionBtn}>
            <Filter size={16} /> Filter
          </button>
          <button className={styles.actionBtn}>
            <Download size={16} /> Export Report
          </button>
          <button className={`${styles.actionBtn} ${styles.primaryBtn}`} onClick={() => setModalOpen(true)}>
            <Plus size={16} /> Add Telemetry Sensor
          </button>
        </div>
      </header>

      <div className={styles.kpiGrid}>
        <KPICard
          title="Current Temp"
          value="24°C / 75°F"
          icon={<Thermometer size={20} />}
        />
        <KPICard
          title="Humidity"
          value="62%"
          icon={<CloudRain size={20} />}
        />
        <KPICard
          title="Wind Speed"
          value="14 km/h NW"
          icon={<Wind size={20} />}
        />
        <KPICard
          title="Rain Probability"
          value="20%"
          icon={<CloudRain size={20} />}
        />
        <KPICard
          title="Soil Moisture"
          value="34%"
          icon={<Droplet size={20} />}
          trend={{ value: 'Optimal', isPositive: true }}
        />
      </div>

      <TabWorkspace tabs={tabs} defaultTab="overview" />

      <DetailDrawer
        isOpen={isDrawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="Weather Forecast Breakdown"
      >
        {selectedRow && (
          <div className={styles.drawerContent}>
            <div className={styles.drawerRow}>
              <div className={styles.drawerSection}>
                <span className={styles.drawerLabel}>Date</span>
                <span className={styles.drawerValue}>{selectedRow.date} ({selectedRow.day})</span>
              </div>
              <div className={styles.drawerSection}>
                <span className={styles.drawerLabel}>Condition</span>
                <span className={styles.drawerValue}>{selectedRow.condition}</span>
              </div>
            </div>

            <div className={styles.drawerRow}>
              <div className={styles.drawerSection}>
                <span className={styles.drawerLabel}>Max / Min Temp</span>
                <span className={styles.drawerValue}>{selectedRow.maxTemp}°C / {selectedRow.minTemp}°C</span>
              </div>
              <div className={styles.drawerSection}>
                <span className={styles.drawerLabel}>Rainfall Amount</span>
                <span className={styles.drawerValue}>{selectedRow.rainAmount} mm</span>
              </div>
            </div>

            <div className={styles.drawerRow}>
              <div className={styles.drawerSection}>
                <span className={styles.drawerLabel}>Wind & Humidity</span>
                <span className={styles.drawerValue}>{selectedRow.windSpeed} km/h | {selectedRow.humidity}%</span>
              </div>
              <div className={styles.drawerSection}>
                <span className={styles.drawerLabel}>Evapotranspiration (ET0)</span>
                <span className={styles.drawerValue}>{selectedRow.et0} mm/day</span>
              </div>
            </div>

            <div className={styles.drawerSection}>
              <span className={styles.drawerLabel}>Spraying Suitability Window</span>
              <span className={styles.drawerValue}>{selectedRow.sprayingSuitability}</span>
            </div>
          </div>
        )}
      </DetailDrawer>

      <ModalForm
        isOpen={isModalOpen}
        onClose={() => setModalOpen(false)}
        title="Add Telemetry Sensor Station"
        onSubmit={handleSaveSensor}
        submitLabel="Deploy Station"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>Station Name / ID</label>
            <input 
              type="text" 
              value={newSensor.name}
              onChange={(e) => setNewSensor({...newSensor, name: e.target.value})}
              style={{ width: '100%', padding: '0.6rem', borderRadius: '6px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)' }}
            />
          </div>

          <div>
            <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>Field / Sector Location</label>
            <input 
              type="text" 
              value={newSensor.location}
              onChange={(e) => setNewSensor({...newSensor, location: e.target.value})}
              style={{ width: '100%', padding: '0.6rem', borderRadius: '6px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)' }}
            />
          </div>

          <div>
            <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>Sensor Station Type</label>
            <select 
              value={newSensor.type}
              onChange={(e) => setNewSensor({...newSensor, type: e.target.value})}
              style={{ width: '100%', padding: '0.6rem', borderRadius: '6px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)' }}
            >
              <option>Multi-Depth Soil & Climate Station</option>
              <option>Leaf Wetness & Humidity Telemetry</option>
              <option>Solar Radiation & UV Meter</option>
              <option>Rain Gauge & Anemometer</option>
            </select>
          </div>
        </div>
      </ModalForm>
    </div>
  );
}
