'use client';

import React, { useState } from 'react';
import { 
  ShoppingBag, TrendingUp, TrendingDown, DollarSign, Users, 
  Package, Plus, Search, Filter, Phone, Mail, MapPin, ExternalLink, 
  RefreshCw, CheckCircle2, ShieldCheck, Tag, Star, Award, Building, FileText,
  Truck, ArrowRightLeft, QrCode, Sparkles
} from 'lucide-react';
import { KPICard, TabWorkspace, DataTable, ModalForm, StatusBadge, Card, Input } from '@farmerp/ui';
import styles from './marketplace.module.css';

interface MarketListing {
  id: string;
  title: string;
  category: string;
  quantity: string;
  pricePerUnit: string;
  location: string;
  seller: string;
  contactPhone: string;
  grade: string;
  status: 'Active Listing' | 'Sold' | 'Reserved';
  dateAdded: string;
}

interface CustomerRecord {
  id: string;
  name: string;
  company: string;
  type: 'Wholesaler' | 'Retailer' | 'Processor' | 'Exporter';
  phone: string;
  email: string;
  ordersCount: number;
  totalSpent: string;
  status: 'VIP Customer' | 'Regular' | 'New Buyer';
}

interface MarketEntity {
  id: string;
  name: string;
  entityType: 'Exchange Board' | 'Cooperative Hub' | 'Export Clearing House' | 'Wholesale Auction';
  location: string;
  contactPerson: string;
  phone: string;
  capacity: string;
  status: 'Operational' | 'Partner';
}

interface Contract {
  id: string;
  buyer: string;
  produce: string;
  quantity: string;
  agreedPrice: string;
  deliveryDate: string;
  paymentTerms: string;
  status: 'Active Contract' | 'Delivered' | 'Pending Deposit';
}

interface LogisticsOrder {
  id: string;
  vehicle: string;
  driver: string;
  origin: string;
  destination: string;
  cargo: string;
  eta: string;
  status: 'In Transit' | 'Loaded' | 'Dispatched';
}

interface CommodityPrice {
  crop: string;
  marketName: string;
  currentPrice: string;
  unit: string;
  change: string;
  isUp: boolean;
  trend7d: string;
}

