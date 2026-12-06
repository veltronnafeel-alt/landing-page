export interface MenuItem {
  id: string;
  name: string;
  category: 'South Indian' | 'Tandoor' | 'Mains' | 'Beverages';
  price: number;
  veg: boolean;
  code: string;
  available: boolean;
}

export interface TableItem {
  id: string;
  label: string;
  zone: 'Main Hall' | 'Courtyard';
  seats: number;
  status: 'Available' | 'Occupied' | 'Billing' | 'Reserved';
  orderNo?: string;
  amount?: number;
  guest?: string;
}

export interface OrderRecord {
  id: string;
  time: string;
  type: 'Dine-in' | 'Takeaway';
  tableOrGuest: string;
  itemsSummary: string;
  amount: number;
  status: 'Preparing' | 'Ready' | 'Billed';
}

export interface KotTicket {
  id: string;
  orderId: string;
  table: string;
  station: 'South Counter' | 'Tandoor' | 'Main Kitchen' | 'Beverages';
  elapsed: string;
  status: 'Queued' | 'Preparing' | 'Ready';
  items: { name: string; qty: number; note?: string }[];
}

export interface InventoryItem {
  id: string;
  name: string;
  category: 'Dry Store' | 'Dairy' | 'Produce' | 'Beverage';
  qty: number;
  unit: string;
  storage: string;
  status: 'Stocked' | 'Monitor';
}

export interface RecipeBomItem {
  id: string;
  dishName: string;
  category: string;
  portionYield: string;
  ingredients: { name: string; qty: string; unitCost: number }[];
}

export interface WastageRecord {
  id: string;
  date: string;
  item: string;
  qty: string;
  reason: 'Prep trim' | 'Spoilage' | 'Plate return';
  estimatedLoss: number;
}

export interface ExpenseRecord {
  id: string;
  date: string;
  title: string;
  category: 'Ingredients' | 'Utilities' | 'Packaging' | 'Kitchen Supplies';
  amount: number;
}

export interface ReservationRecord {
  id: string;
  guest: string;
  time: string;
  partySize: number;
  table: string;
  area: string;
  status: 'Confirmed' | 'Seated' | 'Waitlist';
}

export interface CustomerRecord {
  id: string;
  name: string;
  visits: number;
  preference: string;
  lastVisit: string;
  sampleSpend: number;
}

export interface StaffRoleRecord {
  id: string;
  member: string;
  role: 'Super Admin' | 'Cashier' | 'Captain' | 'Kitchen Lead';
  scope: string;
  shift: string;
}

export const DEMO_MENU_ITEMS: MenuItem[] = [
  {
    id: 'm1',
    name: 'Ghee Roast Masala Dosa',
    category: 'South Indian',
    price: 160,
    veg: true,
    code: 'SI-01',
    available: true,
  },
  {
    id: 'm2',
    name: 'Idli Vada Sambar Combo',
    category: 'South Indian',
    price: 120,
    veg: true,
    code: 'SI-04',
    available: true,
  },
  {
    id: 'm3',
    name: 'Madras Filter Coffee',
    category: 'Beverages',
    price: 60,
    veg: true,
    code: 'BV-02',
    available: true,
  },
  {
    id: 'm4',
    name: 'Paneer Tikka Platter',
    category: 'Tandoor',
    price: 290,
    veg: true,
    code: 'TD-03',
    available: true,
  },
  {
    id: 'm5',
    name: 'Garlic Butter Naan',
    category: 'Tandoor',
    price: 75,
    veg: true,
    code: 'TD-09',
    available: true,
  },
  {
    id: 'm6',
    name: 'Chettinad Pepper Chicken',
    category: 'Mains',
    price: 340,
    veg: false,
    code: 'MN-02',
    available: true,
  },
  {
    id: 'm7',
    name: 'Veg Dum Biryani',
    category: 'Mains',
    price: 260,
    veg: true,
    code: 'MN-07',
    available: true,
  },
  {
    id: 'm8',
    name: 'Fresh Lime Soda',
    category: 'Beverages',
    price: 80,
    veg: true,
    code: 'BV-06',
    available: true,
  },
];

export const INITIAL_CART_QUANTITIES: Record<string, number> = {
  m1: 2,
  m3: 2,
  m4: 1,
};

