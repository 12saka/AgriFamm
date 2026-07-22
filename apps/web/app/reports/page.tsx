'use client';

import React, { useState } from 'react';
import { 
  FileText, Download, Mail, PieChart, TrendingUp, 
  DollarSign, Droplet, Users, ShieldAlert, Sparkles, Filter 
} from 'lucide-react';
import { 
  KPICard, TabWorkspace, DataTable, DetailDrawer, 
  StatusBadge, ChartCard, ModalForm 
} from '@farmerp/ui';
import styles from './reports.module.css';

export default function ReportsPage() {
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [selectedReport, setSelectedReport] = useState<any>(null);

  const kpis = [
    { title: "Total Reports Generated", value: "128", icon: <FileText size={20} />, trend: { value: 12, isPositive: true }, sparklineData: [10, 15, 20, 25, 30, 45, 128] },
    { title: "Scheduled Automation", value: "8 Active", icon: <Mail size={20} />, trend: { value: 2, isPositive: true }, sparklineData: [5, 5, 6, 6, 7, 7, 8] },
    { title: "Data Export Volume", value: "4.8 GB", icon: <Download size={20} />, trend: { value: 5, isPositive: true }, sparklineData: [1, 2, 2.5, 3, 3.8, 4.2, 4.8] },
    { title: "AI Insights Generated", value: "34", icon: <Sparkles size={20} />, trend: { value: 15, isPositive: true }, sparklineData: [10, 12, 18, 20, 25, 28, 34] },
    { title: "Report Accuracy Rate", value: "99.4%", icon: <PieChart size={20} />, trend: { value: 0.2, isPositive: true }, sparklineData: [98, 98.5, 99, 99.1, 99.2, 99.3, 99.4] },
  ];

  const financialData = Array.from({ length: 20 }).map((_, i) => ({
    id: `FIN-${2000 + i}`,
    title: `Q${(i % 4) + 1} Financial Summary ${2020 + Math.floor(i/4)}`,
    type: 'P&L Statement',
    date: `202${Math.floor(i/4)}-0${(i%4)*3 + 1}-01`,
    status: i % 5 === 0 ? 'Draft' : 'Finalized',
    author: 'Finance Team',
  }));

  const financialColumns = [
    { id: 'id', label: 'Report ID', accessor: (item: any) => item.id, sortable: true },
    { id: 'title', label: 'Title', accessor: (item: any) => item.title },
    { id: 'type', label: 'Report Type', accessor: (item: any) => item.type, sortable: true },
    { id: 'date', label: 'Date Generated', accessor: (item: any) => item.date, sortable: true },
    { id: 'status', label: 'Status', accessor: (item: any) => <StatusBadge status={item.status === 'Finalized' ? 'success' : 'warning'} label={item.status} />, sortable: true },
    { id: 'author', label: 'Author', accessor: (item: any) => item.author },
  ];

  const tabs = [
    {
      id: 'executive',
      label: 'Executive Dashboards',
      icon: <PieChart size={18} />,
      content: (
        <div className={styles.dashboardGrid}>
          <ChartCard title="Yield Comparison" subtitle="Year over Year" />
          <ChartCard title="Revenue vs Expense" subtitle="Last 12 Months" />
          <ChartCard title="Fleet Cost per Hectare" subtitle="By Machine Type" />
          <ChartCard title="Labor Efficiency" subtitle="Hours per Ton" />
        </div>
      )
    },
    {
      id: 'financial',
      label: 'Financial Reports',
      icon: <DollarSign size={18} />,
      badge: 3,
      content: (
        <DataTable
          columns={financialColumns}
          data={financialData}
          searchable
          onViewDetails={setSelectedReport}
        />
      )
    },
    {
      id: 'crop',
      label: 'Crop & Field Analytics',
      icon: <TrendingUp size={18} />,
      content: <DataTable columns={financialColumns} data={financialData.slice(0, 5)} searchable />
    },
    {
      id: 'livestock',
      label: 'Livestock & Vet',
      icon: <Droplet size={18} />,
      content: <DataTable columns={financialColumns} data={financialData.slice(5, 10)} searchable />
    },
    {
      id: 'workforce',
      label: 'Workforce & Labor',
      icon: <Users size={18} />,
      content: <DataTable columns={financialColumns} data={financialData.slice(10, 15)} searchable />
    },
    {
      id: 'ai-insights',
      label: 'AI Generated Insights',
      icon: <Sparkles size={18} />,
      badge: 12,
      content: (
        <div className={styles.dashboardGrid}>
          <ChartCard title="Insight: Water Optimization" subtitle="Potential savings of 15% detected in Sector B irrigation patterns." />
          <ChartCard title="Insight: Yield Prediction" subtitle="Corn yield expected to exceed target by 4% due to optimal GDD." />
        </div>
      )
    }
  ];

  return (
    <div className={styles.pageContainer}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.headerTitle}>Reports & Analytics</h1>
          <p className={styles.headerSubtitle}>Business Intelligence & Farm Analytics Workspace</p>
        </div>
        <div className={styles.headerActions}>
          <button className={styles.actionButton}><Download size={18} /> Export PDF</button>
          <button className={styles.actionButton}><Filter size={18} /> Filter</button>
          <button className={`${styles.actionButton} ${styles.primaryAction}`} onClick={() => setIsScheduleModalOpen(true)}>
            <Mail size={18} /> Schedule Delivery
          </button>
        </div>
      </header>

      <div className={styles.kpiRow}>
        {kpis.map((kpi, i) => (
          <KPICard key={i} {...kpi} />
        ))}
      </div>

      <div className={styles.contentArea}>
        <TabWorkspace tabs={tabs} defaultTab="financial" />
      </div>

      <DetailDrawer 
        isOpen={!!selectedReport} 
        onClose={() => setSelectedReport(null)}
        title={selectedReport?.title || "Report Details"}
      >
        <div style={{ padding: '2rem' }}>
          <h3>Report Metadata</h3>
          <p><strong>ID:</strong> {selectedReport?.id}</p>
          <p><strong>Type:</strong> {selectedReport?.type}</p>
          <p><strong>Date:</strong> {selectedReport?.date}</p>
          <p><strong>Author:</strong> {selectedReport?.author}</p>
          <hr style={{ margin: '2rem 0', borderColor: 'var(--border-subtle)' }}/>
          <h3>Preview Data</h3>
          <p>This section contains the full report visualization and data tables formatted for print.</p>
        </div>
      </DetailDrawer>

      <ModalForm 
        isOpen={isScheduleModalOpen} 
        onClose={() => setIsScheduleModalOpen(false)}
        title="Schedule Automated Email Delivery"
        onSubmit={() => setIsScheduleModalOpen(false)}
        submitLabel="Schedule"
      >
        <p>Configure automated report delivery.</p>
        {/* Form fields would go here */}
      </ModalForm>
    </div>
  );
}
