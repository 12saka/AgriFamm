'use client';

import React, { useState, useEffect } from 'react';
import { Bell, AlertTriangle, ShieldAlert, CheckCircle, Settings, CloudRain, HeartPulse, Box, Wrench, Plus, Download, Trash2, CheckCircle2, Clock } from 'lucide-react';
import { KPICard, TabWorkspace, DataTable, DetailDrawer, StatusBadge, ModalForm, Input, useToast } from '@farmerp/ui';
import { PageHeader, KpiGrid, PageToolbar, DataStateWrapper, ConfirmDialog } from '../../components/page';
import { useEcosystem } from '../../hooks/useEcosystem';
import { api } from '../../services/api';
import styles from './alerts.module.css';

export default function AlertsPage() {
  const toast = useToast();
  const { notifications: ecoNotifications } = useEcosystem();
  const [alertsList, setAlertsList] = useState<any[]>([]);
  const [selectedAlert, setSelectedAlert] = useState<any>(null);
  const [isRuleModalOpen, setIsRuleModalOpen] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [severityFilter, setSeverityFilter] = useState('All');
  const [drawerTab, setDrawerTab] = useState<'overview' | 'resolution' | 'escalation'>('overview');

  useEffect(() => {
    async function loadAlerts() {
      try {
        const data: any = await api.get('notifications');
        if (Array.isArray(data) && data.length > 0) {
          const mapped = data.map((n: any) => ({
            id: n.id,
            title: n.title || 'Telemetry Alert',
            severity: n.type === 'ERROR' ? 'Critical' : n.type === 'WARNING' ? 'High' : 'Medium',
            category: n.category || 'System',
            timestamp: n.createdAt ? new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Today',
            status: n.isRead ? 'Resolved' : 'Active Unresolved',
            source: n.message || 'Sensor telemetry trigger',
            affectedAsset: 'North Field Sector A',
            recommendedAction: 'Inspect field sensors and trigger manual irrigation override if required.',
          }));
          setAlertsList(mapped);
        }
      } catch (e) {
        console.warn('Backend fetch notifications failed, using ecosystem fallback:', e);
      }
    }
    loadAlerts();
  }, []);

  const rawEcoData = ecoNotifications.map((notif: any) => ({
    id: notif.id,
    title: notif.title,
    severity: notif.type === 'error' ? 'Critical' : notif.type === 'warning' ? 'High' : 'Medium',
    category: notif.category || 'Telemetry',
    timestamp: notif.timestamp || 'Today',
    status: notif.read ? 'Resolved' : 'Active Unresolved',
    source: notif.message,
    affectedAsset: 'North Field Sector A',
    recommendedAction: 'Inspect field sensors and trigger manual irrigation override if required.',
  }));

  const alertData = alertsList.length > 0 ? alertsList : rawEcoData;

  const filteredAlerts = alertData.filter((a: any) => {
    const matchesSearch = a.title.toLowerCase().includes(searchQuery.toLowerCase()) || a.id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesSev = severityFilter === 'All' || a.severity === severityFilter;
    return matchesSearch && matchesSev;
  });

  const columns = [
    { id: 'id', label: 'Alert ID', accessor: (item: any) => item.id, sortable: true },
    { id: 'title', label: 'Alert Headline', accessor: (item: any) => item.title, sortable: true },
    {
      id: 'severity',
      label: 'Severity',
      sortable: true,
      accessor: (item: any) => (
        <StatusBadge status={item.severity === 'Critical' ? 'danger' : 'warning'} label={item.severity} />
      ),
    },
    { id: 'category', label: 'Category', accessor: (item: any) => item.category, sortable: true },
    { id: 'timestamp', label: 'Timestamp', accessor: (item: any) => item.timestamp },
    {
      id: 'status',
      label: 'Status',
      accessor: (item: any) => (
        <StatusBadge status={item.status === 'Resolved' ? 'success' : 'danger'} label={item.status} />
      ),
    },
  ];

  const mainTabs = [
    {
      id: 'active',
      label: 'Active Incident Alerts',
      icon: <Bell size={18} />,
      badge: filteredAlerts.length,
      content: (
        <DataStateWrapper isEmpty={filteredAlerts.length === 0} emptyTitle="No incident alerts found">
          <DataTable
            columns={columns}
            data={filteredAlerts}
            searchable={false}
            onViewDetails={(item: any) => {
              setSelectedAlert(item);
              setDrawerTab('overview');
            }}
            pageSize={10}
          />
        </DataStateWrapper>
      ),
    },
  ];

  return (
    <div className={styles.container}>
      <PageHeader
        title="Alerts & Telemetry Incidents"
        subtitle="Real-time IoT alarm notifications, weather warnings, and critical operational triggers."
        primaryAction={{
          label: 'Configure Alert Thresholds',
          icon: <Plus size={16} />,
          onClick: () => setIsRuleModalOpen(true),
        }}
        secondaryActions={[
          {
            label: 'Export Incident Log',
            icon: <Download size={16} />,
            onClick: () => toast.success('Exporting alert incident logs to CSV...'),
          },
        ]}
      />

      <KpiGrid columns={5}>
        <KPICard title="Active Notifications" value={`${ecoNotifications.length} Alerts`} icon={<Bell size={20} />} trend={{ value: 3, label: 'Unresolved', isPositive: false }} />
        <KPICard title="Critical Severity" value="2 Alerts" icon={<ShieldAlert size={20} />} trend={{ value: 1, label: 'Needs Action', isPositive: false }} />
        <KPICard title="High Severity" value="4 Alerts" icon={<AlertTriangle size={20} />} trend={{ value: 0, label: 'Monitored', isPositive: true }} />
        <KPICard title="Resolved Today" value="18 Alerts" icon={<CheckCircle size={20} />} trend={{ value: 5, label: 'Resolved', isPositive: true }} />
        <KPICard title="Telemetry Channels" value="4 Active" icon={<Settings size={20} />} trend={{ value: 0, label: 'Online', isPositive: true }} />
      </KpiGrid>

      <PageToolbar
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder="Search alert title or ID..."
        filters={[
          {
            id: 'severity',
            label: 'Severity',
            value: severityFilter,
            onChange: setSeverityFilter,
            options: [
              { value: 'All', label: 'All Severities' },
              { value: 'Critical', label: 'Critical' },
              { value: 'High', label: 'High' },
              { value: 'Medium', label: 'Medium' },
            ],
          },
        ]}
      />

      <TabWorkspace tabs={mainTabs} />

      <DetailDrawer
        isOpen={Boolean(selectedAlert)}
        onClose={() => setSelectedAlert(null)}
        title={selectedAlert ? `Alert ${selectedAlert.id}` : 'Alert Workspace'}
        footer={
          <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
            <button
              onClick={() => setDeleteConfirmOpen(true)}
              style={{ background: 'rgba(239, 68, 68, 0.15)', color: '#EF4444', border: '1px solid rgba(239, 68, 68, 0.3)', padding: '6px 12px', borderRadius: '8px', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
            >
              <Trash2 size={14} /> Dismiss Alert
            </button>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button onClick={() => setSelectedAlert(null)} style={{ padding: '6px 12px', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)', cursor: 'pointer', fontSize: '0.8rem' }}>
                Close
              </button>
              <button onClick={() => { setSelectedAlert(null); toast.success('Alert marked as resolved!'); }} style={{ padding: '6px 14px', borderRadius: '8px', background: 'var(--color-primary)', color: 'white', border: 'none', fontWeight: 700, cursor: 'pointer', fontSize: '0.8rem' }}>
                Mark Resolved
              </button>
            </div>
          </div>
        }
      >
        {selectedAlert && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div style={{ background: 'var(--bg-base)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--border-subtle)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <StatusBadge status={selectedAlert.severity === 'Critical' ? 'danger' : 'warning'} label={`${selectedAlert.severity} Severity`} />
                <StatusBadge status={selectedAlert.status === 'Resolved' ? 'success' : 'danger'} label={selectedAlert.status} />
              </div>
              <h3 style={{ margin: '0 0 4px 0', fontSize: '1.15rem', color: 'var(--text-primary)', fontWeight: 800 }}>{selectedAlert.title}</h3>
              <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Triggered at {selectedAlert.timestamp} • Category: {selectedAlert.category}</p>
            </div>

            <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '8px' }}>
              {(['overview', 'resolution', 'escalation'] as const).map(tab => (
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
                  }}
                >
                  {tab}
                </button>
              ))}
            </div>

            {drawerTab === 'overview' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.85rem' }}>
                <div style={{ background: 'var(--bg-surface)', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-subtle)' }}>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Affected Farm Asset</span>
                  <strong style={{ display: 'block', color: 'var(--color-primary-light)', marginTop: '2px' }}>{selectedAlert.affectedAsset}</strong>
                </div>
                <div style={{ background: 'var(--bg-surface)', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-subtle)' }}>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Telemetry Trigger Message</span>
                  <p style={{ margin: '4px 0 0 0', color: 'var(--text-primary)' }}>{selectedAlert.source}</p>
                </div>
              </div>
            )}

            {drawerTab === 'resolution' && (
              <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', borderRadius: '10px', padding: '1rem', fontSize: '0.85rem' }}>
                <strong style={{ color: 'var(--text-primary)', display: 'block', marginBottom: '4px' }}>Recommended Resolution Workflow</strong>
                <p style={{ color: 'var(--text-secondary)', margin: 0 }}>{selectedAlert.recommendedAction}</p>
              </div>
            )}

            {drawerTab === 'escalation' && (
              <div style={{ background: 'var(--bg-base)', padding: '1rem', borderRadius: '10px', border: '1px solid var(--border-subtle)', fontSize: '0.85rem' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>ON-CALL ESCALATION CONTACT</span>
                <p style={{ margin: '6px 0 0 0', color: 'var(--text-primary)' }}>Chief Agronomist & Telemetry Manager: <strong>+254 700 882901</strong></p>
              </div>
            )}
          </div>
        )}
      </DetailDrawer>

      <ModalForm
        isOpen={isRuleModalOpen}
        onClose={() => setIsRuleModalOpen(false)}
        title="Configure Alert Threshold Rule"
        onSubmit={() => {
          setIsRuleModalOpen(false);
          toast.success('Alert threshold rule configured!');
        }}
        submitLabel="Save Rule"
      >
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <Input id="rule-title" label="Rule Name" placeholder="e.g. Low Soil Moisture Alert" />
          <Input id="rule-cat" label="Category" placeholder="Weather / Inventory / Telemetry" />
          <Input id="rule-thresh" label="Threshold Level" placeholder="e.g. Moisture < 20%" />
          <Input id="rule-sev" label="Severity Level" placeholder="Critical / High" />
        </div>
      </ModalForm>

      <ConfirmDialog
        isOpen={deleteConfirmOpen}
        onClose={() => setDeleteConfirmOpen(false)}
        onConfirm={() => {
          if (selectedAlert) {
            setSelectedAlert(null);
            toast.success(`Alert ${selectedAlert.id} dismissed.`);
          }
        }}
        title="Dismiss Alert?"
        description="Are you sure you want to dismiss this system alert?"
        confirmLabel="Dismiss Alert"
      />
    </div>
  );
}
