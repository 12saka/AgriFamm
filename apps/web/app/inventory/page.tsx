'use client';

import React, { useState } from 'react';
import { Download, Plus, Filter, Package, AlertCircle, TrendingUp, Archive, Truck } from 'lucide-react';
import { KPICard, TabWorkspace, DataTable, DetailDrawer, StatusBadge, ModalForm } from '@farmerp/ui';
import styles from './inventory.module.css';

// Mock Data
const generateInventoryData = () => {
  const categories = ['Seeds', 'Fertilizers', 'Chemicals', 'Animal Feed', 'Vet Medicines', 'Fuel', 'Spare Parts'];
  const statuses = ['In Stock', 'Low Stock', 'Out of Stock'];
  const locations = ['Warehouse A', 'Warehouse B', 'Cold Store 1', 'Main Silo'];

  return Array.from({ length: 30 }, (_, i) => ({
    id: `INV-${1000 + i}`,
    name: `Product ${i + 1}`,
    category: categories[i % categories.length],
    qty: Math.floor(Math.random() * 500),
    unit: 'kg',
    reorderLevel: 50,
    cost: (Math.random() * 100).toFixed(2),
    location: locations[i % locations.length],
    status: statuses[i % statuses.length],
    supplier: `Supplier ${i % 5 + 1}`,
    batch: `BTH-${Math.floor(Math.random() * 9999)}`,
    expiry: '2027-12-31'
  }));
};

const mockInventory = generateInventoryData();

export default function InventoryPage() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const handleViewDetails = (item: any) => {
    setSelectedItem(item);
    setDrawerOpen(true);
  };

  const columns = [
    { key: 'id', title: 'SKU/ID', sortable: true },
    { key: 'name', title: 'Product Name', sortable: true },
    { key: 'category', title: 'Category', sortable: true },
    { key: 'qty', title: 'In Stock', sortable: true },
    { key: 'unit', title: 'Unit' },
    { key: 'cost', title: 'Unit Cost ($)', sortable: true },
    { key: 'location', title: 'Location' },
    { key: 'status', title: 'Status', render: (val: string) => (
      <StatusBadge status={val === 'In Stock' ? 'success' : val === 'Low Stock' ? 'warning' : 'error'} label={val} />
    )}
  ];

  const expandedContent = (item: any) => (
    <div className={styles.expandContent}>
      <div className={styles.barcodeArea}>
        <Package size={32} />
        <small>{item.id}</small>
      </div>
      <div>
        <p><strong>Supplier:</strong> {item.supplier}</p>
        <p><strong>Batch #:</strong> {item.batch}</p>
        <p><strong>Expiry Date:</strong> {item.expiry}</p>
      </div>
    </div>
  );

  const tabs = [
    { id: 'all', label: 'All Products', icon: <Package size={16}/>, badge: '30', content: (
      <DataTable
        columns={columns}
        data={mockInventory}
        searchable
        onViewDetails={handleViewDetails}
        expandedContent={expandedContent}
        pageSize={10}
      />
    )},
    { id: 'po', label: 'Purchase Orders', icon: <Truck size={16}/>, content: <div style={{padding:'2rem'}}>PO table placeholder</div> },
    { id: 'suppliers', label: 'Suppliers', icon: <Archive size={16}/>, content: <div style={{padding:'2rem'}}>Supplier directory placeholder</div> },
    { id: 'reorder', label: 'Reorder', icon: <AlertCircle size={16}/>, badge: '6', content: <div style={{padding:'2rem'}}>Recommendations placeholder</div> }
  ];

  return (
    <div className={styles.pageContainer}>
      <div className={styles.header}>
        <div className={styles.titleArea}>
          <h1>Inventory Management</h1>
          <p>Track supplies, assets, and consumables</p>
        </div>
        <div className={styles.actions}>
          <button className={styles.btnSecondary}><Filter size={16} /> Filter</button>
          <button className={styles.btnSecondary}><Download size={16} /> Export</button>
          <button className={styles.btnPrimary} onClick={() => setModalOpen(true)}><Plus size={16} /> Add Item</button>
        </div>
      </div>

      <div className={styles.kpiGrid}>
        <KPICard title="Total Value" value="$148,250" icon={<Package size={24}/>} trend={{value: 5, label: 'vs last month', isPositive: true}} />
        <KPICard title="Low Stock Items" value="6" icon={<AlertCircle size={24}/>} trend={{value: 2, label: 'Increase', isPositive: false}} />
        <KPICard title="Expiring Products" value="3" icon={<Archive size={24}/>} trend={{value: 0, label: 'Stable', isPositive: true}} />
        <KPICard title="Incoming Shipments" value="4 orders" icon={<Truck size={24}/>} trend={{value: 1, label: 'New', isPositive: true}} />
        <KPICard title="Monthly Consumption" value="$24,800" icon={<TrendingUp size={24}/>} trend={{value: 4, label: 'Decrease', isPositive: true}} />
        <KPICard title="Stock Turnover" value="4.2x" icon={<Package size={24}/>} trend={{value: 0.1, label: 'Improved', isPositive: true}} />
      </div>

      <TabWorkspace tabs={tabs} />

      <DetailDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={selectedItem ? `Product: ${selectedItem.name}` : 'Details'}
        footer={<button className={styles.btnPrimary}>Reorder Item</button>}
      >
        {selectedItem && (
          <div className={styles.detailBody}>
             <div className={styles.detailRow}><span>SKU:</span> <strong>{selectedItem.id}</strong></div>
             <div className={styles.detailRow}><span>Category:</span> <strong>{selectedItem.category}</strong></div>
             <div className={styles.detailRow}><span>In Stock:</span> <strong>{selectedItem.qty} {selectedItem.unit}</strong></div>
             <div className={styles.detailRow}><span>Cost:</span> <strong>${selectedItem.cost}</strong></div>
             <div className={styles.detailRow}><span>Location:</span> <strong>{selectedItem.location}</strong></div>
             <div className={styles.detailRow}><span>Supplier:</span> <strong>{selectedItem.supplier}</strong></div>
          </div>
        )}
      </DetailDrawer>

      <ModalForm
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Add Inventory Item"
        onSubmit={() => setModalOpen(false)}
        submitLabel="Save Item"
      >
        <div className={styles.formGrid}>
          <div className={styles.formGroup}>
            <label>Item Name</label>
            <input type="text" placeholder="e.g. Urea Fertilizer" />
          </div>
          <div className={styles.formGroup}>
            <label>Category</label>
            <select>
              <option>Fertilizers</option>
              <option>Seeds</option>
              <option>Chemicals</option>
            </select>
          </div>
        </div>
      </ModalForm>
    </div>
  );
}
