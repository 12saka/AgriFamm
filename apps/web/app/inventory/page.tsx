'use client';

import React, { useState } from 'react';
import { Download, Plus, Package, AlertCircle, TrendingUp, Archive, Truck, Clock, RefreshCw, FileText, CheckCircle2, Trash2, Edit3, ArrowRight } from 'lucide-react';
import { KPICard, TabWorkspace, DataTable, DetailDrawer, StatusBadge, ModalForm, Input } from '@farmerp/ui';
import { PageHeader, KpiGrid, PageToolbar, DataStateWrapper, ConfirmDialog, CreateDrawer, ContextChips, SmartSelect, AutoField, AdvancedFields } from '../../components/page';
import styles from './inventory.module.css';

const generateInventoryData = () => {
  const categories = ['Seeds', 'Fertilizers', 'Chemicals', 'Animal Feed', 'Vet Medicines', 'Fuel', 'Spare Parts'];
  const statuses = ['In Stock', 'Low Stock', 'Out of Stock'];
  const locations = ['Warehouse A', 'Warehouse B', 'Cold Store 1', 'Main Silo'];

  return Array.from({ length: 30 }, (_, i) => ({
    id: `INV-${1000 + i}`,
    name: i % 2 === 0 ? `NPK Fertilizer 17-17-17 Grade-${i + 1}` : `Hybrid Seed Variant #${i + 10}`,
    category: categories[i % categories.length],
    qty: (i + 1) * 25,
    unit: 'kg',
    reorderLevel: 50,
    cost: (15.5 + i * 2.5).toFixed(2),
    location: locations[i % locations.length],
    status: i % 5 === 0 ? 'Low Stock' : i % 8 === 0 ? 'Out of Stock' : 'In Stock',
    supplier: `AgriSupplies Ltd #${(i % 4) + 1}`,
    batch: `BTH-${8800 + i}`,
    expiry: '2027-12-31',
    linkedFields: ['North Field Alpha', 'East Valley Orchard'],
    lastUpdated: '2 hours ago',
  }));
};

const mockInventory = generateInventoryData();

