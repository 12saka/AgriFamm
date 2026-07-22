'use client';

import React, { useState } from 'react';
import { 
  Bell, AlertTriangle, ShieldAlert, CheckCircle, 
  Settings, CloudRain, HeartPulse, Box, Wrench
} from 'lucide-react';
import { 
  KPICard, TabWorkspace, DataTable, DetailDrawer, 
  StatusBadge, ModalForm, StatusVariant 
} from '@farmerp/ui';
import styles from './alerts.module.css';

export default function AlertsPage() {
  const [selectedAlert, setSelectedAlert] = useState<any>(null);
  const [isRuleModalOpen, setIsRuleModalOpen] = useState(false);

  const kpis = [
    { title: "Active Alerts", value: "14", icon: <Bell size={20} />, trend: { value: 3, isPositive: false }, sparklineData: [10, 15, 12, 14, 18, 16, 14] },
    { title: "Critical Severity", value: "2", icon: <ShieldAlert size={20} color="var(--color-danger)" />, trend: { value: 1, isPositive: false }, sparklineData: [1, 2, 1, 3, 2, 2, 2] },
    { title: "High Severity", value: "4", icon: <AlertTriangle size={20} color="var(--color-warning)" />, trend: { value: 0, isPositive: true }, sparklineData: [5, 4, 4, 5, 4, 4, 4] },
    { title: "Resolved Today", value: "18", icon: <CheckCircle size={20} color="var(--color-success)" />, trend: { value: 5, isPositive: true }, sparklineData: [10, 12, 15, 14, 16, 17, 18] },
    { title: "Active Channels", value: "4", icon: <Settings size={20} />, trend: { value: 0, isPositive: true }, sparklineData: [4, 4, 4, 4, 4, 4, 4] },
  ];

  const alertData = Array.from({ length: 25 }).map((_, i) => {
    const severities = ['Critical', 'High', 'Medium', 'Low'];
    const categories = ['Livestock', 'Crops', 'Weather', 'Inventory', 'Equipment'];
    const statuses = ['Active', 'Acknowledged', 'Resolved'];
    const severity = severities[i % 4];
    return {
      id: `ALT-${8000 + i}`,
      severity,
      category: categories[i % 5],
      title: `Anomaly detected in ${categories[i % 5]} module`,
      source: `Sensor-Node-${i % 10}`,
      timestamp: `2024-05-${String(i%30 + 1).padStart(2, '0')} 10:00 AM`,
      status: statuses[i % 3],
    };
  });

  const columns = [
    { id: 'id', label: 'Alert ID', accessor: (item: any) => item.id, sortable: true },
    { 
      id: 'severity', 
      label: 'Severity',
      sortable: true,
      accessor: (item: any) => {
        let statusColor: StatusVariant = 'info';
        if (item.severity === 'Critical') statusColor = 'danger';
        if (item.severity === 'High') statusColor = 'warning';
        return <StatusBadge status={statusColor} label={item.severity} />;
      }
    },
    { id: 'category', label: 'Category', accessor: (item: any) => item.category, sortable: true },
    { id: 'title', label: 'Title', accessor: (item: any) => item.title },
    { id: 'source', label: 'Trigger Source', accessor: (item: any) => item.source },
    { id: 'timestamp', label: 'Timestamp', accessor: (item: any) => item.timestamp, sortable: true },
    { 
      id: 'status', 
      label: 'Status',
      sortable: true,
      accessor: (item: any) => <StatusBadge status={item.status === 'Resolved' ? 'success' : item.status === 'Active' ? 'danger' : 'warning'} label={item.status} />
    },
  ];

  const tabs = [
    {
      id: 'console',
      label: 'Alert Console',
      icon: <Bell size={18} />,
      badge: 14,
      content: (
        <DataTable
          columns={columns}
          data={alertData}
          searchable
          onViewDetails={setSelectedAlert}
        />
      )
    },
    {
      id: 'weather',
      label: 'Weather & Climate',
      icon: <CloudRain size={18} />,
      badge: 2,
      content: <DataTable columns={columns} data={alertData.filter(a => a.category === 'Weather')} searchable />
    },
    {
      id: 'livestock',
      label: 'Livestock Health',
      icon: <HeartPulse size={18} />,
      content: <DataTable columns={columns} data={alertData.filter(a => a.category === 'Livestock')} searchable />
    },
    {
      id: 'inventory',
      label: 'Inventory & Supply',
      icon: <Box size={18} />,
      content: <DataTable columns={columns} data={alertData.filter(a => a.category === 'Inventory')} searchable />
    },
    {
      id: 'equipment',
      label: 'Equipment Service',
      icon: <Wrench size={18} />,
      content: <DataTable columns={columns} data={alertData.filter(a => a.category === 'Equipment')} searchable />
    },
    {
      id: 'rules',
      label: 'Alert Rules Configuration',
      icon: <Settings size={18} />,
      content: (
        <div style={{ padding: '2rem', background: 'var(--bg-surface)', borderRadius: '8px' }}>
          <h3>Threshold Settings</h3>
          <p>Configure telemetry conditions that trigger alerts.</p>
          <button className={styles.actionButton} onClick={() => setIsRuleModalOpen(true)} style={{ marginTop: '1rem' }}>
            + Add New Rule
          </button>
        </div>
      )
    }
  ];

  return (
    <div className={styles.pageContainer}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.headerTitle}>Alerts & Notifications</h1>
          <p className={styles.headerSubtitle}>System-wide Alert & Telemetry Command Center</p>
        </div>
        <div className={styles.headerActions}>
          <button className={styles.actionButton}>Mute All</button>
          <button className={`${styles.actionButton} ${styles.primaryAction}`}>
            <CheckCircle size={18} /> Resolve Active
          </button>
        </div>
      </header>

      <div className={styles.kpiRow}>
        {kpis.map((kpi, i) => (
          <KPICard key={i} {...kpi} />
        ))}
      </div>

      <div className={styles.contentArea}>
        <TabWorkspace tabs={tabs} defaultTab="console" />
      </div>

      <DetailDrawer 
        isOpen={!!selectedAlert} 
        onClose={() => setSelectedAlert(null)}
        title={selectedAlert?.title || "Alert Diagnostic Panel"}
      >
        <div style={{ padding: '2rem' }}>
          <h3>Diagnostic Info</h3>
          <p><strong>ID:</strong> {selectedAlert?.id}</p>
          <p><strong>Severity:</strong> {selectedAlert?.severity}</p>
          <p><strong>Source:</strong> {selectedAlert?.source}</p>
          <p><strong>Status:</strong> {selectedAlert?.status}</p>
          <hr style={{ margin: '2rem 0', borderColor: 'var(--border-subtle)' }}/>
          <h3>Root Cause Analysis</h3>
          <p>Threshold trigger value exceeded. Recommended response: Dispatch technical team to inspect {selectedAlert?.source}.</p>
          <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
            <button className={`${styles.actionButton} ${styles.primaryAction}`}>Acknowledge</button>
            <button className={styles.actionButton}>Resolve Workflow</button>
          </div>
        </div>
      </DetailDrawer>

      <ModalForm 
        isOpen={isRuleModalOpen} 
        onClose={() => setIsRuleModalOpen(false)}
        title="Configure Alert Rule"
        onSubmit={() => setIsRuleModalOpen(false)}
        submitLabel="Save Rule"
      >
        <p>Define new condition (e.g. "Alert if soil moisture &lt; 20%").</p>
      </ModalForm>
    </div>
  );
}
