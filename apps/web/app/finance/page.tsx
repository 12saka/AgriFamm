'use client';

import React, { useState } from 'react';
import { Download, Plus, Filter, DollarSign, TrendingUp, TrendingDown, FileText, PieChart, Users } from 'lucide-react';
import { KPICard, TabWorkspace, DataTable, DetailDrawer, StatusBadge, ProgressGauge, ChartCard, ModalForm } from '@farmerp/ui';
import styles from './finance.module.css';

// Mock Data
const generateTransactions = () => {
  const categories = ['Crop Sales', 'Livestock Sales', 'Fertilizer Expense', 'Fuel', 'Wages', 'Maintenance', 'Equipment'];
  const statuses = ['Completed', 'Pending', 'Failed'];
  const types = ['Income', 'Expense'];

  return Array.from({ length: 30 }, (_, i) => ({
    id: `TRX-${5000 + i}`,
    date: `2026-07-${(i % 28) + 1}`,
    category: categories[i % categories.length],
    desc: `Payment for ${categories[i % categories.length]}`,
    type: types[i % 2],
    amount: (Math.random() * 5000 + 100).toFixed(2),
    method: i % 3 === 0 ? 'Bank Transfer' : 'Credit Card',
    status: statuses[i % statuses.length],
    taxCode: `TAX-${Math.floor(Math.random() * 99)}`
  }));
};

const mockTransactions = generateTransactions();

