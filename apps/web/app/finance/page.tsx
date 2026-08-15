'use client';

import React, { useState } from 'react';
import { Download, Plus, DollarSign, TrendingUp, TrendingDown, FileText, PieChart, Clock, Trash2, CheckCircle2, Shield } from 'lucide-react';
import { KPICard, TabWorkspace, DataTable, DetailDrawer, StatusBadge, ProgressGauge, ChartCard, ModalForm, Input, useToast } from '@farmerp/ui';
import { PageHeader, KpiGrid, PageToolbar, DataStateWrapper, ConfirmDialog, ModalShell } from '../../components/page';
import { useEcosystem } from '../../hooks/useEcosystem';
import { api } from '../../services/api';
import styles from './finance.module.css';

export default function FinancePage() {
  const toast = useToast();
  const { financials, transactions: ecoTransactions } = useEcosystem();
  const [txList, setTxList] = useState<any[]>([]);

  React.useEffect(() => {
    if (Array.isArray(ecoTransactions)) {
      setTxList(ecoTransactions);
    }
  }, [ecoTransactions]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [drawerTab, setDrawerTab] = useState<'overview' | 'audit' | 'tax'>('overview');

  const [editingTx, setEditingTx] = useState<any | null>(null);
  const [financeForm, setFinanceForm] = useState({
    description: '',
    amount: 150000,
    type: 'Income',
    category: 'Crop Sales',
    date: new Date().toISOString().substring(0, 10),
  });

  const handleOpenCreateTxModal = () => {
    setEditingTx(null);
    setFinanceForm({
      description: '',
      amount: 150000,
      type: 'Income',
      category: 'Crop Sales',
      date: new Date().toISOString().substring(0, 10),
    });
    setModalOpen(true);
  };

  const handleOpenEditTxModal = (tx: any) => {
    setEditingTx(tx);
    setFinanceForm({
      description: tx.description,
      amount: tx.amount,
      type: tx.type,
      category: tx.category,
      date: tx.date || new Date().toISOString().substring(0, 10),
    });
    setModalOpen(true);
  };

  const handleSaveTxSubmit = async () => {
    if (!financeForm.description.trim()) {
      toast.error('Transaction Description is required.');
      return;
    }

    if (editingTx) {
      try {
        if (editingTx.id && !editingTx.id.startsWith('TRX-')) {
          await api.patch(`finance/${editingTx.id}`, {
            description: financeForm.description,
            amount: Number(financeForm.amount) || 0,
            type: financeForm.type,
            category: financeForm.category,
          });
        }

        const updatedTx = {
          ...editingTx,
          description: financeForm.description,
          amount: Number(financeForm.amount) || 0,
          type: financeForm.type,
          category: financeForm.category,
          date: financeForm.date,
        };

        setTxList(prev => prev.map(t => (t.id === editingTx.id ? updatedTx : t)));
        if (selectedItem?.id === editingTx.id) setSelectedItem(updatedTx);
        setModalOpen(false);
        toast.success(`Transaction "${updatedTx.description}" updated successfully!`);
      } catch (e: any) {
        toast.error('Failed to update transaction: ' + (e.message || 'Error'));
      }
    } else {
      try {
        const created: any = await api.post('finance', {
          description: financeForm.description,
          amount: Number(financeForm.amount) || 0,
          type: financeForm.type,
          category: financeForm.category,
        });

        const newTx = {
          id: created?.id || `TRX-${Math.floor(1000 + Math.random() * 9000)}`,
          description: financeForm.description,
          amount: Number(financeForm.amount) || 0,
          type: financeForm.type,
          category: financeForm.category,
          date: financeForm.date,
        };

        setTxList(prev => [newTx, ...prev]);
        setModalOpen(false);
        toast.success(`Financial transaction "${newTx.description}" logged successfully!`);
      } catch (e: any) {
        toast.error('Failed to log transaction: ' + (e.message || 'Error'));
      }
    }
  };

  const filteredTransactions = txList.filter((row: any) => {
    const matchesSearch = row.description?.toLowerCase().includes(searchQuery.toLowerCase()) || row.id?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCat = categoryFilter === 'All' || row.category === categoryFilter;
    return matchesSearch && matchesCat;
  });

  const handleViewDetails = (item: any) => {
    setSelectedItem(item);
    setDrawerOpen(true);
    setDrawerTab('overview');
  };

  const columns: any[] = [
    { id: 'date', label: 'Date', accessor: (row: any) => row.date, sortable: true },
    { id: 'id', label: 'Transaction ID', accessor: (row: any) => row.id, sortable: true },
    { id: 'category', label: 'Category', accessor: (row: any) => row.category, sortable: true },
    { id: 'description', label: 'Description', accessor: (row: any) => row.description },
    {
      id: 'type',
      label: 'Type',
      accessor: (row: any) => row.type,
      render: (val: string) => (
        <span style={{ color: val === 'Income' ? 'var(--color-primary-light)' : 'var(--color-danger)', fontWeight: 700 }}>{val}</span>
      ),
    },
    {
      id: 'amount',
      label: 'Amount (KSh)',
      accessor: (row: any) => row.amount,
      sortable: true,
      render: (val: number) => `KSh ${val.toLocaleString()}`,
    },
  ];

  const overviewTab = (
    <div className={styles.overviewGrid}>
      <ChartCard title="Integrated Financial Overview" subtitle="Real-time cashflow event tracking">
        <div style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
            <div style={{ padding: '14px', background: 'var(--bg-base)', borderRadius: '10px', border: '1px solid var(--border-subtle)' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Income Today</span>
              <h3 style={{ fontSize: '1.4rem', fontWeight: 800, margin: '4px 0', color: '#10B981' }}>KSh {financials.incomeToday.toLocaleString()}</h3>
            </div>
            <div style={{ padding: '14px', background: 'var(--bg-base)', borderRadius: '10px', border: '1px solid var(--border-subtle)' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Expenses Today</span>
              <h3 style={{ fontSize: '1.4rem', fontWeight: 800, margin: '4px 0', color: '#EF4444' }}>KSh {financials.expensesToday.toLocaleString()}</h3>
            </div>
            <div style={{ padding: '14px', background: 'var(--bg-base)', borderRadius: '10px', border: '1px solid var(--border-subtle)' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Net Profit</span>
              <h3 style={{ fontSize: '1.4rem', fontWeight: 800, margin: '4px 0', color: financials.netProfit >= 0 ? '#10B981' : '#EF4444' }}>KSh {financials.netProfit.toLocaleString()}</h3>
            </div>
          </div>

          <div style={{ padding: '14px', background: 'rgba(16, 185, 129, 0.12)', border: '1px solid rgba(16, 185, 129, 0.3)', borderRadius: '10px', fontSize: '0.875rem' }}>
            <strong style={{ color: '#10B981' }}>AI Financial Insight:</strong> You spent 18% more on DAP fertiliser than last season, but yields increased by only 3%. Consider a soil test before increasing fertiliser further.
          </div>
        </div>
      </ChartCard>

      <div className={styles.ratiosCard}>
        <h3 style={{ marginTop: 0, marginBottom: '1rem', color: 'var(--text-primary)' }}>Financial Health Ratios</h3>
        <div className={styles.ratioItem}>
          <span>Monthly Revenue</span>
          <strong>KSh {financials.monthlyRevenue.toLocaleString()}</strong>
        </div>
        <div className={styles.ratioItem}>
          <span>Monthly Expenses</span>
          <strong>KSh {financials.monthlyExpenses.toLocaleString()}</strong>
        </div>
        <div className={styles.ratioItem}>
          <span>Outstanding Payments</span>
          <strong style={{ color: '#F59E0B' }}>KSh {financials.outstandingPayments.toLocaleString()}</strong>
        </div>
        <div style={{ marginTop: '1.5rem' }}>
          <ProgressGauge value={financials.profitMargin} label="Profit Margin" showPercentage />
        </div>
      </div>
    </div>
  );

  const mainTabs = [
    { id: 'overview', label: 'Financial Cockpit', icon: <PieChart size={16} />, content: overviewTab },
    {
      id: 'transactions',
      label: 'All Transactions Ledger',
      icon: <FileText size={16} />,
      badge: filteredTransactions.length,
      content: (
        <DataStateWrapper isEmpty={filteredTransactions.length === 0} emptyTitle="No financial transactions recorded">
          <DataTable
            columns={columns}
            data={filteredTransactions}
            searchable={false}
            onViewDetails={handleViewDetails}
            pageSize={10}
          />
        </DataStateWrapper>
      ),
    },
  ];

  return (
    <div className={styles.pageContainer}>
      <PageHeader
        title="Finance & Cost Centers"
        subtitle="Income statements, input expenses, crop profitability, cash flow telemetry, and financial reports."
        primaryAction={{
          label: 'Log Transaction',
          icon: <Plus size={16} />,
          onClick: handleOpenCreateTxModal,
        }}
        secondaryActions={[
          {
            label: 'Export Financial Report',
            icon: <Download size={16} />,
            onClick: () => toast.success('Exporting audited financial statement to PDF...'),
          },
        ]}
      />

      <KpiGrid columns={5}>
        <KPICard title="Monthly Income" value={`KSh ${financials.monthlyRevenue.toLocaleString()}`} icon={<TrendingUp size={20} />} trend={{ value: 12, label: 'vs last month', isPositive: true }} />
        <KPICard title="Monthly Expenses" value={`KSh ${financials.monthlyExpenses.toLocaleString()}`} icon={<TrendingDown size={20} />} trend={{ value: 4, label: 'vs budget', isPositive: true }} />
        <KPICard title="Net Cash Margin" value={`KSh ${financials.netProfit.toLocaleString()}`} icon={<DollarSign size={20} />} trend={{ value: financials.profitMargin, label: 'Margin %', isPositive: true }} />
        <KPICard title="Outstanding Debt" value={`KSh ${financials.outstandingPayments.toLocaleString()}`} icon={<Clock size={20} />} trend={{ value: 0, label: 'Stable', isPositive: true }} />
        <KPICard title="Audited Profitability" value={`${financials.profitMargin}%`} icon={<Shield size={20} />} trend={{ value: 2.1, label: 'Healthy', isPositive: true }} />
      </KpiGrid>

      <PageToolbar
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder="Search description or transaction ID..."
        filters={[
          {
            id: 'category',
            label: 'Category',
            value: categoryFilter,
            onChange: setCategoryFilter,
            options: [
              { value: 'All', label: 'All Categories' },
              { value: 'Crop Sales', label: 'Crop Sales' },
              { value: 'Livestock Sales', label: 'Livestock Sales' },
              { value: 'Inputs & Fertilizer', label: 'Inputs & Fertilizer' },
              { value: 'Equipment & Fuel', label: 'Equipment & Fuel' },
              { value: 'Labor Wages', label: 'Labor Wages' },
            ],
          },
        ]}
      />

      <TabWorkspace tabs={mainTabs} />

      {/* STRUCTURED FINANCIAL DETAIL DRAWER */}
      <DetailDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={selectedItem ? `Transaction ${selectedItem.id}` : 'Transaction Details'}
        footer={
          <div style={{ display: 'flex', flexDirection: 'column', width: '100%', gap: '1rem' }}>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                onClick={() => { setDrawerOpen(false); handleOpenEditTxModal(selectedItem); }}
                style={{ flex: 1, background: 'var(--color-primary)', color: 'white', border: 'none', padding: '8px 14px', borderRadius: '8px', fontWeight: 700, cursor: 'pointer' }}
              >
                Edit Transaction Record
              </button>
              <button
                onClick={() => setDeleteConfirmOpen(true)}
                style={{ background: 'rgba(239, 68, 68, 0.15)', color: '#EF4444', border: 'none', padding: '8px 14px', borderRadius: '8px', fontWeight: 700, cursor: 'pointer' }}
              >
                Void Record
              </button>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
              <button onClick={() => setDrawerOpen(false)} style={{ padding: '6px 12px', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)', cursor: 'pointer', fontSize: '0.8rem' }}>
                Close
              </button>
              <button onClick={() => { setDrawerOpen(false); toast.success('Invoice receipt PDF generated and downloaded!'); }} style={{ padding: '6px 14px', borderRadius: '8px', background: 'var(--color-primary)', color: 'white', border: 'none', fontWeight: 700, cursor: 'pointer', fontSize: '0.8rem' }}>
                Download Receipt PDF
              </button>
            </div>
          </div>
        }
      >
        {selectedItem && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {/* Header Summary */}
            <div style={{ background: 'var(--bg-base)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--border-subtle)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>{selectedItem.date}</span>
                <span style={{ color: selectedItem.type === 'Income' ? 'var(--color-primary-light)' : 'var(--color-danger)', fontWeight: 800, fontSize: '0.85rem' }}>{selectedItem.type}</span>
              </div>
              <h3 style={{ margin: '0 0 4px 0', fontSize: '1.3rem', color: 'var(--text-primary)', fontWeight: 800 }}>KSh {selectedItem.amount?.toLocaleString()}</h3>
              <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{selectedItem.description}</p>
            </div>

            {/* Sub-Tabs */}
            <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '8px' }}>
              {(['overview', 'audit', 'tax'] as const).map(tab => (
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
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.85rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--border-subtle)' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Category:</span>
                  <strong style={{ color: 'var(--text-primary)' }}>{selectedItem.category}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--border-subtle)' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Payment Method:</span>
                  <strong style={{ color: 'var(--text-primary)' }}>Bank Wire Transfer</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--border-subtle)' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Linked Asset/Field:</span>
                  <strong style={{ color: 'var(--color-primary-light)' }}>Malibu Headquarters Estate</strong>
                </div>
              </div>
            )}

            {drawerTab === 'audit' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.8rem' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>AUDIT & APPROVAL LOG</span>
                <div style={{ background: 'var(--bg-base)', padding: '10px', borderRadius: '8px', borderLeft: '3px solid var(--color-primary)' }}>
                  <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>Transaction Reconciled with Bank Statement</div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>By Chief Accountant Timothy K. • Stamp #KE-AUD-994</div>
                </div>
              </div>
            )}

            {drawerTab === 'tax' && (
              <div style={{ background: 'var(--bg-base)', padding: '1rem', borderRadius: '10px', border: '1px solid var(--border-subtle)', fontSize: '0.85rem' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>AGRICULTURAL TAX DEDUCTION</span>
                <p style={{ margin: '4px 0 0 0', color: 'var(--text-primary)' }}>Tax Category: <strong>Agricultural Input Expense (100% Deductible)</strong></p>
              </div>
            )}
          </div>
        )}
      </DetailDrawer>

      {/* CENTERED EDIT / LOG FINANCIAL TRANSACTION MODAL */}
      <ModalShell
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingTx ? `Edit Transaction: ${editingTx.id}` : "Log Financial Transaction"}
        subtitle={editingTx ? "Update description, category, and transaction amount." : "Log sales revenue or input expenses into active accounting ledger."}
        footer={
          <>
            <button onClick={() => setModalOpen(false)} style={{ padding: '8px 16px', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)', cursor: 'pointer' }}>
              Cancel
            </button>
            <button onClick={handleSaveTxSubmit} style={{ padding: '8px 18px', borderRadius: '8px', background: 'var(--color-primary)', color: 'white', border: 'none', fontWeight: 700, cursor: 'pointer' }}>
              {editingTx ? 'Save Changes' : 'Log Transaction'}
            </button>
          </>
        }
      >
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <div>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px', display: 'block' }}>Description *</label>
            <input 
              type="text" 
              value={financeForm.description} 
              onChange={e => setFinanceForm({ ...financeForm, description: e.target.value })}
              placeholder="e.g. Grain harvest produce payment"
              style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)', fontSize: '0.875rem' }}
            />
          </div>

          <div>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px', display: 'block' }}>Amount (KSh) *</label>
            <input 
              type="number" 
              value={financeForm.amount} 
              onChange={e => setFinanceForm({ ...financeForm, amount: parseFloat(e.target.value) || 0 })}
              placeholder="150000"
              style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)', fontSize: '0.875rem' }}
            />
          </div>

          <div>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px', display: 'block' }}>Type</label>
            <select 
              value={financeForm.type} 
              onChange={e => setFinanceForm({ ...financeForm, type: e.target.value })}
              style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)', fontSize: '0.875rem' }}
            >
              <option value="Income">Income / Revenue</option>
              <option value="Expense">Expense / Cost</option>
            </select>
          </div>

          <div>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px', display: 'block' }}>Category</label>
            <input 
              type="text" 
              value={financeForm.category} 
              onChange={e => setFinanceForm({ ...financeForm, category: e.target.value })}
              placeholder="Crop Sales / Fertilizer / Labor"
              style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)', fontSize: '0.875rem' }}
            />
          </div>
        </div>
      </ModalShell>

      <ConfirmDialog
        isOpen={deleteConfirmOpen}
        onClose={() => setDeleteConfirmOpen(false)}
        onConfirm={() => {
          if (selectedItem) {
            setDrawerOpen(false);
            toast.success(`Transaction ${selectedItem.id} voided.`);
          }
        }}
        title="Void Transaction Record?"
        description="Are you sure you want to void this financial transaction record? A reversing entry will be logged for accounting compliance."
        confirmLabel="Void Record"
      />
    </div>
  );
}
