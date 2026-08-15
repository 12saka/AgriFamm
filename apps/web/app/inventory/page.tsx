'use client';

import React, { useState, useEffect } from 'react';
import { Download, Plus, Package, AlertCircle, TrendingUp, Archive, Truck, Clock, RefreshCw, FileText, CheckCircle2, Trash2, Edit3, ArrowRight } from 'lucide-react';
import { KPICard, TabWorkspace, DataTable, DetailDrawer, StatusBadge, Card, Input, useToast } from '@farmerp/ui';
import { PageHeader, KpiGrid, PageToolbar, DataStateWrapper, ModalShell, ConfirmDialog, CreateDrawer, ContextChips, SmartSelect, AutoField, AdvancedFields } from '../../components/page';
import { api } from '../../services/api';
import styles from './inventory.module.css';

interface InventoryItem {
  id: string;
  name: string;
  category: 'Seeds' | 'Fertilizers' | 'Chemicals' | 'Animal Feed' | 'Spare Parts';
  qty: number;
  unit: string;
  reorderLevel: number;
  cost: string;
  location: string;
  supplier: string;
  batch: string;
  expiry: string;
  status: 'In Stock' | 'Low Stock' | 'Out of Stock';
  lastUpdated: string;
  linkedFields: string[];
}

const mockInventory: InventoryItem[] = [
  {
    id: 'INV-001',
    name: 'CAN 26% Nitrogen Fertilizer',
    category: 'Fertilizers',
    qty: 120,
    unit: 'Bags (50kg)',
    reorderLevel: 50,
    cost: '24.50',
    location: 'Store A - Bay 4',
    supplier: 'AgriSupplies Ltd',
    batch: 'BATCH-2026-CAN-01',
    expiry: '2028-06-30',
    status: 'In Stock',
    lastUpdated: '2026-08-01 09:15',
    linkedFields: ['North Field Alpha', 'East Orchard Beta'],
  },
  {
    id: 'INV-002',
    name: 'Pioneer H-32 Hybrid Seed Maize',
    category: 'Seeds',
    qty: 35,
    unit: 'Bags (25kg)',
    reorderLevel: 40,
    cost: '48.00',
    location: 'Seed Vault 1',
    supplier: 'Kenya Seed Co',
    batch: 'BATCH-2026-SEED-99',
    expiry: '2027-03-15',
    status: 'Low Stock',
    lastUpdated: '2026-07-28 14:20',
    linkedFields: ['North Field Alpha'],
  },
  {
    id: 'INV-003',
    name: 'Emamectin Benzoate Insecticide',
    category: 'Chemicals',
    qty: 8,
    unit: 'Liters',
    reorderLevel: 15,
    cost: '32.00',
    location: 'Chem Store B',
    supplier: 'ChemCorp Enterprise',
    batch: 'BATCH-2026-CHEM-44',
    expiry: '2027-09-20',
    status: 'Low Stock',
    lastUpdated: '2026-07-30 11:05',
    linkedFields: ['North Field Alpha'],
  },
];

