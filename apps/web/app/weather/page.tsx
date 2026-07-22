'use client';

import React, { useState } from 'react';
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
  AlertTriangle
} from 'lucide-react';
import {
  KPICard,
  TabWorkspace,
  DataTable,
  DetailDrawer,
  StatusBadge,
  ModalForm
} from '@farmerp/ui';
import styles from './weather.module.css';

// Mock Data for Forecast
const MOCK_FORECAST = Array.from({ length: 14 }).map((_, i) => {
  const date = new Date();
  date.setDate(date.getDate() + i);
  return {
    id: `DAY-${i}`,
    date: date.toLocaleDateString(),
    day: date.toLocaleDateString('en-US', { weekday: 'short' }),
    condition: i % 4 === 0 ? 'Rainy' : i % 3 === 0 ? 'Cloudy' : 'Sunny',
    maxTemp: 22 + (i % 5),
    minTemp: 12 + (i % 4),
    rainAmount: i % 4 === 0 ? (i * 2 + 1) : 0,
    windSpeed: 10 + i,
    uvIndex: 5 + (i % 4),
    humidity: 50 + (i % 20),
    sprayingSuitability: i % 4 === 0 ? 'Poor' : i % 3 === 0 ? 'Fair' : 'Excellent'
  };
});

const COLUMNS = [
  { key: 'date', label: 'Date' },
  { key: 'day', label: 'Day' },
  { key: 'condition', label: 'Condition' },
  { key: 'maxTemp', label: 'Max Temp (°C)' },
  { key: 'minTemp', label: 'Min Temp (°C)' },
  { key: 'rainAmount', label: 'Rain (mm)' },
  { key: 'windSpeed', label: 'Wind (km/h)' },
  {
    key: 'sprayingSuitability',
    label: 'Spraying Suitability',
    render: (val: string) => {
      let statusType: 'success' | 'warning' | 'error' | 'default' = 'default';
      if (val === 'Excellent') statusType = 'success';
      if (val === 'Fair') statusType = 'warning';
      if (val === 'Poor') statusType = 'error';
      return <StatusBadge status={statusType} label={val} size="sm" />;
    }
  }
];

export default function WeatherPage() {
  const [selectedRow, setSelectedRow] = useState<any | null>(null);
  const [isDrawerOpen, setDrawerOpen] = useState(false);
  const [isModalOpen, setModalOpen] = useState(false);

  const handleViewDetails = (row: any) => {
    setSelectedRow(row);
    setDrawerOpen(true);
  };

  const tabs = [
    {
      id: 'overview',
      label: 'Overview & Live Station',
      icon: <Sun size={18} />,
      content: (
        <div style={{ padding: '1rem' }}>
          <div className={styles.heroGraphic}>
            Current Conditions: Partly Cloudy, 24°C
          </div>
          <div className={styles.weatherAlert}>
            <AlertTriangle size={20} /> Frost Warning for North Fields tonight.
          </div>
          <div style={{ marginTop: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            24-hour hourly forecast strip here.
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
          data={MOCK_FORECAST}
          pageSize={14}
          onViewDetails={handleViewDetails}
          expandedContent={(row) => (
            <div style={{ padding: '1rem', background: 'var(--bg-surface)' }}>
              <p><strong>UV Index:</strong> {row.uvIndex}</p>
              <p><strong>Humidity:</strong> {row.humidity}%</p>
              <p><strong>Detailed Notes:</strong> Expected optimal conditions for field operations between 10 AM and 2 PM.</p>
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
        <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          Field-specific recommendations (Best Irrigation Windows, Optimal Chemical Spraying Hours).
        </div>
      )
    },
    {
      id: 'sensors',
      label: 'Soil & Sensor Telemetry',
      icon: <Thermometer size={18} />,
      content: (
        <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          Multi-depth soil moisture sensors, growing degree days (GDD) accumulator chart.
        </div>
      )
    },
    {
      id: 'historical',
      label: 'Historical Climate',
      icon: <BarChart2 size={18} />,
      content: (
        <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          Monthly rainfall comparison vs 10-year historical average chart, drought severity index.
        </div>
      )
    },
    {
      id: 'map',
      label: 'Satellite Weather Map',
      icon: <Map size={18} />,
      content: (
        <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          Simulated radar & satellite precipitation overlay view card with map controls.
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
            <Plus size={16} /> Add Sensor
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
          icon={<BarChart2 size={20} />}
          trend={{ value: 'Optimal', label: 'status', isPositive: true }}
        />
      </div>

      <TabWorkspace tabs={tabs} defaultTabId="overview" />

      <DetailDrawer
        isOpen={isDrawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="Forecast Day Details"
        footer={<button className={`${styles.actionBtn} ${styles.primaryBtn}`} style={{width:'100%', justifyContent:'center'}}>Schedule Operation</button>}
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
                <span className={styles.drawerLabel}>Max Temp</span>
                <span className={styles.drawerValue}>{selectedRow.maxTemp} °C</span>
              </div>
              <div className={styles.drawerSection}>
                <span className={styles.drawerLabel}>Min Temp</span>
                <span className={styles.drawerValue}>{selectedRow.minTemp} °C</span>
              </div>
            </div>

            <div className={styles.drawerRow}>
              <div className={styles.drawerSection}>
                <span className={styles.drawerLabel}>Rain Amount</span>
                <span className={styles.drawerValue}>{selectedRow.rainAmount} mm</span>
              </div>
              <div className={styles.drawerSection}>
                <span className={styles.drawerLabel}>Wind Speed</span>
                <span className={styles.drawerValue}>{selectedRow.windSpeed} km/h</span>
              </div>
            </div>

            <div className={styles.drawerSection}>
              <span className={styles.drawerLabel}>Spraying Suitability</span>
              <span className={styles.drawerValue}>{selectedRow.sprayingSuitability}</span>
            </div>
            
            <div className={styles.drawerSection}>
              <span className={styles.drawerLabel}>48-Hour Spray Window Matrix</span>
              <span className={styles.drawerValue} style={{color: 'var(--text-muted)'}}>Matrix calculator preview goes here...</span>
            </div>
          </div>
        )}
      </DetailDrawer>

      <ModalForm
        isOpen={isModalOpen}
        onClose={() => setModalOpen(false)}
        title="Add Weather Sensor Station"
        onSubmit={() => {
          setModalOpen(false);
          alert('Saved successfully!');
        }}
        submitLabel="Deploy Sensor"
      >
        <p style={{marginBottom: '1rem', color: 'var(--text-secondary)'}}>Register a new field telemetry sensor station to the network.</p>
        <div style={{display:'flex', flexDirection:'column', gap:'1rem'}}>
          <input type="text" placeholder="Sensor ID / MAC Address" style={{padding:'0.5rem', borderRadius:'0.375rem', border:'1px solid var(--border-subtle)'}} />
          <input type="text" placeholder="Field Assignment" style={{padding:'0.5rem', borderRadius:'0.375rem', border:'1px solid var(--border-subtle)'}} />
          <input type="text" placeholder="GPS Coordinates" style={{padding:'0.5rem', borderRadius:'0.375rem', border:'1px solid var(--border-subtle)'}} />
        </div>
      </ModalForm>
    </div>
  );
}