export const DEMO_TABLES: TableItem[] = [
  { id: 't1', label: 'T-01', zone: 'Main Hall', seats: 4, status: 'Occupied', orderNo: '#1042', amount: 890, guest: 'Karthik N.' },
  { id: 't2', label: 'T-02', zone: 'Main Hall', seats: 2, status: 'Available' },
  { id: 't3', label: 'T-03', zone: 'Main Hall', seats: 4, status: 'Billing', orderNo: '#1038', amount: 1420, guest: 'Meenakshi R.' },
  { id: 't4', label: 'T-04', zone: 'Main Hall', seats: 6, status: 'Occupied', orderNo: '#1044', amount: 730, guest: 'Walk-in (4)' },
  { id: 't5', label: 'T-05', zone: 'Main Hall', seats: 4, status: 'Reserved', guest: 'Suresh V. · 19:30' },
  { id: 't6', label: 'T-06', zone: 'Main Hall', seats: 2, status: 'Available' },
  { id: 't7', label: 'C-01', zone: 'Courtyard', seats: 4, status: 'Occupied', orderNo: '#1043', amount: 640, guest: 'Ananya D.' },
  { id: 't8', label: 'C-02', zone: 'Courtyard', seats: 4, status: 'Available' },
  { id: 't9', label: 'C-03', zone: 'Courtyard', seats: 6, status: 'Reserved', guest: 'Prakash B. · 20:00' },
  { id: 't10', label: 'C-04', zone: 'Courtyard', seats: 2, status: 'Available' },
];

export const DEMO_ORDERS: OrderRecord[] = [
  { id: '#1044', time: '13:18', type: 'Dine-in', tableOrGuest: 'Table T-04', itemsSummary: '2× Masala Dosa, 1× Paneer Tikka, 2× Filter Coffee', amount: 730, status: 'Preparing' },
  { id: '#1043', time: '13:12', type: 'Dine-in', tableOrGuest: 'Table C-01', itemsSummary: '1× Chettinad Pepper Chicken, 2× Garlic Naan, 1× Lime Soda', amount: 570, status: 'Preparing' },
  { id: '#1042', time: '13:04', type: 'Dine-in', tableOrGuest: 'Table T-01', itemsSummary: '2× Veg Dum Biryani, 1× Paneer Tikka, 1× Lime Soda', amount: 890, status: 'Ready' },
  { id: '#1041', time: '12:55', type: 'Takeaway', tableOrGuest: 'Deepak M.', itemsSummary: '3× Idli Vada Sambar Combo, 2× Filter Coffee', amount: 480, status: 'Ready' },
  { id: '#1040', time: '12:46', type: 'Takeaway', tableOrGuest: 'Lakshmi S.', itemsSummary: '2× Ghee Roast Masala Dosa, 1× Veg Dum Biryani', amount: 580, status: 'Billed' },
  { id: '#1038', time: '12:30', type: 'Dine-in', tableOrGuest: 'Table T-03', itemsSummary: '2× Chettinad Pepper Chicken, 4× Garlic Naan, 2× Biryani', amount: 1420, status: 'Billed' },
];

export const DEMO_KOT_TICKETS: KotTicket[] = [
  {
    id: 'KOT-218',
    orderId: '#1044',
    table: 'Table T-04',
    station: 'South Counter',
    elapsed: '04 min',
    status: 'Preparing',
    items: [
      { name: 'Ghee Roast Masala Dosa', qty: 2, note: 'Extra crisp' },
      { name: 'Idli Vada Sambar Combo', qty: 1 },
    ],
  },
  {
    id: 'KOT-219',
    orderId: '#1044',
    table: 'Table T-04',
    station: 'Tandoor',
    elapsed: '04 min',
    status: 'Queued',
    items: [{ name: 'Paneer Tikka Platter', qty: 1, note: 'Medium spice' }],
  },
  {
    id: 'KOT-217',
    orderId: '#1043',
    table: 'Table C-01',
    station: 'Main Kitchen',
    elapsed: '09 min',
    status: 'Preparing',
    items: [
      { name: 'Chettinad Pepper Chicken', qty: 1 },
      { name: 'Garlic Butter Naan', qty: 2 },
    ],
  },
  {
    id: 'KOT-215',
    orderId: '#1042',
    table: 'Table T-01',
    station: 'Beverages',
    elapsed: '12 min',
    status: 'Ready',
    items: [
      { name: 'Madras Filter Coffee', qty: 2, note: 'Less sugar' },
      { name: 'Fresh Lime Soda', qty: 1, note: 'Sweet & salt' },
    ],
  },
];

