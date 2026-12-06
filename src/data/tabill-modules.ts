export type TabillModuleId =
  | 'dashboard'
  | 'pos'
  | 'tables'
  | 'orders'
  | 'menu'
  | 'kot'
  | 'inventory'
  | 'recipes'
  | 'wastage'
  | 'expenses'
  | 'reservations'
  | 'customers'
  | 'reports'
  | 'staff'
  | 'system-modules'
  | 'settings';

export type TabillSidebarGroup = 'OPERATIONS' | 'MANAGEMENT' | 'ADMIN';

export type TabillMarketingGroup =
  | 'Restaurant Operations'
  | 'Restaurant Management'
  | 'Administration';

export interface TabillModuleDef {
  id: TabillModuleId;
  label: string;
  sidebarGroup: TabillSidebarGroup;
  marketingGroup: TabillMarketingGroup;
  shortDesc: string;
  viewSubtitle: string;
  icon:
    | 'dashboard'
    | 'pos'
    | 'tables'
    | 'orders'
    | 'menu'
    | 'kot'
    | 'inventory'
    | 'recipes'
    | 'wastage'
    | 'expenses'
    | 'reservations'
    | 'customers'
    | 'reports'
    | 'staff'
    | 'modules'
    | 'settings';
}

export const TABILL_MODULES: TabillModuleDef[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    sidebarGroup: 'OPERATIONS',
    marketingGroup: 'Restaurant Operations',
    shortDesc:
      'Get an overview of available restaurant activity and business indicators.',
    viewSubtitle: 'Daily overview · Outlet metrics',
    icon: 'dashboard',
  },
  {
    id: 'pos',
    label: 'POS',
    sidebarGroup: 'OPERATIONS',
    marketingGroup: 'Restaurant Operations',
    shortDesc:
      'Manage restaurant orders and billing through a dedicated point-of-sale interface.',
    viewSubtitle: 'Counter order entry & billing',
    icon: 'pos',
  },
  {
    id: 'tables',
    label: 'Tables',
    sidebarGroup: 'OPERATIONS',
    marketingGroup: 'Restaurant Operations',
    shortDesc:
      'Organize dining tables and restaurant service activities.',
    viewSubtitle: 'Dining floor plan · 10 tables',
    icon: 'tables',
  },
  {
    id: 'orders',
    label: 'Orders',
    sidebarGroup: 'OPERATIONS',
    marketingGroup: 'Restaurant Operations',
    shortDesc: 'View and manage customer order records.',
    viewSubtitle: 'Active & completed order log',
    icon: 'orders',
  },
  {
    id: 'menu',
    label: 'Menu',
    sidebarGroup: 'MANAGEMENT',
    marketingGroup: 'Restaurant Management',
    shortDesc:
      'Maintain restaurant food items, categories and menu information.',
    viewSubtitle: 'Food categories & item pricing',
    icon: 'menu',
  },
  {
    id: 'kot',
    label: 'KOT / Kitchen',
    sidebarGroup: 'MANAGEMENT',
    marketingGroup: 'Restaurant Management',
    shortDesc:
      'Organize kitchen order tickets and food preparation activities.',
    viewSubtitle: 'Kitchen Order Tickets by station',
    icon: 'kot',
  },
  {
    id: 'inventory',
    label: 'Inventory',
    sidebarGroup: 'MANAGEMENT',
    marketingGroup: 'Restaurant Management',
    shortDesc: 'Maintain ingredient and stock records.',
    viewSubtitle: 'Ingredient stock ledger',
    icon: 'inventory',
  },
  {
    id: 'recipes',
    label: 'Recipes (BOM)',
    sidebarGroup: 'MANAGEMENT',
    marketingGroup: 'Restaurant Management',
    shortDesc:
      'Organize recipe ingredients and menu item requirements.',
    viewSubtitle: 'Menu item bill of materials',
    icon: 'recipes',
  },
  {
    id: 'wastage',
    label: 'Food Wastage',
    sidebarGroup: 'MANAGEMENT',
    marketingGroup: 'Restaurant Management',
    shortDesc: 'Record and monitor wasted food and ingredients.',
    viewSubtitle: 'Prep & spoilage wastage log',
    icon: 'wastage',
  },
  {
    id: 'expenses',
    label: 'Expenses',
    sidebarGroup: 'MANAGEMENT',
    marketingGroup: 'Restaurant Management',
    shortDesc:
      'Maintain organized restaurant operating expense records.',
    viewSubtitle: 'Daily operating expenses in ₹',
    icon: 'expenses',
  },
  {
    id: 'reservations',
    label: 'Reservations',
    sidebarGroup: 'MANAGEMENT',
    marketingGroup: 'Restaurant Management',
    shortDesc:
      'Manage restaurant reservation and booking information.',
    viewSubtitle: 'Upcoming dining bookings',
    icon: 'reservations',
  },
  {
    id: 'customers',
    label: 'Customers',
    sidebarGroup: 'MANAGEMENT',
    marketingGroup: 'Restaurant Management',
    shortDesc:
      'Maintain customer records within the restaurant management platform.',
    viewSubtitle: 'Guest directory & visit history',
    icon: 'customers',
  },
  {
    id: 'reports',
    label: 'Reports',
    sidebarGroup: 'ADMIN',
    marketingGroup: 'Administration',
    shortDesc:
      'Access available sales and operational reports to support business decisions.',
    viewSubtitle: 'Sales & expense summaries',
    icon: 'reports',
  },
  {
    id: 'staff',
    label: 'Staff & Roles',
    sidebarGroup: 'ADMIN',
    marketingGroup: 'Administration',
    shortDesc: 'Manage staff access and role-based permissions.',
    viewSubtitle: 'Role access & shift assignments',
    icon: 'staff',
  },
  {
    id: 'system-modules',
    label: 'System Modules',
    sidebarGroup: 'ADMIN',
    marketingGroup: 'Administration',
    shortDesc:
      'Configure available application modules according to supported settings.',
    viewSubtitle: 'Outlet feature toggles',
    icon: 'modules',
  },
  {
    id: 'settings',
    label: 'Settings & Print',
    sidebarGroup: 'ADMIN',
    marketingGroup: 'Administration',
    shortDesc:
      'Manage application preferences and printing configurations.',
    viewSubtitle: 'Receipt & KOT slip preview',
    icon: 'settings',
  },
];

export const SIDEBAR_GROUP_ORDER: TabillSidebarGroup[] = [
  'OPERATIONS',
  'MANAGEMENT',
  'ADMIN',
];

export const MARKETING_GROUP_ORDER: TabillMarketingGroup[] = [
  'Restaurant Operations',
  'Restaurant Management',
  'Administration',
];