export default function InventoryPage() {
  const toast = useToast();
  const [items, setItems] = useState<InventoryItem[]>(mockInventory);
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
  const [isDrawerOpen, setDrawerOpen] = useState(false);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isStockMovementOpen, setIsStockMovementOpen] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  // Inventory Form State for Autopick & Clear
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [inventoryForm, setInventoryForm] = useState<{
    name: string;
    category: 'Seeds' | 'Fertilizers' | 'Chemicals' | 'Animal Feed' | 'Spare Parts';
    qty: number;
    unit: string;
    cost: string;
    location: string;
    status: 'In Stock' | 'Low Stock' | 'Out of Stock';
    supplier: string;
  }>({
    name: '',
    category: 'Fertilizers',
    qty: 100,
    unit: 'Bags',
    cost: '24.50',
    location: 'Central Warehouse Store A',
    status: 'In Stock',
    supplier: 'Kenya Seed Co Ltd',
  });

  const handleOpenCreateInventoryModal = () => {
    setEditingItem(null);
    setInventoryForm({
      name: '',
      category: 'Fertilizers',
      qty: 100,
      unit: 'Bags',
      cost: '24.50',
      location: 'Central Warehouse Store A',
      status: 'In Stock',
      supplier: 'Kenya Seed Co Ltd',
    });
    setIsAddOpen(true);
  };

  const handleOpenEditInventoryModal = (item: InventoryItem) => {
    setEditingItem(item);
    setInventoryForm({
      name: item.name,
      category: item.category,
      qty: item.qty,
      unit: item.unit,
      cost: item.cost,
      location: item.location,
      status: item.status,
      supplier: item.supplier,
    });
    setIsAddOpen(true);
  };

  const handleSaveInventorySubmit = async () => {
    if (!inventoryForm.name.trim()) {
      toast.error('Product Name is required.');
      return;
    }

    if (editingItem) {
      try {
        if (editingItem.id && !editingItem.id.startsWith('INV-')) {
          await api.patch(`inventory/${editingItem.id}`, {
            name: inventoryForm.name,
            category: inventoryForm.category,
            quantity: Number(inventoryForm.qty) || 0,
            unitCost: Number(inventoryForm.cost) || 0,
            location: inventoryForm.location,
          });
        }

        const updatedItem: InventoryItem = {
          ...editingItem,
          name: inventoryForm.name,
          category: inventoryForm.category,
          qty: Number(inventoryForm.qty) || 0,
          unit: inventoryForm.unit,
          cost: inventoryForm.cost,
          location: inventoryForm.location,
          status: inventoryForm.status,
          supplier: inventoryForm.supplier,
        };

        setItems(prev => prev.map(i => (i.id === editingItem.id ? updatedItem : i)));
        if (selectedItem?.id === editingItem.id) setSelectedItem(updatedItem);
        setIsAddOpen(false);
        toast.success(`Inventory stock "${updatedItem.name}" updated successfully!`);
      } catch (e: any) {
        toast.error('Failed to update inventory stock: ' + (e.message || 'Error'));
      }
    } else {
      try {
        const created: any = await api.post('inventory', {
          name: inventoryForm.name,
          category: inventoryForm.category,
          quantity: Number(inventoryForm.qty) || 0,
          unitCost: Number(inventoryForm.cost) || 0,
          location: inventoryForm.location,
        });

        const newItem: InventoryItem = {
          id: created?.id || `INV-${Math.floor(100 + Math.random() * 900)}`,
          name: inventoryForm.name,
          category: inventoryForm.category,
          qty: Number(inventoryForm.qty) || 0,
          reorderLevel: 20,
          unit: inventoryForm.unit,
          cost: inventoryForm.cost,
          location: inventoryForm.location,
          batch: `BATCH-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
          expiry: '2027-12-31',
          supplier: inventoryForm.supplier,
          status: inventoryForm.status,
          lastUpdated: new Date().toISOString().substring(0, 10),
          linkedFields: ['North Field Alpha', 'East Valley Beta'],
        };

        setItems(prev => [newItem, ...prev]);
        setIsAddOpen(false);
        toast.success(`Inventory item "${newItem.name}" registered successfully!`);
      } catch (e: any) {
        toast.error('Failed to register inventory item: ' + (e.message || 'Error'));
      }
    }
  };
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [drawerTab, setDrawerTab] = useState<'overview' | 'movements' | 'suppliers' | 'fields'>('overview');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function loadInventory() {
      setLoading(true);
      try {
        const res: any = await api.get('inventory');
        const rawList = Array.isArray(res) ? res : Array.isArray(res?.data) ? res.data : null;
        if (rawList) {
          const mapped: InventoryItem[] = rawList.map((inv: any) => ({
            id: inv.id,
            name: inv.name || 'Inventory Item',
            category: (inv.category || 'Fertilizers') as any,
            qty: inv.quantity || inv.qty || 0,
            unit: inv.unit || 'Units',
            reorderLevel: inv.minThreshold || inv.reorderLevel || 20,
            cost: (inv.unitCost || inv.cost || 0).toString(),
            location: inv.location || 'Main Warehouse',
            supplier: inv.supplier || 'AgriSupplies Ltd',
            batch: inv.batch || `BATCH-${inv.id.substring(0, 6)}`,
            expiry: inv.expiry || '2028-06-30',
            status: (inv.quantity || 0) <= (inv.minThreshold || 20) ? 'Low Stock' : 'In Stock',
            lastUpdated: 'Today',
            linkedFields: inv.linkedFields || [],
          }));
          setItems(mapped);
        }
      } catch (e) {
        console.warn('Backend fetch inventory failed, displaying client defaults:', e);
      } finally {
        setLoading(false);
      }
    }
    loadInventory();
  }, []);

  const filteredItems = items.filter(i => {
    const matchesSearch = i.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          i.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          i.supplier.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = categoryFilter === 'All' || i.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const handleViewDetails = (item: InventoryItem) => {
    setSelectedItem(item);
    setDrawerOpen(true);
  };

  const columns: any[] = [
    { id: 'id', label: 'SKU / ID', accessor: (item: any) => item.id, sortable: true },
    { id: 'name', label: 'Product Name', accessor: (item: any) => item.name, sortable: true },
    { id: 'category', label: 'Category', accessor: (item: any) => item.category, sortable: true },
    { id: 'qty', label: 'Stock Level', accessor: (item: any) => `${item.qty} ${item.unit}`, sortable: true },
    { id: 'cost', label: 'Unit Cost', accessor: (item: any) => `$${item.cost}`, sortable: true },
    { id: 'location', label: 'Storage Location', accessor: (item: any) => item.location },
    { id: 'status', label: 'Status', accessor: (item: any) => item.status, render: (val: string) => (
      <StatusBadge status={val === 'In Stock' ? 'success' : val === 'Low Stock' ? 'warning' : 'danger'} label={val} />
    )},
  ];

  const mainTabs = [
    {
      id: 'all',
      label: 'All Active Inventory Stock',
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
      badge: filteredItems.filter(i => i.status === 'Low Stock' || i.status === 'Out of Stock').length,
      content: (
        <DataTable
          columns={columns}
          data={filteredItems.filter(i => i.status === 'Low Stock' || i.status === 'Out of Stock')}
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
          label: 'Add Inventory Item',
          icon: <Plus size={16} />,
          onClick: handleOpenCreateInventoryModal,
        }}
        secondaryActions={[
          {
            label: 'Export Inventory CSV',
            icon: <Download size={16} />,
            onClick: () => toast.success('Exporting store inventory database to CSV...'),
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
        isOpen={isDrawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={selectedItem ? selectedItem.name : 'Item Detail Profile'}
        footer={
          <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                onClick={() => { if (selectedItem) { setDrawerOpen(false); handleOpenEditInventoryModal(selectedItem); } }}
                style={{ background: 'var(--color-primary)', color: 'white', border: 'none', padding: '8px 14px', borderRadius: '8px', fontWeight: 700, cursor: 'pointer', fontSize: '0.8rem' }}
              >
                Edit Item
              </button>
              <button
                onClick={() => setDeleteConfirmOpen(true)}
                style={{ background: 'rgba(239, 68, 68, 0.15)', color: '#EF4444', border: '1px solid rgba(239, 68, 68, 0.3)', padding: '8px 14px', borderRadius: '8px', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
              >
                <Trash2 size={14} /> Archive
              </button>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button onClick={() => setDrawerOpen(false)} style={{ padding: '6px 12px', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)', cursor: 'pointer', fontSize: '0.8rem' }}>
                Close
              </button>
              <button onClick={() => { setDrawerOpen(false); toast.success(`Reorder purchase request initiated for ${selectedItem?.name}!`); }} style={{ padding: '6px 14px', borderRadius: '8px', background: 'var(--color-primary)', color: 'white', border: 'none', fontWeight: 700, cursor: 'pointer', fontSize: '0.8rem' }}>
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
              {(['overview', 'movements', 'suppliers', 'fields'] as const).map(tab => (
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

            {drawerTab === 'movements' && (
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

            {drawerTab === 'suppliers' && (
              <div style={{ background: 'var(--bg-base)', padding: '1rem', borderRadius: '10px', border: '1px solid var(--border-subtle)', fontSize: '0.85rem' }}>
                <strong style={{ color: 'var(--text-primary)', display: 'block', marginBottom: '4px' }}>{selectedItem.supplier}</strong>
                <p style={{ margin: '0 0 8px 0', color: 'var(--text-muted)', fontSize: '0.8rem' }}>Contract KE-8842 • Preferred Vendor Tier 1</p>
                <div style={{ display: 'flex', gap: '10px', fontSize: '0.75rem' }}>
                  <span style={{ background: 'rgba(34, 197, 94, 0.15)', color: '#22C55E', padding: '2px 8px', borderRadius: '6px', fontWeight: 600 }}>Verified Lead Time: 48h</span>
                </div>
              </div>
            )}

            {drawerTab === 'fields' && (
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

      {/* CENTERED EDIT / REGISTER INVENTORY ITEM MODAL */}
      <ModalShell
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        title={editingItem ? `Edit Inventory: ${editingItem.name}` : "Add Inventory Item"}
        subtitle={editingItem ? "Update quantity, unit cost, supplier, and warehouse location." : "Register new farm inputs, seeds, fertilizers, or equipment spare parts."}
        footer={
          <>
            <button onClick={() => setIsAddOpen(false)} style={{ padding: '8px 16px', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)', cursor: 'pointer' }}>
              Cancel
            </button>
            <button onClick={handleSaveInventorySubmit} style={{ padding: '8px 18px', borderRadius: '8px', background: 'var(--color-primary)', color: 'white', border: 'none', fontWeight: 700, cursor: 'pointer' }}>
              {editingItem ? 'Save Changes' : 'Register Stock'}
            </button>
          </>
        }
      >
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <div>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px', display: 'block' }}>Product Name *</label>
            <input 
              type="text" 
              value={inventoryForm.name} 
              onChange={e => setInventoryForm({ ...inventoryForm, name: e.target.value })}
              placeholder="e.g. Urea 46% Nitrogen"
              style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)', fontSize: '0.875rem' }}
            />
          </div>

          <div>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px', display: 'block' }}>Category *</label>
            <select 
              value={inventoryForm.category} 
              onChange={e => setInventoryForm({ ...inventoryForm, category: e.target.value as any })}
              style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)', fontSize: '0.875rem' }}
            >
              <option value="Fertilizers">Fertilizers & Soil Amendments</option>
              <option value="Seeds">Certified Seeds & Hybrids</option>
              <option value="Chemicals">Agrochemicals & Pesticides</option>
              <option value="Animal Feed">Animal Feed & Supplements</option>
              <option value="Spare Parts">Tractor & Machinery Spares</option>
            </select>
          </div>

          <div>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px', display: 'block' }}>Stock Quantity *</label>
            <input 
              type="number" 
              value={inventoryForm.qty} 
              onChange={e => setInventoryForm({ ...inventoryForm, qty: parseFloat(e.target.value) || 0 })}
              placeholder="100"
              style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)', fontSize: '0.875rem' }}
            />
          </div>

          <div>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px', display: 'block' }}>Unit of Measure</label>
            <input 
              type="text" 
              value={inventoryForm.unit} 
              onChange={e => setInventoryForm({ ...inventoryForm, unit: e.target.value })}
              placeholder="Bags / Liters / kg"
              style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)', fontSize: '0.875rem' }}
            />
          </div>

          <div>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px', display: 'block' }}>Unit Cost ($)</label>
            <input 
              type="text" 
              value={inventoryForm.cost} 
              onChange={e => setInventoryForm({ ...inventoryForm, cost: e.target.value })}
              placeholder="24.50"
              style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)', fontSize: '0.875rem' }}
            />
          </div>

          <div>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px', display: 'block' }}>Storage Warehouse Location</label>
            <input 
              type="text" 
              value={inventoryForm.location} 
              onChange={e => setInventoryForm({ ...inventoryForm, location: e.target.value })}
              placeholder="e.g. Central Warehouse Store A"
              style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)', fontSize: '0.875rem' }}
            />
          </div>
        </div>
      </ModalShell>

      {/* CONFIRM DELETE DIALOG */}
      <ConfirmDialog
        isOpen={deleteConfirmOpen}
        onClose={() => setDeleteConfirmOpen(false)}
        onConfirm={() => {
          if (selectedItem) {
            setItems(prev => prev.filter(i => i.id !== selectedItem.id));
            setDrawerOpen(false);
            toast.success(`Item ${selectedItem.name} archived.`);
          }
        }}
        title="Archive Inventory Item?"
        description="Are you sure you want to archive this inventory item? Historical usage records will be preserved for audits."
        confirmLabel="Archive Item"
      />
    </div>
  );
}