export const DEMO_INVENTORY: InventoryItem[] = [
  { id: 'inv1', name: 'Basmati Rice (Aged)', category: 'Dry Store', qty: 42.5, unit: 'kg', storage: 'Dry Rack A2', status: 'Stocked' },
  { id: 'inv2', name: 'Fresh Malai Paneer', category: 'Dairy', qty: 6.2, unit: 'kg', storage: 'Chiller 01', status: 'Monitor' },
  { id: 'inv3', name: 'Pure Cow Ghee', category: 'Dairy', qty: 14.0, unit: 'L', storage: 'Dry Rack B1', status: 'Stocked' },
  { id: 'inv4', name: 'Chikmagalur Coffee Blend', category: 'Beverage', qty: 4.5, unit: 'kg', storage: 'Bar Shelf 02', status: 'Monitor' },
  { id: 'inv5', name: 'Whole Wheat Atta', category: 'Dry Store', qty: 35.0, unit: 'kg', storage: 'Dry Rack A1', status: 'Stocked' },
  { id: 'inv6', name: 'Roma Tomatoes', category: 'Produce', qty: 18.0, unit: 'kg', storage: 'Cold Store 02', status: 'Stocked' },
];

export const DEMO_RECIPES: RecipeBomItem[] = [
  {
    id: 'r1',
    dishName: 'Ghee Roast Masala Dosa',
    category: 'South Indian',
    portionYield: '1 plate (approx. 320 g)',
    ingredients: [
      { name: 'Fermented Rice & Urad Batter', qty: '160 ml', unitCost: 14 },
      { name: 'Spiced Potato Masala', qty: '110 g', unitCost: 12 },
      { name: 'Pure Cow Ghee', qty: '18 ml', unitCost: 13 },
      { name: 'Coconut Chutney & Sambar', qty: '90 ml', unitCost: 9 },
    ],
  },
  {
    id: 'r2',
    dishName: 'Paneer Tikka Platter',
    category: 'Tandoor',
    portionYield: '6 pieces (approx. 280 g)',
    ingredients: [
      { name: 'Fresh Malai Paneer', qty: '200 g', unitCost: 78 },
      { name: 'Hung Curd Marinade', qty: '60 g', unitCost: 11 },
      { name: 'Bell Peppers & Onion', qty: '75 g', unitCost: 9 },
      { name: 'Mint Coriander Dip', qty: '40 ml', unitCost: 6 },
    ],
  },
  {
    id: 'r3',
    dishName: 'Veg Dum Biryani',
    category: 'Mains',
    portionYield: '1 handi (approx. 450 g)',
    ingredients: [
      { name: 'Basmati Rice (Aged)', qty: '160 g', unitCost: 22 },
      { name: 'Mixed Seasonal Vegetables', qty: '140 g', unitCost: 18 },
      { name: 'Saffron Milk & Whole Spices', qty: '35 ml', unitCost: 15 },
      { name: 'Mint Raita Side', qty: '80 ml', unitCost: 8 },
    ],
  },
  {
    id: 'r4',
    dishName: 'Madras Filter Coffee',
    category: 'Beverages',
    portionYield: '1 davara tumbler (150 ml)',
    ingredients: [
      { name: 'Coffee Decoction (80:20)', qty: '45 ml', unitCost: 8 },
      { name: 'Full Cream Milk', qty: '105 ml', unitCost: 7 },
      { name: 'Cane Sugar', qty: '8 g', unitCost: 1 },
    ],
  },
];

export const DEMO_WASTAGE: WastageRecord[] = [
  { id: 'w1', date: 'Today · 11:20', item: 'Fresh Malai Paneer', qty: '0.4 kg', reason: 'Prep trim', estimatedLoss: 155 },
  { id: 'w2', date: 'Today · 14:40', item: 'Steamed Rice Batch', qty: '1.2 kg', reason: 'Plate return', estimatedLoss: 110 },
  { id: 'w3', date: 'Yesterday · 21:30', item: 'Chopped Salad Mix', qty: '0.8 kg', reason: 'Spoilage', estimatedLoss: 95 },
];