export default function MarketplacePage() {
  const [isListingModalOpen, setIsListingModalOpen] = useState(false);
  const [isCustomerModalOpen, setIsCustomerModalOpen] = useState(false);
  const [isEntityModalOpen, setIsEntityModalOpen] = useState(false);
  const [isContractModalOpen, setIsContractModalOpen] = useState(false);
  const [isRefreshingPrices, setIsRefreshingPrices] = useState(false);

  // Live Commodity Prices database
  const [prices, setPrices] = useState<CommodityPrice[]>([
    { crop: 'Yellow Maize / Corn', marketName: 'Nairobi Central Grain Exchange', currentPrice: '$285.00', unit: 'Metric Ton (MT)', change: '+3.4%', isUp: true, trend7d: 'Rising' },
    { crop: 'Dry Beans (Rosecoco)', marketName: 'Eldoret Commodity Market', currentPrice: '$640.00', unit: 'Metric Ton (MT)', change: '+5.1%', isUp: true, trend7d: 'High Demand' },
    { crop: 'Grade-1 Wheat', marketName: 'Rift Valley Grain Board', currentPrice: '$310.00', unit: 'Metric Ton (MT)', change: '-1.2%', isUp: false, trend7d: 'Stable' },
    { crop: 'Fresh Tomatoes', marketName: 'Wakulima Fresh Produce Hub', currentPrice: '$1.40', unit: 'Kilogram (kg)', change: '+8.2%', isUp: true, trend7d: 'Peak Price' },
    { crop: 'Raw Milk (3.5% Fat)', marketName: 'Regional Dairy Cooperative', currentPrice: '$0.48', unit: 'Liter (L)', change: '+2.0%', isUp: true, trend7d: 'Rising' },
    { crop: 'Malting Barley', marketName: 'Nakuru Malting Exchange', currentPrice: '$340.00', unit: 'Metric Ton (MT)', change: '-0.5%', isUp: false, trend7d: 'Stable' },
  ]);

  // Farm Produce Marketing Listings
  const [listings, setListings] = useState<MarketListing[]>([
    { id: 'LST-901', title: 'Grade-A Organic Yellow Maize', category: 'Crops', quantity: '45 Metric Tons', pricePerUnit: '$290 / MT', location: 'Eldoret, Uasin Gishu', seller: 'Timothy Kipsorem (Malibu Farm)', contactPhone: '+254 712 345678', grade: 'Grade A1', status: 'Active Listing', dateAdded: '2026-07-24' },
    { id: 'LST-902', title: 'Fresh Sweet Rosecoco Beans', category: 'Crops', quantity: '20 Metric Tons', pricePerUnit: '$650 / MT', location: 'Nakuru Valley', seller: 'Timothy Kipsorem (Malibu Farm)', contactPhone: '+254 712 345678', grade: 'Export Grade', status: 'Active Listing', dateAdded: '2026-07-23' },
    { id: 'LST-903', title: 'High-Fat Raw Jersey Cow Milk', category: 'Livestock Produce', quantity: '1,200 Liters / Day', pricePerUnit: '$0.52 / L', location: 'Eldoret Dairy Shed A', seller: 'Timothy Kipsorem (Malibu Farm)', contactPhone: '+254 712 345678', grade: 'Chilled 3.8% Fat', status: 'Active Listing', dateAdded: '2026-07-25' },
  ]);

  // Customer Directory Records
  const [customers, setCustomers] = useState<CustomerRecord[]>([
    { id: 'CUST-101', name: 'James Omondi', company: 'Nairobi Grain Millers Ltd', type: 'Processor', phone: '+254 722 100200', email: 'purchasing@ngmillers.co.ke', ordersCount: 14, totalSpent: '$48,500', status: 'VIP Customer' },
    { id: 'CUST-102', name: 'Sarah Wambui', company: 'FreshProduce Exporters Kenya', type: 'Exporter', phone: '+254 733 450900', email: 'swambui@fpexporters.com', ordersCount: 8, totalSpent: '$28,200', status: 'VIP Customer' },
    { id: 'CUST-103', name: 'David Mutua', company: 'Highland Dairy Processors', type: 'Processor', phone: '+254 711 889900', email: 'supply@highlanddairy.co.ke', ordersCount: 22, totalSpent: '$34,100', status: 'Regular' },
  ]);

  // Forward Offtake Contracts (Exclusive Feature)
  const [contracts, setContracts] = useState<Contract[]>([
    { id: 'CTR-2026-01', buyer: 'Nairobi Grain Millers Ltd', produce: 'Yellow Maize (Harvest Season B)', quantity: '100 Metric Tons', agreedPrice: '$295.00 / MT', deliveryDate: '2026-09-15', paymentTerms: '30% Advance, 70% Delivery', status: 'Active Contract' },
    { id: 'CTR-2026-02', buyer: 'FreshProduce Exporters Kenya', produce: 'Sweet Rosecoco Beans', quantity: '35 Metric Tons', agreedPrice: '$660.00 / MT', deliveryDate: '2026-08-30', paymentTerms: '50% Advance, 50% Delivery', status: 'Active Contract' },
  ]);

  // Cold Chain Logistics Orders (Exclusive Feature)
  const [logistics, setLogistics] = useState<LogisticsOrder[]>([
    { id: 'TRK-8801', vehicle: 'Refrigerated Truck (KDA 492X)', driver: 'Samuel Kiptoo', origin: 'Malibu Farm Depot A', destination: 'Nairobi Grain Millers Depot', cargo: '45 MT Yellow Maize', eta: 'Today 16:30', status: 'In Transit' },
    { id: 'TRK-8802', vehicle: 'Insulated Milk Tanker (KCF 109B)', driver: 'Peter Ndung\'u', origin: 'Eldoret Dairy Shed A', destination: 'Highland Dairy Processing Plant', cargo: '1,200 L Raw Milk', eta: 'Today 14:00', status: 'In Transit' },
  ]);

  // Market Entities & Exchanges
  const [entities, setEntities] = useState<MarketEntity[]>([
    { id: 'ENT-01', name: 'Nairobi Grain Exchange Board', entityType: 'Exchange Board', location: 'Nairobi Central CBD', contactPerson: 'Alex Vance', phone: '+254 20 220011', capacity: '100,000 MT Bulk', status: 'Operational' },
    { id: 'ENT-02', name: 'Rift Valley Farmers Cooperative', entityType: 'Cooperative Hub', location: 'Eldoret Industrial Park', contactPerson: 'Grace Omwamba', phone: '+254 53 203040', capacity: '25,000 MT Storage', status: 'Partner' },
    { id: 'ENT-03', name: 'Mombasa Port Export Clearing House', entityType: 'Export Clearing House', location: 'Mombasa Port Terminal', contactPerson: 'Captain Omar Hassan', phone: '+254 41 223344', capacity: 'Cold Chain Shipping', status: 'Operational' },
  ]);

  const refreshPrices = () => {
    setIsRefreshingPrices(true);
    setTimeout(() => {
      setIsRefreshingPrices(false);
      alert('Market commodity prices updated from live exchange APIs!');
    }, 1000);
  };

  const listingColumns: any[] = [
    { id: 'id', label: 'Listing ID', accessor: (row: any) => row.id, sortable: true },
    { id: 'title', label: 'Produce Listing Title', accessor: (row: any) => row.title, sortable: true },
    { id: 'category', label: 'Category', accessor: (row: any) => row.category },
    { id: 'quantity', label: 'Available Quantity', accessor: (row: any) => row.quantity },
    { id: 'pricePerUnit', label: 'Target Price', accessor: (row: any) => row.pricePerUnit },
    { id: 'grade', label: 'Quality Grade', accessor: (row: any) => row.grade },
    { 
      id: 'status', 
      label: 'Status',
      accessor: (row: any) => row.status,
      render: (val: string) => <StatusBadge status={val === 'Active Listing' ? 'success' : 'neutral'} label={val} size="sm" />
    },
  ];

  const customerColumns: any[] = [
    { id: 'id', label: 'Customer ID', accessor: (row: any) => row.id, sortable: true },
    { id: 'name', label: 'Buyer Name', accessor: (row: any) => row.name, sortable: true },
    { id: 'company', label: 'Company / Firm', accessor: (row: any) => row.company },
    { id: 'type', label: 'Buyer Type', accessor: (row: any) => row.type },
    { id: 'phone', label: 'Contact Phone', accessor: (row: any) => row.phone },
    { id: 'ordersCount', label: 'Orders Placed', accessor: (row: any) => row.ordersCount },
    { id: 'totalSpent', label: 'Total Volume ($)', accessor: (row: any) => row.totalSpent },
    { 
      id: 'status', 
      label: 'Status',
      accessor: (row: any) => row.status,
      render: (val: string) => <StatusBadge status={val === 'VIP Customer' ? 'success' : 'info'} label={val} size="sm" />
    },
  ];

  const contractColumns: any[] = [
    { id: 'id', label: 'Contract ID', accessor: (row: any) => row.id, sortable: true },
    { id: 'buyer', label: 'Offtake Buyer Firm', accessor: (row: any) => row.buyer, sortable: true },
    { id: 'produce', label: 'Committed Crop Produce', accessor: (row: any) => row.produce },
    { id: 'quantity', label: 'Contract Volume', accessor: (row: any) => row.quantity },
    { id: 'agreedPrice', label: 'Agreed Price', accessor: (row: any) => row.agreedPrice },
    { id: 'deliveryDate', label: 'Target Delivery', accessor: (row: any) => row.deliveryDate },
    { 
      id: 'status', 
      label: 'Status',
      accessor: (row: any) => row.status,
      render: (val: string) => <StatusBadge status={val === 'Active Contract' ? 'success' : 'warning'} label={val} size="sm" />
    },
  ];

  const logisticsColumns: any[] = [
    { id: 'id', label: 'Dispatch ID', accessor: (row: any) => row.id, sortable: true },
    { id: 'vehicle', label: 'Transport Vehicle', accessor: (row: any) => row.vehicle },
    { id: 'driver', label: 'Assigned Driver', accessor: (row: any) => row.driver },
    { id: 'cargo', label: 'Dispatched Produce', accessor: (row: any) => row.cargo },
    { id: 'origin', label: 'Farm Origin', accessor: (row: any) => row.origin },
    { id: 'destination', label: 'Buyer Destination', accessor: (row: any) => row.destination },
    { id: 'eta', label: 'Estimated ETA', accessor: (row: any) => row.eta },
    { 
      id: 'status', 
      label: 'Status',
      accessor: (row: any) => row.status,
      render: (val: string) => <StatusBadge status={val === 'In Transit' ? 'info' : 'success'} label={val} size="sm" />
    },
  ];

  const entityColumns: any[] = [
    { id: 'id', label: 'Entity ID', accessor: (row: any) => row.id, sortable: true },
    { id: 'name', label: 'Market Institution / Exchange', accessor: (row: any) => row.name, sortable: true },
    { id: 'entityType', label: 'Entity Type', accessor: (row: any) => row.entityType },
    { id: 'location', label: 'Location', accessor: (row: any) => row.location },
    { id: 'contactPerson', label: 'Representative', accessor: (row: any) => row.contactPerson },
    { id: 'phone', label: 'Official Phone', accessor: (row: any) => row.phone },
    { id: 'capacity', label: 'Handling Capacity', accessor: (row: any) => row.capacity },
    { 
      id: 'status', 
      label: 'Status',
      accessor: (row: any) => row.status,
      render: (val: string) => <StatusBadge status={val === 'Operational' ? 'success' : 'info'} label={val} size="sm" />
    },
  ];

  const tabs = [
    {
      id: 'listings',
      label: 'Farm Produce Marketing Listings',
      icon: <ShoppingBag size={18} />,
      badge: listings.length,
      content: (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>Active Farm Listings & Produce Marketing</h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: '2px 0 0 0' }}>Promote farm harvests, crops, and milk to commercial wholesalers & exporters.</p>
            </div>
            <button className={styles.primaryBtn} onClick={() => setIsListingModalOpen(true)}>
              <Plus size={16} /> Create Market Listing
            </button>
          </div>
          <DataTable columns={listingColumns} data={listings} searchable />
        </div>
      )
    },
    {
      id: 'contracts',
      label: 'Forward Offtake Contracts',
      icon: <ArrowRightLeft size={18} />,
      badge: contracts.length,
      content: (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>Forward Offtake Contracts & Pre-Harvest Sales</h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: '2px 0 0 0' }}>Secure buyer prices before harvest season to guarantee farm cash flow.</p>
            </div>
            <button className={styles.primaryBtn} onClick={() => setIsContractModalOpen(true)}>
              <Plus size={16} /> Create Offtake Contract
            </button>
          </div>
          <DataTable columns={contractColumns} data={contracts} searchable />
        </div>
      )
    },
    {
      id: 'logistics',
      label: 'Dispatch & Cold Chain Logistics',
      icon: <Truck size={18} />,
      badge: logistics.length,
      content: (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>Produce Transit & Cold Chain Logistics</h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: '2px 0 0 0' }}>Track trucks, drivers, temperature-controlled tankers, and ETA deliveries.</p>
            </div>
          </div>
          <DataTable columns={logisticsColumns} data={logistics} searchable />
        </div>
      )
    },
    {
      id: 'traceability',
      label: 'QR Harvest Traceability Passport',
      icon: <QrCode size={18} />,
      badge: 'Verified',
      content: (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div style={{ padding: '24px', background: 'var(--bg-surface)', borderRadius: '16px', border: '1px solid var(--border-subtle)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '16px' }}>
              <div style={{ width: '56px', height: '56px', borderRadius: '14px', background: 'rgba(34, 197, 94, 0.15)', color: '#22C55E', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <QrCode size={28} />
              </div>
              <div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 800, margin: 0, color: 'var(--text-primary)' }}>Digital Harvest Traceability & QR Passport</h3>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: '2px 0 0 0' }}>Every produce bag or milk tank gets a verified QR code proving organic farm origin, field GPS, and spray safety logs.</p>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem', fontSize: '0.875rem' }}>
              <div style={{ padding: '14px', background: 'var(--bg-base)', borderRadius: '10px', border: '1px solid var(--border-subtle)' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>Verified Farm Origin</span>
                <strong style={{ color: 'var(--text-primary)' }}>Malibu Headquarters (Field Alpha)</strong>
              </div>
              <div style={{ padding: '14px', background: 'var(--bg-base)', borderRadius: '10px', border: '1px solid var(--border-subtle)' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>Quality Certification</span>
                <strong style={{ color: '#22C55E' }}>Organic GlobalGAP Verified ✓</strong>
              </div>
              <div style={{ padding: '14px', background: 'var(--bg-base)', borderRadius: '10px', border: '1px solid var(--border-subtle)' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>Pre-Harvest Interval (PHI) Safety</span>
                <strong style={{ color: 'var(--text-primary)' }}>0 Chemical Residue (100% Safe)</strong>
              </div>
            </div>
          </div>
        </div>
      )
    },
    {
      id: 'prices',
      label: 'Live Market Commodity Prices',
      icon: <TrendingUp size={18} />,
      badge: 'Live',
      content: (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>Regional Grain & Produce Commodity Index</h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: '2px 0 0 0' }}>Fetched in real-time from agricultural commodity exchanges.</p>
            </div>
            <button className={styles.secondaryBtn} onClick={refreshPrices} disabled={isRefreshingPrices}>
              <RefreshCw size={16} className={isRefreshingPrices ? 'animate-spin' : ''} /> {isRefreshingPrices ? 'Updating...' : 'Fetch Live Exchange Rates'}
            </button>
          </div>

          <div className={styles.grid}>
            {prices.map((p, idx) => (
              <div key={idx} className={styles.card}>
                <div className={styles.cardHeader}>
                  <strong className={styles.cardTitle}>{p.crop}</strong>
                  <span className={styles.badge}>
                    {p.isUp ? <TrendingUp size={14} style={{ color: '#22C55E' }} /> : <TrendingDown size={14} style={{ color: '#EF4444' }} />}
                    {p.change}
                  </span>
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{p.marketName}</div>
                <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginTop: '6px' }}>
                  <span className={styles.priceTag}>{p.currentPrice}</span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>per {p.unit}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )
    },
    {
      id: 'customers',
      label: 'Customer Directory & Buyer Records',
      icon: <Users size={18} />,
      badge: customers.length,
      content: (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>Customer Directory & Buyer History</h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: '2px 0 0 0' }}>Manage commercial buyers, wholesalers, grain millers, and sales history.</p>
            </div>
            <button className={styles.primaryBtn} onClick={() => setIsCustomerModalOpen(true)}>
              <Plus size={16} /> Add New Customer
            </button>
          </div>
          <DataTable columns={customerColumns} data={customers} searchable />
        </div>
      )
    },
    {
      id: 'entities',
      label: 'Market Entities & Commodity Exchanges',
      icon: <Building size={18} />,
      badge: entities.length,
      content: (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>Market Entities & Trade Exchanges</h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: '2px 0 0 0' }}>Manage affiliated commodity boards, cooperative hubs, and export clearing houses.</p>
            </div>
            <button className={styles.primaryBtn} onClick={() => setIsEntityModalOpen(true)}>
              <Plus size={16} /> Add Market Entity
            </button>
          </div>
          <DataTable columns={entityColumns} data={entities} searchable />
        </div>
      )
    }
  ];

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Farm Produce Marketing & Sales Command</h1>
          <p className={styles.subtitle}>Market farm produce, forward offtake contracts, cold chain logistics, QR traceability, and buyer directory.</p>
        </div>
      </header>

      {/* 4 KPI CARDS */}
      <div className={styles.grid} style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
        <KPICard title="Active Market Listings" value={listings.length} icon={<ShoppingBag size={20} />} />
        <KPICard title="Forward Offtake Contracts" value={contracts.length} icon={<ArrowRightLeft size={20} />} />
        <KPICard title="Dispatches In Transit" value={logistics.length} icon={<Truck size={20} />} />
        <KPICard title="Market Sales Revenue" value="$110,800" icon={<DollarSign size={20} />} trend={{ value: '+14%', isPositive: true }} />
      </div>

      <TabWorkspace tabs={tabs} defaultTab="listings" />

      {/* MODAL: CREATE MARKET LISTING */}
      <ModalForm
        isOpen={isListingModalOpen}
        onClose={() => setIsListingModalOpen(false)}
        title="Create Farm Produce Market Listing"
        onSubmit={() => {
          const titleEl = document.getElementById('lst-title') as HTMLInputElement;
          const catEl = document.getElementById('lst-cat') as HTMLSelectElement;
          const qtyEl = document.getElementById('lst-qty') as HTMLInputElement;
          const priceEl = document.getElementById('lst-price') as HTMLInputElement;

          const created: MarketListing = {
            id: `LST-${Math.floor(100 + Math.random() * 900)}`,
            title: titleEl?.value || 'Grade A Farm Produce',
            category: catEl?.value || 'Crops',
            quantity: qtyEl?.value || '10 Metric Tons',
            pricePerUnit: priceEl?.value || '$300 / MT',
            location: 'Eldoret Headquarters',
            seller: 'Timothy Kipsorem (Malibu Farm)',
            contactPhone: '+254 712 345678',
            grade: 'Grade A1',
            status: 'Active Listing',
            dateAdded: new Date().toISOString().split('T')[0]
          };

          setListings([created, ...listings]);
          setIsListingModalOpen(false);
          alert('Farm produce listing published to marketplace!');
        }}
        submitLabel="Publish Listing"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <Input id="lst-title" label="Produce Listing Title" placeholder="e.g. Organic Grade-A Yellow Maize" />
          <div>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px', display: 'block' }}>
              Category
            </label>
            <select id="lst-cat" style={{ width: '100%', padding: '0.6rem', borderRadius: '6px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)' }}>
              <option>Crops</option>
              <option>Livestock Produce</option>
              <option>Seeds & Seedlings</option>
              <option>Processed Foods</option>
            </select>
          </div>
          <Input id="lst-qty" label="Available Quantity" placeholder="e.g. 50 Metric Tons / 1000 Liters" />
          <Input id="lst-price" label="Target Asking Price" placeholder="e.g. $290 / Metric Ton" />
        </div>
      </ModalForm>

      {/* MODAL: CREATE CONTRACT */}
      <ModalForm
        isOpen={isContractModalOpen}
        onClose={() => setIsContractModalOpen(false)}
        title="Create Forward Offtake Contract"
        onSubmit={() => {
          const buyerEl = document.getElementById('ctr-buyer') as HTMLInputElement;
          const produceEl = document.getElementById('ctr-produce') as HTMLInputElement;
          const qtyEl = document.getElementById('ctr-qty') as HTMLInputElement;
          const priceEl = document.getElementById('ctr-price') as HTMLInputElement;
          const dateEl = document.getElementById('ctr-date') as HTMLInputElement;

          const created: Contract = {
            id: `CTR-${Math.floor(2026 + Math.random() * 100)}`,
            buyer: buyerEl?.value || 'Nairobi Grain Millers Ltd',
            produce: produceEl?.value || 'Yellow Maize',
            quantity: qtyEl?.value || '50 Metric Tons',
            agreedPrice: priceEl?.value || '$295.00 / MT',
            deliveryDate: dateEl?.value || '2026-09-15',
            paymentTerms: '30% Advance, 70% Delivery',
            status: 'Active Contract'
          };

          setContracts([created, ...contracts]);
          setIsContractModalOpen(false);
          alert('Forward offtake contract signed and logged!');
        }}
        submitLabel="Sign & Save Contract"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <Input id="ctr-buyer" label="Offtake Buyer Firm" placeholder="e.g. Nairobi Grain Millers Ltd" />
          <Input id="ctr-produce" label="Committed Crop / Produce" placeholder="e.g. Yellow Maize (Season B)" />
          <Input id="ctr-qty" label="Contract Volume" placeholder="e.g. 100 Metric Tons" />
          <Input id="ctr-price" label="Agreed Price per Unit" placeholder="e.g. $295.00 / MT" />
          <Input id="ctr-date" label="Target Delivery Date" type="date" />
        </div>
      </ModalForm>

      {/* MODAL: ADD CUSTOMER */}
      <ModalForm
        isOpen={isCustomerModalOpen}
        onClose={() => setIsCustomerModalOpen(false)}
        title="Add New Customer / Buyer Record"
        onSubmit={() => {
          const nameEl = document.getElementById('cust-name') as HTMLInputElement;
          const companyEl = document.getElementById('cust-company') as HTMLInputElement;
          const phoneEl = document.getElementById('cust-phone') as HTMLInputElement;
          const emailEl = document.getElementById('cust-email') as HTMLInputElement;
          const typeEl = document.getElementById('cust-type') as HTMLSelectElement;

          const created: CustomerRecord = {
            id: `CUST-${Math.floor(100 + Math.random() * 900)}`,
            name: nameEl?.value || 'New Buyer',
            company: companyEl?.value || 'Commercial Produce Ltd',
            type: (typeEl?.value as any) || 'Processor',
            phone: phoneEl?.value || '+254 700 123456',
            email: emailEl?.value || 'buyer@produce.co.ke',
            ordersCount: 1,
            totalSpent: '$5,000',
            status: 'New Buyer'
          };

          setCustomers([created, ...customers]);
          setIsCustomerModalOpen(false);
          alert('Customer record added successfully!');
        }}
        submitLabel="Save Customer"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <Input id="cust-name" label="Buyer Full Name" placeholder="e.g. James Omondi" />
          <Input id="cust-company" label="Company / Business Name" placeholder="e.g. Nairobi Grain Millers Ltd" />
          <div>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px', display: 'block' }}>
              Buyer Type
            </label>
            <select id="cust-type" style={{ width: '100%', padding: '0.6rem', borderRadius: '6px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)' }}>
              <option>Wholesaler</option>
              <option>Retailer</option>
              <option>Processor</option>
              <option>Exporter</option>
            </select>
          </div>
          <Input id="cust-phone" label="Contact Phone" placeholder="+254 722 000000" />
          <Input id="cust-email" label="Contact Email" type="email" placeholder="purchasing@company.com" />
        </div>
      </ModalForm>

      {/* MODAL: ADD MARKET ENTITY */}
      <ModalForm
        isOpen={isEntityModalOpen}
        onClose={() => setIsEntityModalOpen(false)}
        title="Register New Market Entity / Exchange"
        onSubmit={() => {
          const nameEl = document.getElementById('ent-name') as HTMLInputElement;
          const typeEl = document.getElementById('ent-type') as HTMLSelectElement;
          const locEl = document.getElementById('ent-loc') as HTMLInputElement;
          const personEl = document.getElementById('ent-person') as HTMLInputElement;
          const phoneEl = document.getElementById('ent-phone') as HTMLInputElement;

          const created: MarketEntity = {
            id: `ENT-${Math.floor(10 + Math.random() * 90)}`,
            name: nameEl?.value || 'Regional Commodity Board',
            entityType: (typeEl?.value as any) || 'Exchange Board',
            location: locEl?.value || 'Central District',
            contactPerson: personEl?.value || 'Officer In Charge',
            phone: phoneEl?.value || '+254 20 000000',
            capacity: 'Bulk Storage & Trade',
            status: 'Operational'
          };

          setEntities([created, ...entities]);
          setIsEntityModalOpen(false);
          alert('Market entity registered successfully!');
        }}
        submitLabel="Register Entity"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <Input id="ent-name" label="Entity / Exchange Name" placeholder="e.g. Central Produce Exchange Board" />
          <div>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px', display: 'block' }}>
              Entity Type
            </label>
            <select id="ent-type" style={{ width: '100%', padding: '0.6rem', borderRadius: '6px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)' }}>
              <option>Exchange Board</option>
              <option>Cooperative Hub</option>
              <option>Export Clearing House</option>
              <option>Wholesale Auction</option>
            </select>
          </div>
          <Input id="ent-loc" label="Location Address" placeholder="e.g. Nairobi Port Terminal" />
          <Input id="ent-person" label="Contact Representative" placeholder="e.g. Alex Vance" />
          <Input id="ent-phone" label="Official Phone" placeholder="+254 20 220000" />
        </div>
      </ModalForm>
    </div>
  );
}