export default function FinancePage() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const handleViewDetails = (item: any) => {
    setSelectedItem(item);
    setDrawerOpen(true);
  };

  const columns = [
    { key: 'date', title: 'Date', sortable: true },
    { key: 'id', title: 'Transaction ID', sortable: true },
    { key: 'category', title: 'Category', sortable: true },
    { key: 'desc', title: 'Description' },
    { key: 'type', title: 'Type', render: (val: string) => (
      <span style={{color: val === 'Income' ? 'var(--color-success)' : 'var(--color-danger)'}}>{val}</span>
    )},
    { key: 'amount', title: 'Amount ($)', sortable: true },
    { key: 'status', title: 'Status', render: (val: string) => (
      <StatusBadge status={val === 'Completed' ? 'success' : val === 'Pending' ? 'warning' : 'error'} label={val} />
    )}
  ];

  const expandedContent = (item: any) => (
    <div className={styles.expandContent}>
      <p><strong>Payment Method:</strong> {item.method}</p>
      <p><strong>Tax Code:</strong> {item.taxCode}</p>
      <p><strong>Approved By:</strong> System Auto</p>
    </div>
  );

  const overviewTab = (
    <div className={styles.overviewGrid}>
      <ChartCard title="Revenue vs Expenses (YTD)" subtitle="Monthly breakdown">
        <div style={{height: '250px', display:'flex', alignItems:'center', justifyContent:'center', border:'1px dashed var(--border-subtle)'}}>
          [Bar Chart Placeholder]
        </div>
      </ChartCard>
      
      <div className={styles.ratiosCard}>
        <h3 style={{marginTop: 0, marginBottom: '1rem'}}>Quick Financial Ratios</h3>
        <div className={styles.ratioItem}>
          <span>ROI</span>
          <strong>24%</strong>
        </div>
        <div className={styles.ratioItem}>
          <span>Operating Margin</span>
          <strong>45%</strong>
        </div>
        <div className={styles.ratioItem}>
          <span>Debt-to-Equity</span>
          <strong>0.32</strong>
        </div>
        <div style={{marginTop: '1.5rem'}}>
          <ProgressGauge value={45} label="Profit Margin" showPercentage />
        </div>
      </div>
    </div>
  );

  const tabs = [
    { id: 'overview', label: 'Overview', icon: <PieChart size={16}/>, content: overviewTab },
    { id: 'transactions', label: 'Transactions', icon: <DollarSign size={16}/>, badge: '30', content: (
      <DataTable
        columns={columns}
        data={mockTransactions}
        searchable
        onViewDetails={handleViewDetails}
        expandedContent={expandedContent}
        pageSize={10}
      />
    )},
    { id: 'invoices', label: 'Invoices', icon: <FileText size={16}/>, content: <div style={{padding:'2rem'}}>Invoices list placeholder</div> },
    { id: 'payroll', label: 'Payroll Expenses', icon: <Users size={16}/>, content: <div style={{padding:'2rem'}}>Payroll placeholder</div> }
  ];

  return (
    <div className={styles.pageContainer}>
      <div className={styles.header}>
        <div className={styles.titleArea}>
          <h1>Finance & Accounting</h1>
          <p>Financial management, transactions, and reporting</p>
        </div>
        <div className={styles.actions}>
          <button className={styles.btnSecondary}><Filter size={16} /> Filter</button>
          <button className={styles.btnSecondary}><Download size={16} /> Export CSV</button>
          <button className={styles.btnPrimary} onClick={() => setModalOpen(true)}><Plus size={16} /> Record Tx</button>
        </div>
      </div>

      <div className={styles.kpiGrid}>
        <KPICard title="YTD Revenue" value="$342,800" icon={<TrendingUp size={24}/>} trend={{value: 12, label: 'vs last year', isPositive: true}} />
        <KPICard title="YTD Expenses" value="$186,400" icon={<TrendingDown size={24}/>} trend={{value: 5, label: 'vs last year', isPositive: false}} />
        <KPICard title="Net Profit" value="$156,400" icon={<DollarSign size={24}/>} trend={{value: 18.2, label: 'Margin', isPositive: true}} />
        <KPICard title="Cash Flow" value="$48,200" icon={<DollarSign size={24}/>} trend={{value: 0, label: 'Positive', isPositive: true}} />
        <KPICard title="Outstanding Invoices" value="$28,500" icon={<FileText size={24}/>} trend={{value: 2, label: 'Overdue', isPositive: false}} />
        <KPICard title="Tax Reserves" value="$31,200" icon={<PieChart size={24}/>} trend={{value: 0, label: 'On track', isPositive: true}} />
      </div>

      <TabWorkspace tabs={tabs} />

      <DetailDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={selectedItem ? `Transaction Details: ${selectedItem.id}` : 'Details'}
        footer={<button className={styles.btnPrimary}>Download Receipt</button>}
      >
        {selectedItem && (
          <div className={styles.detailBody}>
             <div className={styles.detailRow}><span>Date:</span> <strong>{selectedItem.date}</strong></div>
             <div className={styles.detailRow}><span>Category:</span> <strong>{selectedItem.category}</strong></div>
             <div className={styles.detailRow}><span>Description:</span> <strong>{selectedItem.desc}</strong></div>
             <div className={styles.detailRow}><span>Amount:</span> <strong>${selectedItem.amount}</strong></div>
             <div className={styles.detailRow}><span>Type:</span> <strong>{selectedItem.type}</strong></div>
             <div className={styles.detailRow}><span>Method:</span> <strong>{selectedItem.method}</strong></div>
          </div>
        )}
      </DetailDrawer>

      <ModalForm
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Record Transaction"
        onSubmit={() => setModalOpen(false)}
        submitLabel="Save"
      >
        <div className={styles.formGrid}>
          <div className={styles.formGroup}>
            <label>Amount ($)</label>
            <input type="number" placeholder="0.00" />
          </div>
          <div className={styles.formGroup}>
            <label>Type</label>
            <select>
              <option>Income</option>
              <option>Expense</option>
            </select>
          </div>
          <div className={styles.formGroup}>
            <label>Category</label>
            <select>
              <option>Crop Sales</option>
              <option>Equipment</option>
              <option>Wages</option>
            </select>
          </div>
        </div>
      </ModalForm>
    </div>
  );
}