export const DEMO_EXPENSES: ExpenseRecord[] = [
  { id: 'ex1', date: 'Today · 08:15', title: 'Dairy & Fresh Paneer Delivery', category: 'Ingredients', amount: 3420 },
  { id: 'ex2', date: 'Today · 09:40', title: 'Commercial LPG Cylinder Refill', category: 'Utilities', amount: 2150 },
  { id: 'ex3', date: 'Yesterday', title: 'Kraft Takeaway Containers (200 pcs)', category: 'Packaging', amount: 1680 },
  { id: 'ex4', date: 'Yesterday', title: 'Morning Vegetable Market Purchase', category: 'Ingredients', amount: 2890 },
];

export const DEMO_RESERVATIONS: ReservationRecord[] = [
  { id: 'res1', guest: 'Suresh V.', time: '19:30', partySize: 4, table: 'T-05', area: 'Main Hall', status: 'Confirmed' },
  { id: 'res2', guest: 'Prakash B.', time: '20:00', partySize: 6, table: 'C-03', area: 'Courtyard', status: 'Confirmed' },
  { id: 'res3', guest: 'Arjun K.', time: '20:15', partySize: 2, table: 'T-02', area: 'Main Hall', status: 'Waitlist' },
  { id: 'res4', guest: 'Ananya D.', time: '19:00', partySize: 4, table: 'C-01', area: 'Courtyard', status: 'Seated' },
];

export const DEMO_CUSTOMERS: CustomerRecord[] = [
  { id: 'c1', name: 'Meenakshi R.', visits: 14, preference: 'Dine-in · South Indian', lastVisit: 'Today', sampleSpend: 12840 },
  { id: 'c2', name: 'Karthik N.', visits: 9, preference: 'Dine-in · Main Hall', lastVisit: 'Today', sampleSpend: 8420 },
  { id: 'c3', name: 'Deepak M.', visits: 11, preference: 'Takeaway · Lunch', lastVisit: 'Today', sampleSpend: 6190 },
  { id: 'c4', name: 'Suresh V.', visits: 6, preference: 'Reservations · Family', lastVisit: '3 days ago', sampleSpend: 9650 },
];

export const DEMO_REPORTS_SERIES = {
  today: {
    label: 'Today (Sample hours)',
    totalSales: 48620,
    orderCount: 114,
    expenseTotal: 5570,
    bars: [
      { label: '10 AM', value: 4200 },
      { label: '12 PM', value: 11400 },
      { label: '2 PM', value: 13800 },
      { label: '4 PM', value: 5400 },
      { label: '6 PM', value: 6200 },
      { label: '8 PM', value: 7620 },
    ],
  },
  week: {
    label: 'Last 7 Days (Sample)',
    totalSales: 318450,
    orderCount: 742,
    expenseTotal: 38900,
    bars: [
      { label: 'Mon', value: 36400 },
      { label: 'Tue', value: 39200 },
      { label: 'Wed', value: 41800 },
      { label: 'Thu', value: 44100 },
      { label: 'Fri', value: 52600 },
      { label: 'Sat', value: 58900 },
      { label: 'Sun', value: 45450 },
    ],
  },
  month: {
    label: 'This Month (Sample)',
    totalSales: 1284900,
    orderCount: 2980,
    expenseTotal: 154200,
    bars: [
      { label: 'Wk 1', value: 294000 },
      { label: 'Wk 2', value: 312500 },
      { label: 'Wk 3', value: 336200 },
      { label: 'Wk 4', value: 342200 },
    ],
  },
} as const;

export const DEMO_STAFF: StaffRoleRecord[] = [
  { id: 'st1', member: 'admin', role: 'Super Admin', scope: 'All 16 modules, print & outlet settings', shift: 'Full Day' },
  { id: 'st2', member: 'Vignesh P.', role: 'Cashier', scope: 'POS, Orders, Tables, Customers', shift: 'Morning (08:00–16:00)' },
  { id: 'st3', member: 'Ramesh K.', role: 'Captain', scope: 'Tables, Orders, Reservations, KOT view', shift: 'Evening (15:00–23:00)' },
  { id: 'st4', member: 'Balaji S.', role: 'Kitchen Lead', scope: 'KOT / Kitchen, Menu availability, Wastage', shift: 'Split Shift' },
];