export default function InventoryPage() {
  const [items, setItems] = useState(mockInventory);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [drawerTab, setDrawerTab] = useState<'overview' | 'movement' | 'supplier' | 'usage'>('overview');

  const filteredItems = items.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || item.id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCat = categoryFilter === 'All' || item.category === categoryFilter;
    return matchesSearch && matchesCat;
  });

  const handleViewDetails = (item: any) => {
    setSelectedItem(item);
    setDrawerOpen(true);
    setDrawerTab('overview');
  };

  const columns: any[] = [
    { id: 'id', label: 'SKU/ID', accessor: (item: any) => item.id, sortable: true },
    { id: 'name', label: 'Product Name', accessor: (item: any) => item.name, sortable: true },
    { id: 'category', label: 'Category', accessor: (item: any) => item.category, sortable: true },
    { id: 'qty', label: 'In Stock', accessor: (item: any) => `${item.qty} ${item.unit}`, sortable: true },
    { id: 'cost', label: 'Unit Cost', accessor: (item: any) => `$${item.cost}`, sortable: true },
    { id: 'location', label: 'Location', accessor: (item: any) => item.location },
    {
      id: 'status',
      label: 'Status',
      accessor: (item: any) => item.status,
      render: (val: string) => (
        <StatusBadge status={val === 'In Stock' ? 'success' : val === 'Low Stock' ? 'warning' : 'danger'} label={val} />
      ),
    },
  ];

  const mainTabs = [
    {
      id: 'all',
      label: 'All Inventory Stock',
      icon: <Package size={16} />,
      badge: filteredItems.length,
      content: (
        <DataStateWrapper isEmpty={filteredItems.length === 0} emptyTitle="No inventory items found">
          <DataTable
            columns={columns}
            data={filteredItems}
            searchable={false}
            onViewDetails={handleViewDetails}
            pageSize={10}
          />
        </DataStateWrapper>
      ),
    },
    {
      id: 'reorder',
      label: 'Low Stock & Reorder Alerts',
      icon: <AlertCircle size={16} />,
      badge: items.filter(i => i.status === 'Low Stock' || i.status === 'Out of Stock').length,
      content: (
        <DataTable
          columns={columns}
          data={items.filter(i => i.status === 'Low Stock' || i.status === 'Out of Stock')}
          searchable={false}
          onViewDetails={handleViewDetails}
          pageSize={10}
        />
      ),
    },
    {
      id: 'suppliers',
      label: 'Supplier Catalogs',
      icon: <Truck size={16} />,
      content: (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' }}>
          {['AgriSupplies Ltd #1', 'ChemCorp Enterprise', 'Global Fertilizer Co', 'BioSeed Labs'].map((sup, idx) => (
            <div key={idx} style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', padding: '1.25rem', borderRadius: '12px' }}>
              <h4 style={{ margin: '0 0 6px 0', color: 'var(--text-primary)', fontSize: '1rem', fontWeight: 700 }}>{sup}</h4>
              <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-muted)' }}>Verified Preferred Supplier • Lead Time: 2 Days</p>
              <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                <span>Active Contracts: 4</span>
                <span style={{ color: 'var(--color-primary-light)', fontWeight: 600 }}>Order Rating: 99.2%</span>
              </div>
            </div>
          ))}
        </div>
      ),
    },
  ];

  return (
    <div className={styles.pageContainer}>
      <PageHeader
        title="Inventory & Inputs Store"
        subtitle="Manage farm input stock levels, chemical reorders, batch numbers, and field consumption."
        primaryAction={{
          label: 'Add New Item',
          icon: <Plus size={16} />,
          onClick: () => setModalOpen(true),
        }}
        secondaryActions={[
          {
            label: 'Export Inventory CSV',
            icon: <Download size={16} />,
            onClick: () => alert('Exporting Inventory CSV...'),
          },
        ]}
      />

      <KpiGrid columns={6}>
        <KPICard title="Total Valuation" value="$148,250" icon={<Package size={20} />} trend={{ value: 5, label: 'vs last month', isPositive: true }} />
        <KPICard title="Low Stock Items" value="6 Items" icon={<AlertCircle size={20} />} trend={{ value: 2, label: 'Needs Reorder', isPositive: false }} />
        <KPICard title="Expiring Batches" value="3 Batches" icon={<Archive size={20} />} trend={{ value: 0, label: 'Stable', isPositive: true }} />
        <KPICard title="Pending Orders" value="4 Orders" icon={<Truck size={20} />} trend={{ value: 1, label: 'In Transit', isPositive: true }} />
        <KPICard title="Monthly Spend" value="$24,800" icon={<TrendingUp size={20} />} trend={{ value: 4, label: 'vs budget', isPositive: true }} />
        <KPICard title="Stock Turnover" value="4.2x / yr" icon={<RefreshCw size={20} />} trend={{ value: 0.1, label: 'Efficient', isPositive: true }} />
      </KpiGrid>

      <PageToolbar
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder="Search product name or SKU..."
        filters={[
          {
            id: 'category',
            label: 'Category',
            value: categoryFilter,
            onChange: setCategoryFilter,
            options: [
              { value: 'All', label: 'All Categories' },
              { value: 'Seeds', label: 'Seeds' },
              { value: 'Fertilizers', label: 'Fertilizers' },
              { value: 'Chemicals', label: 'Chemicals' },
              { value: 'Animal Feed', label: 'Animal Feed' },
              { value: 'Spare Parts', label: 'Spare Parts' },
            ],
          },
        ]}
      />

      <TabWorkspace tabs={mainTabs} />

      {/* RICH STRUCTURED DETAIL DRAWER */}
      <DetailDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={selectedItem ? selectedItem.name : 'Item Detail Profile'}
        footer={
          <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
            <button
              onClick={() => setDeleteConfirmOpen(true)}
              style={{ background: 'rgba(239, 68, 68, 0.15)', color: '#EF4444', border: '1px solid rgba(239, 68, 68, 0.3)', padding: '6px 12px', borderRadius: '8px', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
            >
              <Trash2 size={14} /> Archive Item
            </button>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button onClick={() => setDrawerOpen(false)} style={{ padding: '6px 12px', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)', cursor: 'pointer', fontSize: '0.8rem' }}>
                Close
              </button>
              <button onClick={() => alert('Order Placed')} style={{ padding: '6px 14px', borderRadius: '8px', background: 'var(--color-primary)', color: 'white', border: 'none', fontWeight: 700, cursor: 'pointer', fontSize: '0.8rem' }}>
                Create Reorder
              </button>
            </div>
          </div>
        }
      >
        {selectedItem && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {/* Header Subtitle Card */}
            <div style={{ background: 'var(--bg-base)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--border-subtle)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>SKU: {selectedItem.id}</span>
                <StatusBadge status={selectedItem.status === 'In Stock' ? 'success' : selectedItem.status === 'Low Stock' ? 'warning' : 'danger'} label={selectedItem.status} />
              </div>
              <h3 style={{ margin: '0 0 4px 0', fontSize: '1.15rem', color: 'var(--text-primary)', fontWeight: 800 }}>{selectedItem.name}</h3>
              <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{selectedItem.category} • Stored at {selectedItem.location}</p>
            </div>

            {/* Quick Summary Cards (2x2 Grid) */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <div style={{ background: 'var(--bg-surface)', padding: '0.85rem', borderRadius: '10px', border: '1px solid var(--border-subtle)' }}>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Current Quantity</span>
                <strong style={{ display: 'block', fontSize: '1.1rem', color: 'var(--text-primary)', marginTop: '2px' }}>{selectedItem.qty} {selectedItem.unit}</strong>
              </div>
              <div style={{ background: 'var(--bg-surface)', padding: '0.85rem', borderRadius: '10px', border: '1px solid var(--border-subtle)' }}>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Reorder Threshold</span>
                <strong style={{ display: 'block', fontSize: '1.1rem', color: '#F59E0B', marginTop: '2px' }}>{selectedItem.reorderLevel} {selectedItem.unit}</strong>
              </div>
              <div style={{ background: 'var(--bg-surface)', padding: '0.85rem', borderRadius: '10px', border: '1px solid var(--border-subtle)' }}>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Unit Cost Price</span>
                <strong style={{ display: 'block', fontSize: '1.1rem', color: 'var(--text-primary)', marginTop: '2px' }}>${selectedItem.cost}</strong>
              </div>
              <div style={{ background: 'var(--bg-surface)', padding: '0.85rem', borderRadius: '10px', border: '1px solid var(--border-subtle)' }}>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Total Asset Value</span>
                <strong style={{ display: 'block', fontSize: '1.1rem', color: 'var(--color-primary-light)', marginTop: '2px' }}>${(selectedItem.qty * parseFloat(selectedItem.cost)).toFixed(2)}</strong>
              </div>
            </div>

            {/* Sub-Tabs Selector */}
            <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '8px' }}>
              {(['overview', 'movement', 'supplier', 'usage'] as const).map(tab => (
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

            {/* Tab Contents */}
            {drawerTab === 'overview' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.85rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--border-subtle)' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Batch Number:</span>
                  <strong style={{ color: 'var(--text-primary)' }}>{selectedItem.batch}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--border-subtle)' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Expiry Date:</span>
                  <strong style={{ color: 'var(--text-primary)' }}>{selectedItem.expiry}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--border-subtle)' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Primary Supplier:</span>
                  <strong style={{ color: 'var(--color-primary-light)' }}>{selectedItem.supplier}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Last Telemetry Audit:</span>
                  <strong style={{ color: 'var(--text-primary)' }}>{selectedItem.lastUpdated}</strong>
                </div>
              </div>
            )}

            {drawerTab === 'movement' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>RECENT STOCK MOVEMENT TIMELINE</span>
                {[
                  { time: 'Today 09:40 AM', text: 'Stock reduced by 25 kg for Maize Field Alpha spraying', actor: 'Timothy K.' },
                  { time: 'Yesterday 02:15 PM', text: 'Batch received from AgriSupplies Ltd (+150 kg)', actor: 'Warehouse Manager' },
                  { time: 'Jul 24, 2026', text: 'Reorder alert triggered automatically at 50 kg threshold', actor: 'AgriCoPilot AI' },
                ].map((act, idx) => (
                  <div key={idx} style={{ display: 'flex', gap: '10px', fontSize: '0.8rem', background: 'var(--bg-base)', padding: '8px 12px', borderRadius: '8px', borderLeft: '3px solid var(--color-primary)' }}>
                    <Clock size={16} style={{ color: 'var(--color-primary-light)', flexShrink: 0, marginTop: '2px' }} />
                    <div>
                      <div style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{act.text}</div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '2px' }}>{act.time} • By {act.actor}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {drawerTab === 'supplier' && (
              <div style={{ background: 'var(--bg-base)', padding: '1rem', borderRadius: '10px', border: '1px solid var(--border-subtle)', fontSize: '0.85rem' }}>
                <strong style={{ color: 'var(--text-primary)', display: 'block', marginBottom: '4px' }}>{selectedItem.supplier}</strong>
                <p style={{ margin: '0 0 8px 0', color: 'var(--text-muted)', fontSize: '0.8rem' }}>Contract KE-8842 • Preferred Vendor Tier 1</p>
                <div style={{ display: 'flex', gap: '10px', fontSize: '0.75rem' }}>
                  <span style={{ background: 'rgba(34, 197, 94, 0.15)', color: '#22C55E', padding: '2px 8px', borderRadius: '6px', fontWeight: 600 }}>Verified Lead Time: 48h</span>
                </div>
              </div>
            )}

            {drawerTab === 'usage' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.85rem' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>LINKED FIELD & CROP ENTITIES</span>
                {selectedItem.linkedFields.map((f: string, idx: number) => (
                  <div key={idx} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'var(--bg-base)', padding: '8px 12px', borderRadius: '8px', border: '1px solid var(--border-subtle)' }}>
                    <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{f}</span>
                    <span style={{ color: 'var(--color-primary-light)', fontSize: '0.75rem', fontWeight: 700 }}>Active Allocation →</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </DetailDrawer>

      {/* CONTEXT-AWARE SMART CREATE DRAWER */}
      <CreateDrawer
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Add Inventory Item"
        subtitle="Register new farm inputs, seeds, fertilizers, or equipment spare parts into active stock."
        onSubmit={() => {
          setModalOpen(false);
          alert('Item registered with context auto-fill!');
        }}
        submitLabel="Register Stock"
      >
        <ContextChips
          items={[
            { label: 'Farm Estate', value: 'Malibu HQ Estate' },
            { label: 'Storage', value: 'Central Silo A' },
            { label: 'Registered By', value: 'Timothy K. (Owner)' },
          ]}
        />

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <Input id="inv-name" label="Product Name" placeholder="e.g. Urea 46% Nitrogen" />
          <Input id="inv-qty" label="Initial Stock Quantity" placeholder="e.g. 100 bags" />
        </div>

        <SmartSelect
          id="inv-cat-select"
          label="Inventory Category"
          value="Fertilizer"
          onChange={() => {}}
          options={[
            { value: 'Fertilizer', label: 'Fertilizers & Soil Amendments', metaText: 'High demand season' },
            { value: 'Seeds', label: 'Certified Seeds & Hybrids', metaText: 'Germination 98%' },
            { value: 'Crop Protection', label: 'Agrochemicals & Pesticides', metaText: 'Hazardous store' },
            { value: 'Spare Parts', label: 'Tractor & Machinery Spares', metaText: 'Fleet maintenance' },
          ]}
        />

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <AutoField label="Default Unit Cost" value="$24.50 / bag" highlight />
          <AutoField label="Storage Facility" value="Central Warehouse Store A" />
        </div>

        <AdvancedFields title="Batch Number, Expiry & Overrides">
          <Input id="inv-sku" label="Batch / Lot Number" placeholder="e.g. BATCH-2026-9021" />
          <Input id="inv-supplier" label="Primary Supplier Contract" placeholder="e.g. Kenya Seed Co Ltd" />
          <Input id="inv-exp" label="Expiry Date" placeholder="2027-12-31" />
        </AdvancedFields>
      </CreateDrawer>

      {/* CONFIRM DELETE DIALOG */}
      <ConfirmDialog
        isOpen={deleteConfirmOpen}
        onClose={() => setDeleteConfirmOpen(false)}
        onConfirm={() => {
          if (selectedItem) {
            setItems(prev => prev.filter(i => i.id !== selectedItem.id));
            setDrawerOpen(false);
            alert(`Item ${selectedItem.name} archived.`);
          }
        }}
        title="Archive Inventory Item?"
        description="Are you sure you want to archive this inventory item? Historical usage records will be preserved for audits."
        confirmLabel="Archive Item"
      />
    </div>
  );
}
