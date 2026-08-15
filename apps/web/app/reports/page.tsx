'use client';

import React, { useState } from 'react';
import { FileText, Download, Mail, PieChart, TrendingUp, DollarSign, Droplet, Users, Sparkles, Plus, Clock, Trash2, CheckCircle2 } from 'lucide-react';
import { KPICard, TabWorkspace, DataTable, DetailDrawer, StatusBadge, ChartCard, ModalForm, Input, useToast } from '@farmerp/ui';
import { PageHeader, KpiGrid, PageToolbar, DataStateWrapper, ConfirmDialog } from '../../components/page';
import styles from './reports.module.css';

export default function ReportsPage() {
  const toast = useToast();
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [selectedReport, setSelectedReport] = useState<any>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [reportTypeFilter, setReportTypeFilter] = useState('All');
  const [drawerTab, setDrawerTab] = useState<'preview' | 'recipients' | 'schedule'>('preview');

  const financialData = Array.from({ length: 20 }).map((_, i) => ({
    id: `RPT-${2000 + i}`,
    title: i % 3 === 0 ? `Q${(i % 4) + 1} Financial P&L Statement ${2026 - Math.floor(i / 4)}` : `Crop Yield & NPK Audit #${i + 1}`,
    type: i % 3 === 0 ? 'P&L Statement' : i % 3 === 1 ? 'Agronomy Yield' : 'Fleet Cost Analysis',
    date: `2026-07-${String((i % 28) + 1).padStart(2, '0')}`,
    status: i % 5 === 0 ? 'Draft' : 'Finalized',
    author: 'Chief Financial Officer',
    format: i % 2 === 0 ? 'PDF' : 'CSV / Excel',
  }));

  const filteredReports = financialData.filter(r => {
    const matchesSearch = r.title.toLowerCase().includes(searchQuery.toLowerCase()) || r.id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = reportTypeFilter === 'All' || r.type === reportTypeFilter;
    return matchesSearch && matchesType;
  });

  const columns = [
    { id: 'id', label: 'Report ID', accessor: (item: any) => item.id, sortable: true },
    { id: 'title', label: 'Report Title', accessor: (item: any) => item.title },
    { id: 'type', label: 'Report Type', accessor: (item: any) => item.type, sortable: true },
    { id: 'date', label: 'Date Generated', accessor: (item: any) => item.date, sortable: true },
    {
      id: 'status',
      label: 'Status',
      accessor: (item: any) => item.status,
      render: (val: string) => <StatusBadge status={val === 'Finalized' ? 'success' : 'warning'} label={val} />,
      sortable: true,
    },
    { id: 'author', label: 'Author', accessor: (item: any) => item.author },
  ];

  const mainTabs = [
    {
      id: 'executive',
      label: 'Executive Dashboards',
      icon: <PieChart size={18} />,
      content: (
        <div className={styles.dashboardGrid}>
          <ChartCard title="Yield Comparison" subtitle="Year over Year">
            <div style={{ padding: '1.25rem', color: 'var(--text-primary)', fontWeight: 700 }}>Yield trend up +12% YoY across Maize & Tea plots.</div>
          </ChartCard>
          <ChartCard title="Revenue vs Expense" subtitle="Last 12 Months">
            <div style={{ padding: '1.25rem', color: 'var(--text-primary)', fontWeight: 700 }}>Net margin maintained at 34% profitability.</div>
          </ChartCard>
        </div>
      ),
    },
    {
      id: 'financial',
      label: 'Generated Reports Catalog',
      icon: <DollarSign size={18} />,
      badge: filteredReports.length,
      content: (
        <DataStateWrapper isEmpty={filteredReports.length === 0} emptyTitle="No generated reports found">
          <DataTable
            columns={columns}
            data={filteredReports}
            searchable={false}
            onViewDetails={(item: any) => {
              setSelectedReport(item);
              setDrawerTab('preview');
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
        title="Reports & Analytics Workspace"
        subtitle="Cross-module yield analysis, financial performance audits, and exportable PDF/CSV reports."
        primaryAction={{
          label: 'Schedule Automated Report',
          icon: <Mail size={16} />,
          onClick: () => setIsScheduleModalOpen(true),
        }}
        secondaryActions={[
          {
            label: 'Generate New Report',
            icon: <Plus size={16} />,
            onClick: () => toast.success('Generating new report...'),
          },
        ]}
      />

      <KpiGrid columns={5}>
        <KPICard title="Reports Generated" value="128 Reports" icon={<FileText size={20} />} trend={{ value: 12, label: 'vs last month', isPositive: true }} />
        <KPICard title="Scheduled Automation" value="8 Active" icon={<Mail size={20} />} trend={{ value: 2, label: 'Auto Email', isPositive: true }} />
        <KPICard title="Data Export Volume" value="4.8 GB" icon={<Download size={20} />} trend={{ value: 5, label: 'PDF/CSV', isPositive: true }} />
        <KPICard title="AI Insights Generated" value="34 Insights" icon={<Sparkles size={20} />} trend={{ value: 15, label: 'High Priority', isPositive: true }} />
        <KPICard title="Report Accuracy Rate" value="99.4%" icon={<PieChart size={20} />} trend={{ value: 0.2, label: 'Audited', isPositive: true }} />
      </KpiGrid>

      <PageToolbar
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder="Search report title or ID..."
        filters={[
          {
            id: 'type',
            label: 'Report Type',
            value: reportTypeFilter,
            onChange: setReportTypeFilter,
            options: [
              { value: 'All', label: 'All Report Types' },
              { value: 'P&L Statement', label: 'P&L Statement' },
              { value: 'Agronomy Yield', label: 'Agronomy Yield' },
              { value: 'Fleet Cost Analysis', label: 'Fleet Cost Analysis' },
            ],
          },
        ]}
      />

      <TabWorkspace tabs={mainTabs} />

      {/* RICH REPORT PREVIEW DRAWER */}
      <DetailDrawer
        isOpen={Boolean(selectedReport)}
        onClose={() => setSelectedReport(null)}
        title={selectedReport ? selectedReport.title : 'Report Workspace'}
        footer={
          <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
            <button
              onClick={() => setDeleteConfirmOpen(true)}
              style={{ background: 'rgba(239, 68, 68, 0.15)', color: '#EF4444', border: '1px solid rgba(239, 68, 68, 0.3)', padding: '6px 12px', borderRadius: '8px', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
            >
              <Trash2 size={14} /> Delete Report
            </button>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button onClick={() => setSelectedReport(null)} style={{ padding: '6px 12px', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)', cursor: 'pointer', fontSize: '0.8rem' }}>
                Close
              </button>
              <button onClick={() => { setSelectedReport(null); toast.success('Exporting Report PDF'); }} style={{ padding: '6px 14px', borderRadius: '8px', background: 'var(--color-primary)', color: 'white', border: 'none', fontWeight: 700, cursor: 'pointer', fontSize: '0.8rem' }}>
                Download PDF
              </button>
            </div>
          </div>
        }
      >
        {selectedReport && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div style={{ background: 'var(--bg-base)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--border-subtle)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>ID: {selectedReport.id}</span>
                <StatusBadge status={selectedReport.status === 'Finalized' ? 'success' : 'warning'} label={selectedReport.status} />
              </div>
              <h3 style={{ margin: '0 0 4px 0', fontSize: '1.15rem', color: 'var(--text-primary)', fontWeight: 800 }}>{selectedReport.title}</h3>
              <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Generated on {selectedReport.date} by {selectedReport.author}</p>
            </div>

            {/* Sub-Tabs */}
            <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '8px' }}>
              {(['preview', 'recipients', 'schedule'] as const).map(tab => (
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

            {drawerTab === 'preview' && (
              <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', borderRadius: '10px', padding: '1.25rem', fontSize: '0.85rem' }}>
                <strong style={{ color: 'var(--text-primary)', display: 'block', marginBottom: '8px' }}>Executive Summary Preview</strong>
                <p style={{ color: 'var(--text-secondary)', lineHeight: 1.5, margin: 0 }}>
                  This report summarizes the operational performance for {selectedReport.title}. Total revenue surpassed target forecasts by 8.4% due to optimal harvest timing and grain moisture management.
                </p>
              </div>
            )}

            {drawerTab === 'recipients' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.85rem' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>AUTOMATED REPORT RECIPIENTS</span>
                {['board@agrifamm.com', 'finance-team@agrifamm.com'].map((email, idx) => (
                  <div key={idx} style={{ background: 'var(--bg-base)', padding: '8px 12px', borderRadius: '8px', color: 'var(--text-primary)', fontWeight: 600 }}>
                    {email}
                  </div>
                ))}
              </div>
            )}

            {drawerTab === 'schedule' && (
              <div style={{ background: 'var(--bg-base)', padding: '1rem', borderRadius: '10px', border: '1px solid var(--border-subtle)', fontSize: '0.85rem' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>AUTOMATION RECURRENCE</span>
                <p style={{ margin: '6px 0 0 0', color: 'var(--text-primary)' }}>Recurrence Schedule: <strong>First day of every month at 06:00 AM UTC</strong></p>
              </div>
            )}
          </div>
        )}
      </DetailDrawer>

      {/* CREATE MODAL */}
      <ModalForm
        isOpen={isScheduleModalOpen}
        onClose={() => setIsScheduleModalOpen(false)}
        title="Schedule Automated Report"
        onSubmit={() => {
          setIsScheduleModalOpen(false);
          toast.success('Report scheduled!');
        }}
        submitLabel="Schedule Report"
      >
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <Input id="rpt-title" label="Report Title" placeholder="e.g. Monthly Agronomy Audit" />
          <Input id="rpt-type" label="Report Type" placeholder="P&L Statement / Agronomy Yield" />
          <Input id="rpt-freq" label="Frequency" placeholder="Weekly / Monthly" />
          <Input id="rpt-email" label="Recipient Email" placeholder="executive@agrifamm.com" />
        </div>
      </ModalForm>

      <ConfirmDialog
        isOpen={deleteConfirmOpen}
        onClose={() => setDeleteConfirmOpen(false)}
        onConfirm={() => {
          if (selectedReport) {
            setSelectedReport(null);
            toast.success(`Report ${selectedReport.id} deleted.`);
          }
        }}
        title="Delete Report Record?"
        description="Are you sure you want to delete this report record?"
        confirmLabel="Delete Report"
      />
    </div>
  );
}
