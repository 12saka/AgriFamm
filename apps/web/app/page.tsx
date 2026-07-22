'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  Sprout, Beef, Warehouse, Package, Settings, Users, 
  TrendingUp, CloudRain, Calendar, Bell, ShoppingBag, Cpu, 
  ChevronDown, Globe, Check, HelpCircle, Activity, ArrowRight, 
  Lock, Plus, Menu, X, Star, Shield, DollarSign, Award, ChevronRight
} from 'lucide-react';
import styles from './landing.module.css';
import ScrollProgressBar from '../components/layout/ScrollProgressBar';
import { useScrollAnimation } from '../hooks/useScrollAnimation';


// Type declarations for lists
interface FeatureItem {
  id: string;
  icon: React.ReactNode;
  title: string;
  desc: string;
  color: string;
}

interface TimelineStep {
  step: string;
  title: string;
  desc: string;
}

interface SolutionItem {
  title: string;
  desc: string;
  modules: string[];
  workflow: string;
}

interface PricingPlan {
  name: string;
  price: string;
  period: string;
  badge?: string;
  desc: string;
  features: string[];
  cta: string;
  popular: boolean;
}

interface FAQItem {
  q: string;
  a: string;
}

export default function LandingPage() {
  const [scrolled, setScrolled] = useState(false);
  const [activeLang, setActiveLang] = useState('English');
  const [langOpen, setLangOpen] = useState(false);
  const [activeUserType, setActiveUserType] = useState('Individual Farmers');
  const [activeDashboardView, setActiveDashboardView] = useState('Crops');
  const [openFAQ, setOpenFAQ] = useState<number | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Scroll handler for navbar glassmorphism
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const toggleFAQ = (index: number) => {
    setOpenFAQ(openFAQ === index ? null : index);
  };

  // 14 Core Features List
  const featuresList: FeatureItem[] = [
    {
      id: 'farm',
      icon: <Settings className="w-6 h-6" />,
      title: 'Farm Management',
      desc: 'Centralized register for fields, land mapping, soil profiles, and irrigation systems.',
      color: 'bg-emerald-50 text-emerald-600'
    },
    {
      id: 'crop',
      icon: <Sprout className="w-6 h-6" />,
      title: 'Crop Management',
      desc: 'Smart calendars, planting schedules, growth monitoring, and AI yield forecasting.',
      color: 'bg-green-50 text-green-600'
    },
    {
      id: 'live',
      icon: <Beef className="w-6 h-6" />,
      title: 'Livestock Management',
      desc: 'Tag records, health charts, breeding, feed schedules, and milk/egg production.',
      color: 'bg-amber-50 text-amber-600'
    },
    {
      id: 'store',
      icon: <Warehouse className="w-6 h-6" />,
      title: 'Storage & Warehouse',
      desc: 'Real-time capacity tracking for grain silos, cold rooms, and chemical store units.',
      color: 'bg-blue-50 text-blue-600'
    },
    {
      id: 'inv',
      icon: <Package className="w-6 h-6" />,
      title: 'Inventory Management',
      desc: 'Seeds, fertilizers, fuel, and spares tracking with automated reorder reminders.',
      color: 'bg-purple-50 text-purple-600'
    },
    {
      id: 'eq',
      icon: <Activity className="w-6 h-6" />,
      title: 'Equipment Tracking',
      desc: 'Machinery schedules, service histories, repair logs, and fuel consumption analytics.',
      color: 'bg-slate-50 text-slate-600'
    },
    {
      id: 'emp',
      icon: <Users className="w-6 h-6" />,
      title: 'Employee Management',
      desc: 'Task assignment boards, attendance, automated payroll, and performance charts.',
      color: 'bg-teal-50 text-teal-600'
    },
    {
      id: 'fin',
      icon: <DollarSign className="w-6 h-6" />,
      title: 'Finance & Accounting',
      desc: 'Income & expense logs, detailed budgets, cost centers, and Profit & Loss generation.',
      color: 'bg-lime-50 text-lime-600'
    },
    {
      id: 'rep',
      icon: <TrendingUp className="w-6 h-6" />,
      title: 'Reports & Analytics',
      desc: 'Instant crop yield reports, finance metrics, and equipment utilization audits (PDF/CSV).',
      color: 'bg-cyan-50 text-cyan-600'
    },
    {
      id: 'wea',
      icon: <CloudRain className="w-6 h-6" />,
      title: 'Weather Monitoring',
      desc: 'Hyper-local weather telemetry, frost alerts, and satellite-driven rain predictions.',
      color: 'bg-sky-50 text-sky-600'
    },
    {
      id: 'field',
      icon: <Calendar className="w-6 h-6" />,
      title: 'Field Activities',
      desc: 'Real-time GPS coordination of daily fieldwork, crop scouting, and soil sampling.',
      color: 'bg-orange-50 text-orange-600'
    },
    {
      id: 'notif',
      icon: <Bell className="w-6 h-6" />,
      title: 'Smart Notifications',
      desc: 'SMS, WhatsApp, and push alerts for critical status changes and schedule tasks.',
      color: 'bg-rose-50 text-rose-600'
    },
    {
      id: 'mkt',
      icon: <ShoppingBag className="w-6 h-6" />,
      title: 'Marketplace Integration',
      desc: 'Direct channels to local buyers and distributors to secure the best produce prices.',
      color: 'bg-indigo-50 text-indigo-600'
    },
    {
      id: 'ai',
      icon: <Cpu className="w-6 h-6" />,
      title: 'AI Insights & Vision',
      desc: 'Camera-based crop disease diagnosis and automated machine learning yield predictions.',
      color: 'bg-violet-50 text-violet-600'
    }
  ];

  // Farm Operations Timeline Steps
  const timelineSteps: TimelineStep[] = [
    { step: '01', title: 'Farm Registration', desc: 'Map your fields using GPS coordinates and configure soil baseline information.' },
    { step: '02', title: 'Land Preparation', desc: 'Schedule tillage, fertilization pre-treatment, and setup sensor irrigation links.' },
    { step: '03', title: 'Planting', desc: 'Select crop type, log sowing dates, density, and set automated growth calendars.' },
    { step: '04', title: 'Irrigation & Feed', desc: 'Trigger soil-moisture-linked watering and formulate custom livestock feed mixes.' },
    { step: '05', title: 'Pest & Disease Check', desc: 'Conduct smart scouting using AI photo diagnosis and log chemical spray events.' },
    { step: '06', title: 'Harvesting', desc: 'Record weight metrics, evaluate crop quality grade, and log field staff payroll.' },
    { step: '07', title: 'Storage & Silos', desc: 'Dispatch harvests to cold rooms or silos, and set up storage temperature alerts.' },
    { step: '08', title: 'Sales & Invoicing', desc: 'Create buyer contracts, dispatch inventory packages, and issue detailed invoices.' },
    { step: '09', title: 'Financial Audit', desc: 'Run P&L statements, review field cost efficiency, and export farm profitability.' }
  ];

  // Solutions by User Type Map
  const solutionsMap: Record<string, SolutionItem> = {
    'Individual Farmers': {
      title: 'Empowering Family Farms',
      desc: 'Simplify daily farm records and get actionable soil, weather, and market tips to boost crop and livestock yield.',
      modules: ['Crop Planning', 'Weather Tracking', 'Basic Expense Ledger', 'Smart Notifications'],
      workflow: 'Soil Test → Seed Selection → Sowing Logs → Weather Alerts → Direct Sales Offer.'
    },
    'Commercial Farms': {
      title: 'Scale and Operations Control',
      desc: 'Manage thousands of hectares, coordinate high-value fleets, track multi-silo capacities, and optimize input ratios.',
      modules: ['Fleet Tracking', 'Warehouse Batch Sync', 'Employee Shift Log', 'AI Yield Forecast'],
      workflow: 'GPS Field Mapping → Tractor Fleet Tracking → Input Silo Weighing → Batch Harvest Grade → P&L Export.'
    },
    'Dairy Farms': {
      title: 'Livestock and Yield Precision',
      desc: 'Track individual cattle tags, milk volume logs, breeding cycles, health records, and automated feed rations.',
      modules: ['Tag Registration', 'Milk Production Logs', 'Vaccine Schedules', 'Feed Ration Formulas'],
      workflow: 'Cattle Tagging → Milking Yield Record → Mastitis Alerts → Breeding Log → Vet Visit Sync.'
    },
    'Poultry Farms': {
      title: 'Flock Management & Telemetry',
      desc: 'Monitor temperature, feed conversions, egg production, laying rates, mortality logs, and distribution batches.',
      modules: ['Flock Batch Tracking', 'Egg Collection Logs', 'Mortality Charts', 'Silo Feed Monitoring'],
      workflow: 'Chicks Batch Setup → Daily Feed Consumption → Egg Grade Counts → Climate Alerts → Sales Contract.'
    },
    'Greenhouses': {
      title: 'Smart Environmental Control',
      desc: 'Manage indoor humidity, micro-soil sensors, crop pruning cycles, and automated fertigation systems.',
      modules: ['Sensor Telemetry', 'Fertigation Planners', 'Yield per Square Meter', 'Disease Scouting'],
      workflow: 'Sensors Online → Target EC/pH Config → Watering Cycle → Scouting Log → Premium Grade Sorter.'
    },
    'Cooperatives': {
      title: 'Unified Member Warehousing',
      desc: 'Consolidate produce delivery records, manage member audits, run central cold stores, and coordinate bulk sales contracts.',
      modules: ['Member Delivery Ledger', 'Storage In/Out Logs', 'Bulk Price Contracts', 'Settlement Payroll'],
      workflow: 'Member Sacks Weighing → Quality Grade → Silo Storage → Bulk Sale Contract → Member Profit Payout.'
    },
    'Agribusiness Companies': {
      title: 'Supply Chain & Financial Auditing',
      desc: 'Integrate global warehouses, track supplier raw inputs, run compliance audits, and deploy custom API telemetry systems.',
      modules: ['Supply Chain Logs', 'Custom API Access', 'Global Auditing Reports', 'Multi-farm Dashboards'],
      workflow: 'Supplier Contracts → Quality Control → Global Inventory Sync → Compliance Certificate → API Payout ERP.'
    },
    'Agricultural NGOs': {
      title: 'Outreach & Yield Telemetry',
      desc: 'Coordinate outreach teams, distribute training guides, audit seed distribution, and evaluate regional farm impacts.',
      modules: ['Outreach Logs', 'Training Resource Library', 'Impact Evaluation Metrics', 'Offline Farm Sync'],
      workflow: 'Outreach Signup → Training Calendar → Seed Delivery → Crop Scouting Audit → Yield Impact Report.'
    },
    'Government Agencies': {
      title: 'National Yield & Subsidy Management',
      desc: 'Map soil degradation, run national harvest yield predictions, and coordinate fertilizer subsidy programs.',
      modules: ['National Crop Maps', 'Subsidy Audits', 'Soil Degrade Sensors', 'Regional Yield Trends'],
      workflow: 'Satellite Land Scan → Soil Quality Audit → Subsidy Allocation → Local Yield Stats → Food Security Report.'
    }
  };

  // Pricing Plans
  const pricingPlans: PricingPlan[] = [
    {
      name: 'Starter',
      price: '$9',
      period: 'month',
      desc: 'Essential digital ledger tools for smallholder and family farms.',
      features: [
        '1 Farm Managed',
        'Up to 10 Hectares',
        '2 Registered Users',
        'Standard Crop & Livestock logs',
        'Local Weather alerts',
        'Basic expense logging'
      ],
      cta: 'Start Free Trial',
      popular: false
    },
    {
      name: 'Professional',
      price: '$29',
      period: 'month',
      badge: 'Most Popular',
      desc: 'Advanced tools for growing farms needing analytics and storage tracking.',
      features: [
        '3 Farms Managed',
        'Up to 100 Hectares',
        '5 Registered Users',
        'Silo & Warehouse tracking',
        'Detailed Finance & Budgets',
        'Equipment maintenance logs',
        'Reports export (PDF/CSV)',
        'Email & SMS alerts'
      ],
      cta: 'Start Free Trial',
      popular: true
    },
    {
      name: 'Business',
      price: '$79',
      period: 'month',
      desc: 'For commercial farms requiring telemetry, crew tracking, and AI insights.',
      features: [
        '10 Farms Managed',
        'Up to 1,000 Hectares',
        '20 Registered Users',
        'Full employee task payroll',
        'GPS Field activity tracks',
        'AI crop disease diagnosis',
        'Custom API integrations',
        'Priority Phone Support'
      ],
      cta: 'Start Free Trial',
      popular: false
    },
    {
      name: 'Enterprise',
      price: 'Custom',
      period: 'quote',
      desc: 'Complete solution for agribusinesses, cooperatives, and large estates.',
      features: [
        'Unlimited Farms Managed',
        'Unlimited Hectares',
        'Unlimited Registered Users',
        'Custom GIS/satellite mapping',
        'Dedicated server hosting',
        'Custom ERP integrations',
        '24/7 SLA Account Manager',
        'On-site staff onboarding'
      ],
      cta: 'Contact Sales',
      popular: false
    }
  ];

  // FAQ Items
  const faqList: FAQItem[] = [
    { q: 'Is my farm data safe and private?', a: 'Yes. AgriFamm uses bank-grade encryption to secure all data. Your database is isolated, and you retain full ownership of your data. We do not sell or share farm data with third parties.' },
    { q: 'Does AgriFamm support offline access in remote fields?', a: 'Yes. The AgriFamm mobile application caches your forms and data. You can log crop cycles, livestock feeds, or worker tasks without internet. Once you return to network coverage, it syncs automatically.' },
    { q: 'Can I connect AgriFamm to IoT sensors and machinery?', a: 'Absolutely. AgriFamm features REST APIs that connect to smart moisture sensors, greenhouse climate units, and GPS tractor hardware (John Deere, CLAAS, etc.) for real-time dashboard telemetry.' },
    { q: 'How does the billing work? Can I cancel anytime?', a: 'AgriFamm plans are billed monthly or annually. You can switch plans or cancel your subscription at any time from your settings panel. No hidden signup fees.' },
    { q: 'Do you offer onboarding setup assistance for farm employees?', a: 'Yes. For Professional and Business plans, we provide onboarding webinars. Our Enterprise tier includes on-site technicians to map fields, configure storage units, and train supervisors.' },
    { q: 'Can AgriFamm handle mixed farming systems (Crops and Livestock)?', a: 'Yes. AgriFamm is built as a modular unified system. You can run crop records, dairy cattle tags, inventory seeds, and financial accounts side-by-side on a single dashboard.' },
    { q: 'Is the pricing based on hectares or users?', a: 'Pricing is based on subscription tiers which define soft caps on farms, hectares, and users. If your farm exceeds a cap, you can upgrade your plan easily. There are no surprise overage charges.' },
    { q: 'Does AgriFamm support local currencies and measurements?', a: 'Yes. During onboarding, you can set your preferred currency, metric/imperial units (hectares, acres, kilograms, pounds, liters, gallons), and local language.' }
  ];

  return (
    <div className={styles.container}>
      <ScrollProgressBar />
      {/* 1. FIXED HEADER NAVBAR */}
      <header className={`${styles.navbar} ${scrolled ? styles.navbarScrolled : ''}`}>
        <div className={styles.navContent}>
          <div className={styles.navLeft}>
            <Link href="/" className={styles.logo}>
              <Sprout className="w-6 h-6 text-emerald-600" />
              <span className={styles.logoText}>AgriFamm</span>
            </Link>
            
            <nav className={styles.navLinks}>
              <a href="#home">Home</a>
              <a href="#features">Features</a>
              <a href="#solutions">Solutions</a>
              <a href="#dashboard-preview">Dashboard</a>
              <a href="#benefits">Benefits</a>
              <a href="#pricing">Pricing</a>
              <a href="#faq">FAQ</a>
            </nav>
          </div>

          <div className={styles.navRight}>
            {/* Language Selector Dropdown */}
            <div className={styles.langSelector}>
              <button 
                onClick={() => setLangOpen(!langOpen)} 
                className={styles.langButton}
                aria-label="Select language"
              >
                <Globe className="w-4 h-4" />
                <span>{activeLang}</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${langOpen ? 'rotate-180' : ''}`} />
              </button>
              {langOpen && (
                <div className={styles.langDropdown}>
                  {['English', 'Swahili', 'French', 'Spanish'].map((lang) => (
                    <button 
                      key={lang} 
                      onClick={() => {
                        setActiveLang(lang);
                        setLangOpen(false);
                      }}
                      className={styles.langItem}
                    >
                      {activeLang === lang && <Check className="w-3.5 h-3.5 text-emerald-600" />}
                      <span>{lang}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <Link href="/login" className={styles.loginBtn}>Log In</Link>
            <Link href="/register" className={styles.getStartedBtn}>Get Started</Link>

            {/* Mobile Menu Toggle Button */}
            <button 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)} 
              className={styles.mobileToggle}
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className={styles.mobileNav}>
            <a href="#home" onClick={() => setMobileMenuOpen(false)}>Home</a>
            <a href="#features" onClick={() => setMobileMenuOpen(false)}>Features</a>
            <a href="#solutions" onClick={() => setMobileMenuOpen(false)}>Solutions</a>
            <a href="#dashboard-preview" onClick={() => setMobileMenuOpen(false)}>Dashboard</a>
            <a href="#benefits" onClick={() => setMobileMenuOpen(false)}>Benefits</a>
            <a href="#pricing" onClick={() => setMobileMenuOpen(false)}>Pricing</a>
            <a href="#faq" onClick={() => setMobileMenuOpen(false)}>FAQ</a>
            <div className={styles.mobileNavButtons}>
              <Link href="/login" className={styles.mobileLogin}>Log In</Link>
              <Link href="/register" className={styles.mobileRegister}>Get Started</Link>
            </div>
          </div>
        )}
      </header>

      {/* 2. HERO SECTION */}
      <section id="home" className={styles.heroSection}>
        <div className={styles.heroImageBg} />
        <div className={styles.heroOverlay} />
        <div className={styles.heroContent}>
          <div className={styles.heroTag}>
            <Shield className="w-4 h-4 text-emerald-500" />
            <span>Trusted by 14,000+ Farmers Globally</span>
          </div>
          
          <h1 className={styles.heroTitle}>
            Manage Your Farm Smarter with <span className={styles.highlightText}>One Intelligent Platform</span>
          </h1>
          
          <p className={styles.heroDesc}>
            Digitize your agricultural operations. AgriFamm enables farmers, cooperatives, agribusinesses, and commercial farms to monitor crops, track livestock health, manage inventories, audit finances, and coordinate crew tasks from a single secure cloud dashboard.
          </p>

          <div className={styles.heroActions}>
            <Link href="/register" className={styles.heroPrimaryBtn}>
              Start Free Trial <ArrowRight className="w-4 h-4 ml-2" />
            </Link>
            <a href="#pricing" className={styles.heroSecondaryBtn}>Request a Demo</a>
            <a href="#dashboard-preview" className={styles.heroOutlineBtn}>Watch Overview</a>
          </div>

          {/* Key Trust Metrics */}
          <div className={styles.heroMetrics}>
            <div className={styles.metricCard}>
              <span className={styles.metricVal}>14,200+</span>
              <span className={styles.metricLabel}>Farms Managed</span>
            </div>
            <div className={styles.metricCard}>
              <span className={styles.metricVal}>320k+</span>
              <span className={styles.metricLabel}>Hectares Monitored</span>
            </div>
            <div className={styles.metricCard}>
              <span className={styles.metricVal}>45,000</span>
              <span className={styles.metricLabel}>Registered Users</span>
            </div>
            <div className={styles.metricCard}>
              <span className={styles.metricVal}>2.4M Tons</span>
              <span className={styles.metricLabel}>Storage Tracked</span>
            </div>
            <div className={styles.metricCard}>
              <span className={styles.metricVal}>98.4%</span>
              <span className={styles.metricLabel}>CSAT Score</span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. FEATURES OVERVIEW */}
      <section id="features" className={styles.featuresSection}>
        <div className={styles.sectionHeader}>
          <span className={styles.sectionSubtitle}>Core Capabilities</span>
          <h2 className={styles.sectionTitle}>Everything You Need to Run Your Agricultural Business</h2>
          <p className={styles.sectionDesc}>
            AgriFamm brings together modular farm registers and intelligent telemetry trackers, eliminating scattered notebooks and single-purpose spreadsheets.
          </p>
        </div>

        <div className={styles.featuresGrid}>
          {featuresList.map((item) => (
            <div key={item.id} className={styles.featureCard}>
              <div className={`${styles.featureIconBox} ${item.color}`}>
                {item.icon}
              </div>
              <h3 className={styles.featureCardTitle}>{item.title}</h3>
              <p className={styles.featureCardDesc}>{item.desc}</p>
              <div className={styles.featureCardHoverLink}>
                <span>Learn more</span>
                <ChevronRight className="w-4 h-4" />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. FARM OPERATIONS TIMELINE */}
      <section className={styles.timelineSection}>
        <div className={styles.sectionHeader}>
          <span className={styles.sectionSubtitle}>Agricultural Lifecycle</span>
          <h2 className={styles.sectionTitle}>A Unified Workflow, From Soil to Sale</h2>
          <p className={styles.sectionDesc}>
            See how AgriFamm connects tasks dynamically across the season, ensuring complete traceability and inventory sync at every milestone.
          </p>
        </div>

        <div className={styles.timelineContainer}>
          <div className={styles.timelineTrack} />
          <div className={styles.timelineGrid}>
            {timelineSteps.map((step) => (
              <div key={step.step} className={styles.timelineCard}>
                <div className={styles.timelineStepBadge}>
                  <span>{step.step}</span>
                </div>
                <h3 className={styles.timelineCardTitle}>{step.title}</h3>
                <p className={styles.timelineCardDesc}>{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. INTERACTIVE DASHBOARD PREVIEW */}
      <section id="dashboard-preview" className={styles.dashboardSection}>
        <div className={styles.sectionHeader}>
          <span className={styles.sectionSubtitle}>Platform Preview</span>
          <h2 className={styles.sectionTitle}>Control Your Whole Operation From One Room</h2>
          <p className={styles.sectionDesc}>
            Get a glimpse of the AgriFamm interface. Switch tabs below to preview the responsive dashboard widgets and KPI telemetry.
          </p>
        </div>

        <div className={styles.dashboardTabs}>
          {['Crops', 'Livestock', 'Silos & Storage', 'Financials'].map((tab) => (
            <button 
              key={tab}
              onClick={() => setActiveDashboardView(tab)}
              className={`${styles.tabBtn} ${activeDashboardView === tab ? styles.tabBtnActive : ''}`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Browser Mockup */}
        <div className={styles.browserFrame}>
          <div className={styles.browserHeader}>
            <div className={styles.browserDots}>
              <span className={styles.dotRed} />
              <span className={styles.dotYellow} />
              <span className={styles.dotGreen} />
            </div>
            <div className={styles.browserURL}>
              <Lock className="w-3.5 h-3.5 text-emerald-600 mr-1.5" />
              <span>app.agrifamm.com/dashboard/analytics</span>
            </div>
          </div>
          
          <div className={styles.browserBody}>
            {/* Dashboard Mockup Grid */}
            <div className={styles.mockDashboard}>
              {/* Sidebar Mock */}
              <div className={styles.mockSidebar}>
                <div className={styles.mockSidebarLogo}>
                  <Sprout className="w-5 h-5 text-emerald-500" />
                  <span>AgriFamm</span>
                </div>
                <div className={styles.mockSidebarLinks}>
                  <span className={styles.mockActiveLink}>Dashboard</span>
                  <span>Fields & Crops</span>
                  <span>Livestock Registry</span>
                  <span>Storage Silos</span>
                  <span>Inventory Items</span>
                  <span>Workforce Tasks</span>
                  <span>Finance Auditing</span>
                  <span>Settings Panel</span>
                </div>
              </div>

              {/* Main Panel Mock */}
              <div className={styles.mockMainPanel}>
                <div className={styles.mockMainHeader}>
                  <div>
                    <h3 className={styles.mockPanelTitle}>Welcome Back, Farmer Oakwood</h3>
                    <p className={styles.mockPanelSub}>Eastern Valley Farmstead • Active Season 2026</p>
                  </div>
                  <div className={styles.mockWeatherWidget}>
                    <CloudRain className="w-5 h-5 text-sky-500" />
                    <div>
                      <span className={styles.mockWeatherTemp}>24°C</span>
                      <span className={styles.mockWeatherLabel}>Rain in 2 hrs (85%)</span>
                    </div>
                  </div>
                </div>

                {/* Conditional views */}
                {activeDashboardView === 'Crops' && (
                  <div className={styles.mockViewContent}>
                    {/* KPI Cards */}
                    <div className={styles.mockKpiGrid}>
                      <div className={styles.mockKpiCard}>
                        <span className={styles.mockKpiLabel}>Maize Harvest Yield</span>
                        <span className={styles.mockKpiVal}>18.4 Tons/ha</span>
                        <span className={styles.mockKpiTrendGreen}>+12% vs last year</span>
                      </div>
                      <div className={styles.mockKpiCard}>
                        <span className={styles.mockKpiLabel}>Soil Moisture Avg</span>
                        <span className={styles.mockKpiVal}>42.6%</span>
                        <span className={styles.mockKpiLabelSub}>Optimal range</span>
                      </div>
                      <div className={styles.mockKpiCard}>
                        <span className={styles.mockKpiLabel}>Active Hectares Sown</span>
                        <span className={styles.mockKpiVal}>184.2 ha</span>
                        <span className={styles.mockKpiLabelSub}>Maize, Beans, Wheat</span>
                      </div>
                    </div>

                    {/* Chart Mock & Alerts */}
                    <div className={styles.mockGraphGrid}>
                      <div className={styles.mockChartCard}>
                        <h4 className={styles.mockCardTitle}>Yield Forecast by Field (Maize)</h4>
                        <div className={styles.mockChartBars}>
                          <div className={styles.mockBarCol}>
                            <div className={styles.mockBarFill} style={{ height: '70%' }}><span>16.5t</span></div>
                            <span className={styles.mockBarLabel}>North Field</span>
                          </div>
                          <div className={styles.mockBarCol}>
                            <div className={styles.mockBarFill} style={{ height: '90%' }}><span>18.4t</span></div>
                            <span className={styles.mockBarLabel}>Valley Field</span>
                          </div>
                          <div className={styles.mockBarCol}>
                            <div className={styles.mockBarFill} style={{ height: '50%' }}><span>12.2t</span></div>
                            <span className={styles.mockBarLabel}>East Slope</span>
                          </div>
                        </div>
                      </div>

                      <div className={styles.mockAlertCard}>
                        <h4 className={styles.mockCardTitle}>Recent Field Alerts</h4>
                        <div className={styles.mockAlertList}>
                          <div className={styles.mockAlertItemRed}>
                            <Bell className="w-4 h-4" />
                            <div>
                              <span>Armyworm detection warning</span>
                              <span className={styles.mockAlertTime}>Field 3B • Sighted by Agronomist</span>
                            </div>
                          </div>
                          <div className={styles.mockAlertItemAmber}>
                            <Settings className="w-4 h-4" />
                            <div>
                              <span>Irrigation pressure drop</span>
                              <span className={styles.mockAlertTime}>Field 2A Valve • 12 mins ago</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {activeDashboardView === 'Livestock' && (
                  <div className={styles.mockViewContent}>
                    <div className={styles.mockKpiGrid}>
                      <div className={styles.mockKpiCard}>
                        <span className={styles.mockKpiLabel}>Daily Milk Production</span>
                        <span className={styles.mockKpiVal}>1,420 Liters</span>
                        <span className={styles.mockKpiTrendGreen}>+4.2% vs target</span>
                      </div>
                      <div className={styles.mockKpiCard}>
                        <span className={styles.mockKpiLabel}>Total Cattle Tags</span>
                        <span className={styles.mockKpiVal}>182 Head</span>
                        <span className={styles.mockKpiLabelSub}>120 Dairy, 62 Heifers</span>
                      </div>
                      <div className={styles.mockKpiCard}>
                        <span className={styles.mockKpiLabel}>Average Feed Conversion</span>
                        <span className={styles.mockKpiVal}>1.65 ratio</span>
                        <span className={styles.mockKpiLabelSub}>Balanced forage</span>
                      </div>
                    </div>

                    <div className={styles.mockGraphGrid}>
                      <div className={styles.mockChartCard}>
                        <h4 className={styles.mockCardTitle}>Milk Yield Log (Weekly)</h4>
                        <div className={styles.mockChartBars}>
                          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, i) => (
                            <div key={day} className={styles.mockBarCol}>
                              <div className={styles.mockBarFill} style={{ height: `${75 + (i % 3) * 8}%` }}>
                                <span>{1350 + (i % 3) * 40}L</span>
                              </div>
                              <span className={styles.mockBarLabel}>{day}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className={styles.mockAlertCard}>
                        <h4 className={styles.mockCardTitle}>Livestock Notifications</h4>
                        <div className={styles.mockAlertList}>
                          <div className={styles.mockAlertItemAmber}>
                            <Calendar className="w-4 h-4" />
                            <div>
                              <span>12 Vaccinations due tomorrow</span>
                              <span className={styles.mockAlertTime}>Batch B • Foot & Mouth Disease</span>
                            </div>
                          </div>
                          <div className={styles.mockAlertItemGreen}>
                            <Check className="w-4 h-4" />
                            <div>
                              <span>Breeding cycle confirmed</span>
                              <span className={styles.mockAlertTime}>Tag #DE-041 • Success log</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {activeDashboardView === 'Silos & Storage' && (
                  <div className={styles.mockViewContent}>
                    <div className={styles.mockKpiGrid}>
                      <div className={styles.mockKpiCard}>
                        <span className={styles.mockKpiLabel}>Silo 1 (Maize) capacity</span>
                        <span className={styles.mockKpiVal}>84% Filled</span>
                        <span className={styles.mockKpiLabelSub}>840 Tons / 1,000T limit</span>
                      </div>
                      <div className={styles.mockKpiCard}>
                        <span className={styles.mockKpiLabel}>Cold Room Temperature</span>
                        <span className={styles.mockKpiVal}>3.2 °C</span>
                        <span className={styles.mockKpiTrendGreen}>Normal (Target 2-4°C)</span>
                      </div>
                      <div className={styles.mockKpiCard}>
                        <span className={styles.mockKpiLabel}>Total Dispatched Today</span>
                        <span className={styles.mockKpiVal}>42.5 Tons</span>
                        <span className={styles.mockKpiLabelSub}>3 Truckloads dispatched</span>
                      </div>
                    </div>

                    <div className={styles.mockGraphGrid}>
                      <div className={styles.mockChartCard}>
                        <h4 className={styles.mockCardTitle}>Warehouse Capacity Utilization</h4>
                        <div className={styles.mockStorageGauges}>
                          <div className={styles.mockStorageRow}>
                            <span>Silo 1 (Maize)</span>
                            <div className={styles.mockProgressBar}><div className={styles.mockProgressFill} style={{ width: '84%', backgroundColor: 'var(--color-primary-light)' }} /></div>
                            <span>840 / 1000 Tons</span>
                          </div>
                          <div className={styles.mockStorageRow}>
                            <span>Silo 2 (Wheat)</span>
                            <div className={styles.mockProgressBar}><div className={styles.mockProgressFill} style={{ width: '32%', backgroundColor: 'var(--color-accent)' }} /></div>
                            <span>320 / 1000 Tons</span>
                          </div>
                          <div className={styles.mockStorageRow}>
                            <span>Cold Room A (Seed Potatoes)</span>
                            <div className={styles.mockProgressBar}><div className={styles.mockProgressFill} style={{ width: '60%', backgroundColor: 'var(--color-warning)' }} /></div>
                            <span>60 / 100 Tons</span>
                          </div>
                        </div>
                      </div>

                      <div className={styles.mockAlertCard}>
                        <h4 className={styles.mockCardTitle}>Dispatch Logs</h4>
                        <div className={styles.mockAlertList}>
                          <div className={styles.mockAlertItemGreen}>
                            <Warehouse className="w-4 h-4" />
                            <div>
                              <span>Stock Received: 15 Tons Seed Corn</span>
                              <span className={styles.mockAlertTime}>Stored in Seed Locker B • 1 hr ago</span>
                            </div>
                          </div>
                          <div className={styles.mockAlertItemRed}>
                            <Bell className="w-4 h-4" />
                            <div>
                              <span>Silo 1 Temp High Warning (5.8°C)</span>
                              <span className={styles.mockAlertTime}>Aeration fan auto-started</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {activeDashboardView === 'Financials' && (
                  <div className={styles.mockViewContent}>
                    <div className={styles.mockKpiGrid}>
                      <div className={styles.mockKpiCard}>
                        <span className={styles.mockKpiLabel}>Monthly Revenue</span>
                        <span className={styles.mockKpiVal}>$24,500</span>
                        <span className={styles.mockKpiTrendGreen}>+18.2% vs budget</span>
                      </div>
                      <div className={styles.mockKpiCard}>
                        <span className={styles.mockKpiLabel}>Operating Expenses</span>
                        <span className={styles.mockKpiVal}>$11,200</span>
                        <span className={styles.mockKpiLabelSub}>Fertilizer, Diesel, Labor</span>
                      </div>
                      <div className={styles.mockKpiCard}>
                        <span className={styles.mockKpiLabel}>Projected Farm Profit</span>
                        <span className={styles.mockKpiVal}>$13,300</span>
                        <span className={styles.mockKpiTrendGreen}>54.2% Net Margin</span>
                      </div>
                    </div>

                    <div className={styles.mockGraphGrid}>
                      <div className={styles.mockChartCard}>
                        <h4 className={styles.mockCardTitle}>Cash Flow Trends (Q2)</h4>
                        <div className={styles.mockChartBars}>
                          <div className={styles.mockBarCol}>
                            <div className={styles.mockBarFill} style={{ height: '40%' }}><span>$8k</span></div>
                            <span className={styles.mockBarLabel}>April</span>
                          </div>
                          <div className={styles.mockBarCol}>
                            <div className={styles.mockBarFill} style={{ height: '75%' }}><span>$15k</span></div>
                            <span className={styles.mockBarLabel}>May</span>
                          </div>
                          <div className={styles.mockBarCol}>
                            <div className={styles.mockBarFill} style={{ height: '95%' }}><span>$24k</span></div>
                            <span className={styles.mockBarLabel}>June</span>
                          </div>
                        </div>
                      </div>

                      <div className={styles.mockAlertCard}>
                        <h4 className={styles.mockCardTitle}>Expense Approvals</h4>
                        <div className={styles.mockAlertList}>
                          <div className={styles.mockAlertItemGreen}>
                            <Check className="w-4 h-4" />
                            <div>
                              <span>Fertilizer Invoice Approved</span>
                              <span className={styles.mockAlertTime}>$4,200 paid to AgroChem Corp</span>
                            </div>
                          </div>
                          <div className={styles.mockAlertItemRed}>
                            <Bell className="w-4 h-4" />
                            <div>
                              <span>Fuel Budget Alert</span>
                              <span className={styles.mockAlertTime}>Diesel expense exceeded by 8%</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. BENEFITS SECTION */}
      <section id="benefits" className={styles.benefitsSection}>
        <div className={styles.sectionHeader}>
          <span className={styles.sectionSubtitle}>Why Choose AgriFamm</span>
          <h2 className={styles.sectionTitle}>Empowering Your Fields with Measurable Value</h2>
          <p className={styles.sectionDesc}>
            Going digital is not just about keeping records—it is about optimizing your daily margins, eliminating inventory waste, and securing food supply traceability.
          </p>
        </div>

        <div className={styles.benefitsGrid}>
          <div className={styles.benefitCard}>
            <div className={styles.benefitIconBox}>
              <TrendingUp className="w-6 h-6 text-emerald-600" />
            </div>
            <h3 className={styles.benefitCardTitle}>Increase Crop Productivity</h3>
            <p className={styles.benefitCardDesc}>
              Track crop timelines and utilize soil sensor integrations to apply fertilizer exactly when needed, increasing average yields by up to 15% per hectare.
            </p>
          </div>

          <div className={styles.benefitCard}>
            <div className={styles.benefitIconBox}>
              <DollarSign className="w-6 h-6 text-emerald-600" />
            </div>
            <h3 className={styles.benefitCardTitle}>Reduce Operational Costs</h3>
            <p className={styles.benefitCardDesc}>
              Avoid machinery breakdowns with service reminders, trace fuel logs, and schedule workforce shifts to reduce overall operating overheads by 12%.
            </p>
          </div>

          <div className={styles.benefitCard}>
            <div className={styles.benefitIconBox}>
              <Warehouse className="w-6 h-6 text-emerald-600" />
            </div>
            <h3 className={styles.benefitCardTitle}>Minimize Post-Harvest Losses</h3>
            <p className={styles.benefitCardDesc}>
              Monitor cold room temperatures and silo moisture levels to trigger smart fans before mold sets in, protecting your stock from storage damage.
            </p>
          </div>

          <div className={styles.benefitCard}>
            <div className={styles.benefitIconBox}>
              <Package className="w-6 h-6 text-emerald-600" />
            </div>
            <h3 className={styles.benefitCardTitle}>Improve Inventory Accuracy</h3>
            <p className={styles.benefitCardDesc}>
              Eliminate double-purchases of chemicals and seed packets. Check live warehouse stock volumes on your mobile device before ordering from suppliers.
            </p>
          </div>

          <div className={styles.benefitCard}>
            <div className={styles.benefitIconBox}>
              <Users className="w-6 h-6 text-emerald-600" />
            </div>
            <h3 className={styles.benefitCardTitle}>Simplify Workforce Management</h3>
            <p className={styles.benefitCardDesc}>
              Assign tasks directly to field supervisors, audit work completion times, and calculate salary payouts seamlessly with integrated payroll logs.
            </p>
          </div>

          <div className={styles.benefitCard}>
            <div className={styles.benefitIconBox}>
              <Shield className="w-6 h-6 text-emerald-600" />
            </div>
            <h3 className={styles.benefitCardTitle}>Enhance Financial Transparency</h3>
            <p className={styles.benefitCardDesc}>
              Map expenses directly to crop types and cattle batches. Instantly evaluate which fields are profitable and identify where resources are leaking.
            </p>
          </div>
        </div>
      </section>

      {/* 7. SOLUTIONS BY USER TYPE */}
      <section id="solutions" className={styles.solutionsSection}>
        <div className={styles.sectionHeader}>
          <span className={styles.sectionSubtitle}>Tailored Solutions</span>
          <h2 className={styles.sectionTitle}>Built for Your Specific Agricultural Needs</h2>
          <p className={styles.sectionDesc}>
            AgriFamm adapts to your scale and production focus. Select your operation model below to see how our workflows match.
          </p>
        </div>

        <div className={styles.solutionsContainer}>
          <div className={styles.solutionsTabsGrid}>
            {Object.keys(solutionsMap).map((type) => (
              <button
                key={type}
                onClick={() => setActiveUserType(type)}
                className={`${styles.solutionTabBtn} ${activeUserType === type ? styles.solutionTabBtnActive : ''}`}
              >
                {type}
              </button>
            ))}
          </div>

          <div className={styles.solutionDetailCard}>
            <div className={styles.solutionDetailLeft}>
              <h3 className={styles.solutionDetailTitle}>{solutionsMap[activeUserType].title}</h3>
              <p className={styles.solutionDetailDesc}>{solutionsMap[activeUserType].desc}</p>
              
              <div className={styles.solutionWorkflowSection}>
                <h4 className={styles.solutionSectionSubTitle}>Recommended Lifecycle Path</h4>
                <div className={styles.solutionWorkflowBox}>
                  <Activity className="w-4 h-4 text-emerald-600 mr-2 shrink-0" />
                  <span>{solutionsMap[activeUserType].workflow}</span>
                </div>
              </div>
            </div>

            <div className={styles.solutionDetailRight}>
              <h4 className={styles.solutionSectionSubTitle}>Featured Core Modules</h4>
              <div className={styles.solutionModulesGrid}>
                {solutionsMap[activeUserType].modules.map((mod) => (
                  <div key={mod} className={styles.solutionModuleItem}>
                    <Check className="w-4 h-4 text-emerald-600 mr-2" />
                    <span>{mod}</span>
                  </div>
                ))}
              </div>
              <Link href="/register" className={styles.solutionCtaBtn}>
                Get Onboarded as {activeUserType}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 8. TESTIMONIALS & PARTNERS */}
      <section className={styles.testimonialsSection}>
        <div className={styles.sectionHeader}>
          <span className={styles.sectionSubtitle}>Testimonials</span>
          <h2 className={styles.sectionTitle}>What Modern Farmers Are Saying</h2>
          <p className={styles.sectionDesc}>
            From family crop fields to multi-national agricultural cooperations, see how AgriFamm is changing daily work lives.
          </p>
        </div>

        <div className={styles.testimonialsGrid}>
          <div className={styles.testimonialCard}>
            <div className={styles.testimonialStars}>
              {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />)}
            </div>
            <p className={styles.testimonialText}>
              "Before AgriFamm, tracking animal health and dairy yields was a nightmare of loose pages. Now we scan cattle tags, log yields, and trace feed conversions on a single dashboard. Our milk production went up by 14%."
            </p>
            <div className={styles.testimonialUser}>
              <div className={styles.testimonialAvatarMock}>JM</div>
              <div>
                <h4 className={styles.testimonialUserName}>John Miller</h4>
                <p className={styles.testimonialUserSub}>Owner, GreenValley Dairy Farm • 120 head</p>
              </div>
            </div>
          </div>

          <div className={styles.testimonialCard}>
            <div className={styles.testimonialStars}>
              {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />)}
            </div>
            <p className={styles.testimonialText}>
              "Managing 400 hectares of maize across separate fields used to require constant driving. With AgriFamm's satellite weather updates and soil moisture logs, we water precisely and prevent disease spread. A game-changer."
            </p>
            <div className={styles.testimonialUser}>
              <div className={styles.testimonialAvatarMock}>HA</div>
              <div>
                <h4 className={styles.testimonialUserName}>Helen Adams</h4>
                <p className={styles.testimonialUserSub}>Manager, OakRidge Commercial Grain Farm</p>
              </div>
            </div>
          </div>

          <div className={styles.testimonialCard}>
            <div className={styles.testimonialStars}>
              {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />)}
            </div>
            <p className={styles.testimonialText}>
              "Consolidating grain deliveries from our 80 local member farms used to take weeks of calculations. AgriFamm centralizes silo capacity, generates batch invoices, and calculates member settlement payouts automatically."
            </p>
            <div className={styles.testimonialUser}>
              <div className={styles.testimonialAvatarMock}>MK</div>
              <div>
                <h4 className={styles.testimonialUserName}>Marcus Kamau</h4>
                <p className={styles.testimonialUserSub}>Director, Rift Valley Farmer Cooperative</p>
              </div>
            </div>
          </div>
        </div>

        {/* Partner Logos */}
        <div className={styles.partnerSection}>
          <p className={styles.partnerTitle}>IN COLLABORATION WITH LEADING AGRICULTURAL INSTITUTIONS</p>
          <div className={styles.partnerLogos}>
            <span>AgriTech Global</span>
            <span>GreenEarth Foundation</span>
            <span>Eastern Grain Board</span>
            <span>SoilScience Institute</span>
            <span>Harvest Trust Org</span>
          </div>
        </div>
      </section>

      {/* 9. PRICING SECTION */}
      <section id="pricing" className={styles.pricingSection}>
        <div className={styles.sectionHeader}>
          <span className={styles.sectionSubtitle}>Subscription Plans</span>
          <h2 className={styles.sectionTitle}>Simple, Transparent Pricing</h2>
          <p className={styles.sectionDesc}>
            Select the plan that fits your farm scale. All plans start with a 14-day free trial. No credit card required to start.
          </p>
        </div>

        <div className={styles.pricingGrid}>
          {pricingPlans.map((plan) => (
            <div 
              key={plan.name} 
              className={`${styles.pricingCard} ${plan.popular ? styles.pricingCardPopular : ''}`}
            >
              {plan.badge && <span className={styles.pricingBadge}>{plan.badge}</span>}
              <div className={styles.pricingCardHeader}>
                <h3 className={styles.pricingCardName}>{plan.name}</h3>
                <div className={styles.pricingPriceBox}>
                  <span className={styles.priceVal}>{plan.price}</span>
                  {plan.period && <span className={styles.pricePeriod}>/{plan.period}</span>}
                </div>
                <p className={styles.pricingCardDesc}>{plan.desc}</p>
              </div>

              <div className={styles.pricingFeaturesList}>
                {plan.features.map((feat) => (
                  <div key={feat} className={styles.pricingFeatureItem}>
                    <Check className="w-4 h-4 text-emerald-600 mr-2 shrink-0" />
                    <span>{feat}</span>
                  </div>
                ))}
              </div>

              <Link 
                href={plan.name === 'Enterprise' ? 'mailto:sales@agrifamm.com' : '/register'}
                className={`${styles.pricingCtaBtn} ${plan.popular ? styles.pricingCtaBtnPopular : ''}`}
              >
                {plan.cta}
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* 10. FREQUENTLY ASKED QUESTIONS */}
      <section id="faq" className={styles.faqSection}>
        <div className={styles.sectionHeader}>
          <span className={styles.sectionSubtitle}>Help Center</span>
          <h2 className={styles.sectionTitle}>Frequently Asked Questions</h2>
          <p className={styles.sectionDesc}>
            Have questions about integrations, security, or remote access? Browse our most common queries below.
          </p>
        </div>

        <div className={styles.faqContainer}>
          {faqList.map((faq, i) => (
            <div key={i} className={styles.faqAccordionItem}>
              <button 
                onClick={() => toggleFAQ(i)} 
                className={styles.faqHeaderBtn}
                aria-expanded={openFAQ === i}
              >
                <span>{faq.q}</span>
                <Plus className={`w-4 h-4 transition-transform ${openFAQ === i ? 'rotate-45' : ''}`} />
              </button>
              <div className={`${styles.faqBody} ${openFAQ === i ? styles.faqBodyExpanded : ''}`}>
                <p className={styles.faqAnswerText}>{faq.a}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 11. BOTTOM CTA BANNER */}
      <section className={styles.ctaBannerSection}>
        <div className={styles.ctaBannerContent}>
          <h2 className={styles.ctaTitle}>Transform Your Farm with Smart Technology Today</h2>
          <p className={styles.ctaDesc}>
            Join over 14,000 farmers and agribusinesses digitizing crop cycles, livestock tag sheets, inventories, and profit charts. Start your 14-day free trial now.
          </p>
          <div className={styles.ctaActions}>
            <Link href="/register" className={styles.ctaPrimaryBtn}>Create Free Account</Link>
            <a href="#pricing" className={styles.ctaSecondaryBtn}>Request a Personalized Demo</a>
          </div>
        </div>
      </section>

      {/* 12. COMPREHENSIVE FOOTER */}
      <footer className={styles.footer}>
        <div className={styles.footerMain}>
          {/* Logo & Newsletter Column */}
          <div className={styles.footerLogoCol}>
            <Link href="/" className={styles.logo}>
              <Sprout className="w-5 h-5 text-emerald-500" />
              <span className={styles.logoText}>AgriFamm</span>
            </Link>
            <p className={styles.footerBio}>
              The unified cloud operating system designed for modern agriculture. Trace crops, livestock health, inventory, and cash flow in real-time.
            </p>
            {/* Newsletter form */}
            <form onSubmit={(e) => e.preventDefault()} className={styles.newsletterForm}>
              <label htmlFor="newsletter-email" className="sr-only">Newsletter Email</label>
              <input 
                id="newsletter-email"
                type="email" 
                placeholder="Subscribe to our newsletter" 
                className={styles.newsletterInput}
                required
              />
              <button type="submit" className={styles.newsletterBtn} aria-label="Subscribe">
                <ChevronRight className="w-4 h-4" />
              </button>
            </form>
          </div>

          {/* Nav columns */}
          <div className={styles.footerLinksCol}>
            <h4>Product</h4>
            <a href="#features">Farm Management</a>
            <a href="#features">Crop Timelines</a>
            <a href="#features">Livestock Tags</a>
            <a href="#features">Silo Capacities</a>
            <a href="#pricing">Pricing Plans</a>
          </div>

          <div className={styles.footerLinksCol}>
            <h4>Company</h4>
            <a href="#benefits">About Us</a>
            <a href="#benefits">Our Mission</a>
            <a href="#benefits">Sustainability</a>
            <a href="#testimonials">Careers</a>
            <a href="#home">Blog Articles</a>
          </div>

          <div className={styles.footerLinksCol}>
            <h4>Support</h4>
            <a href="#faq">FAQ Help Center</a>
            <a href="#faq">API Documentation</a>
            <a href="#faq">Offline Guide</a>
            <a href="#pricing">Request Demo</a>
            <a href="mailto:support@agrifamm.com">Contact Support</a>
          </div>

          <div className={styles.footerLinksCol}>
            <h4>Legal</h4>
            <a href="#home">Privacy Policy</a>
            <a href="#home">Terms of Service</a>
            <a href="#home">Cookie Policy</a>
            <a href="#home">Data Security</a>
          </div>
        </div>

        <div className={styles.footerBottom}>
          <p>© {new Date().getFullYear()} AgriFamm Inc. All rights reserved. Built for sustainable agriculture.</p>
          <div className={styles.footerLocations}>
            <span>HQ: Nairobi, Kenya</span>
            <span>•</span>
            <span>Branch: Austin, Texas</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
