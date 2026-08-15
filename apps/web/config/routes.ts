export interface RouteConfig {
  path: string;
  name: string;
  shortTitle: string;
  subtitle: string;
  iconName: string;
  category: 'core' | 'operations' | 'management' | 'advanced' | 'system';
  isProtected: boolean;
  accentColor?: string;
}

export const ROUTE_CONFIGS: RouteConfig[] = [
  {
    path: '/dashboard',
    name: 'Executive Cockpit',
    shortTitle: 'Dashboard',
    subtitle: 'Real-time overview of enterprise farm metrics, weather telemetry, and operational status.',
    iconName: 'LayoutDashboard',
    category: 'core',
    isProtected: true,
  },
  {
    path: '/agricopilot',
    name: 'AgriCoPilot AI Command',
    shortTitle: 'AgriCoPilot AI',
    subtitle: 'AI-powered agronomy decisions, predictive analytics, and natural language farm insights.',
    iconName: 'Sparkles',
    category: 'advanced',
    isProtected: true,
    accentColor: '#10B981',
  },
  {
    path: '/farms',
    name: 'Farms Overview',
    shortTitle: 'Farms',
    subtitle: 'Manage your agricultural plots, commercial headquarters, and associated fields.',
    iconName: 'Home',
    category: 'core',
    isProtected: true,
  },
  {
    path: '/digitaltwin',
    name: 'Farm Digital Twin 3D',
    shortTitle: 'Digital Twin',
    subtitle: 'Interactive 3D geospatial visualization of physical land, crops, and infrastructure assets.',
    iconName: 'Layers',
    category: 'advanced',
    isProtected: true,
    accentColor: '#6366F1',
  },
  {
    path: '/fields',
    name: 'Fields & Land Mapping',
    shortTitle: 'Fields & Maps',
    subtitle: 'Geospatial mapping, allocated livestock grazing, soil profiles, and NPK telemetry.',
    iconName: 'MapPin',
    category: 'core',
    isProtected: true,
  },
  {
    path: '/crops',
    name: 'Crops & Agronomy',
    shortTitle: 'Crops',
    subtitle: 'Crop varieties, planting schedules, growth stage tracking, and harvest yields.',
    iconName: 'Sprout',
    category: 'operations',
    isProtected: true,
  },
  {
    path: '/livestock',
    name: 'Livestock Registry',
    shortTitle: 'Livestock',
    subtitle: 'Herd tracking, health logs, breeding records, pasture allocation, and yield production.',
    iconName: 'Beef',
    category: 'operations',
    isProtected: true,
  },
  {
    path: '/marketplace',
    name: 'Marketplace & Sales',
    shortTitle: 'Marketplace',
    subtitle: 'Direct farm produce sales, buyers catalog, market commodity prices, and orders.',
    iconName: 'Package',
    category: 'management',
    isProtected: true,
  },
  {
    path: '/storage',
    name: 'Storage & Silos',
    shortTitle: 'Storage & Silos',
    subtitle: 'Silo capacity, temperature & humidity monitoring, and grain storage inventory.',
    iconName: 'Warehouse',
    category: 'operations',
    isProtected: true,
  },
  {
    path: '/inventory',
    name: 'Inventory & Inputs',
    shortTitle: 'Inventory',
    subtitle: 'Seeds, fertilizers, agrochemicals, supplies stock, and automated reorder alerts.',
    iconName: 'Package',
    category: 'operations',
    isProtected: true,
  },
  {
    path: '/finance',
    name: 'Finance & Cost Centers',
    shortTitle: 'Finance',
    subtitle: 'Income statements, input expenses, crop profitability, cash flow, and financial reports.',
    iconName: 'DollarSign',
    category: 'management',
    isProtected: true,
  },
  {
    path: '/equipment',
    name: 'Equipment & Fleet',
    shortTitle: 'Equipment',
    subtitle: 'Tractors, machinery maintenance schedules, fuel consumption, and asset telemetry.',
    iconName: 'Wrench',
    category: 'operations',
    isProtected: true,
  },
  {
    path: '/workforce',
    name: 'Workforce & HR',
    shortTitle: 'Workforce',
    subtitle: 'Farm personnel management, shift assignments, labor costs, and task dispatching.',
    iconName: 'Users',
    category: 'management',
    isProtected: true,
  },
  {
    path: '/tasks',
    name: 'Tasks & Calendar',
    shortTitle: 'Tasks & Calendar',
    subtitle: 'Operational task assignments, field work schedule, and priority activity tracking.',
    iconName: 'Calendar',
    category: 'operations',
    isProtected: true,
  },
  {
    path: '/weather',
    name: 'Weather & Telemetry',
    shortTitle: 'Weather',
    subtitle: 'Microclimate forecasts, precipitation probability, soil moisture sensor data, and alerts.',
    iconName: 'CloudSun',
    category: 'core',
    isProtected: true,
  },
  {
    path: '/reports',
    name: 'Reports & Analytics',
    shortTitle: 'Reports & Analytics',
    subtitle: 'Cross-module yield analysis, financial performance audits, and exportable PDF/CSV reports.',
    iconName: 'BarChart3',
    category: 'management',
    isProtected: true,
  },
  {
    path: '/alerts',
    name: 'Alerts & Notifications',
    shortTitle: 'Alerts',
    subtitle: 'System alerts, weather warnings, low inventory notices, and urgent task reminders.',
    iconName: 'Bell',
    category: 'system',
    isProtected: true,
  },
  {
    path: '/uploads',
    name: 'Camera & Document Uploads',
    shortTitle: 'Photos & Uploads',
    subtitle: 'Capture live crop photographs using device camera and upload farm lab reports.',
    iconName: 'Camera',
    category: 'operations',
    isProtected: true,
  },
  {
    path: '/settings',
    name: 'Enterprise Settings',
    shortTitle: 'Settings',
    subtitle: 'Organization details, member permissions, billing subscriptions, and integrations.',
    iconName: 'Settings',
    category: 'system',
    isProtected: true,
  },
  {
    path: '/profile',
    name: 'User Profile',
    shortTitle: 'Profile',
    subtitle: 'Personal security, notification preferences, user avatar, and contact information.',
    iconName: 'User',
    category: 'system',
    isProtected: true,
  },
];

export function getRouteByPath(pathname: string): RouteConfig | undefined {
  return ROUTE_CONFIGS.find(r => r.path === pathname || (r.path !== '/' && pathname.startsWith(`${r.path}/`)));
}

export function getProtectedRoutes(): string[] {
  return ROUTE_CONFIGS.filter(r => r.isProtected).map(r => r.path);
}
