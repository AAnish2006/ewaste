import { IndianCity } from '../types';

export interface MonthlyMetric {
  month: string;
  gmv: number;
  revenue: number;
  volumeKg: number;
  pickups: number;
  newCustomers: number;
  collectorEarnings: number;
}

export const MONTHLY_ANALYTICS: MonthlyMetric[] = [
  { month: 'May', gmv: 1120000, revenue: 72800, volumeKg: 3420, pickups: 214, newCustomers: 185, collectorEarnings: 162000 },
  { month: 'Jun', gmv: 1290000, revenue: 83850, volumeKg: 3910, pickups: 248, newCustomers: 210, collectorEarnings: 184000 },
  { month: 'Jul', gmv: 1410000, revenue: 91650, volumeKg: 4280, pickups: 276, newCustomers: 238, collectorEarnings: 201000 },
  { month: 'Aug', gmv: 1680000, revenue: 109200, volumeKg: 5120, pickups: 318, newCustomers: 274, collectorEarnings: 236000 },
  { month: 'Sep', gmv: 1890000, revenue: 122850, volumeKg: 5740, pickups: 352, newCustomers: 312, collectorEarnings: 268000 },
  { month: 'Oct', gmv: 2340000, revenue: 152100, volumeKg: 7190, pickups: 439, newCustomers: 418, collectorEarnings: 332000 },
  { month: 'Nov', gmv: 2180000, revenue: 141700, volumeKg: 6680, pickups: 404, newCustomers: 365, collectorEarnings: 309000 },
  { month: 'Dec', gmv: 2560000, revenue: 166400, volumeKg: 7850, pickups: 472, newCustomers: 441, collectorEarnings: 364000 },
  { month: 'Jan', gmv: 2790000, revenue: 181350, volumeKg: 8420, pickups: 512, newCustomers: 468, collectorEarnings: 392000 },
  { month: 'Feb', gmv: 3040000, revenue: 197600, volumeKg: 9180, pickups: 549, newCustomers: 492, collectorEarnings: 428000 },
  { month: 'Mar', gmv: 3420000, revenue: 222300, volumeKg: 10420, pickups: 618, newCustomers: 544, collectorEarnings: 486000 },
  { month: 'Apr', gmv: 3780000, revenue: 245700, volumeKg: 11540, pickups: 672, newCustomers: 598, collectorEarnings: 534000 },
];

export const CATEGORY_DISTRIBUTION = [
  { name: 'Laptops', share: 24, weightKg: 18920, color: '#059669' },
  { name: 'Smartphones', share: 19, weightKg: 14840, color: '#064E3B' },
  { name: 'Circuit Boards', share: 16, weightKg: 12490, color: '#047857' },
  { name: 'Computers', share: 15, weightKg: 11680, color: '#0F766E' },
  { name: 'Appliances & TVs', share: 14, weightKg: 10910, color: '#14B8A6' },
  { name: 'Batteries & Cables', share: 12, weightKg: 9240, color: '#64748B' },
];

export const CITY_COLLECTIONS: { city: IndianCity; kg: number; pickups: number; gmv: number }[] = [
  { city: 'Bengaluru', kg: 28400, pickups: 1542, gmv: 9240000 },
  { city: 'Hyderabad', kg: 19200, pickups: 1084, gmv: 6480000 },
  { city: 'Chennai', kg: 16800, pickups: 968, gmv: 5310000 },
  { city: 'Pune', kg: 14100, pickups: 814, gmv: 4680000 },
  { city: 'Coimbatore', kg: 9400, pickups: 562, gmv: 2890000 },
];

export const WEEKLY_COLLECTOR_EARNINGS = [
  { day: 'Mon', earnings: 4800, pickups: 3 },
  { day: 'Tue', earnings: 6200, pickups: 4 },
  { day: 'Wed', earnings: 5400, pickups: 3 },
  { day: 'Thu', earnings: 8900, pickups: 5 },
  { day: 'Fri', earnings: 7600, pickups: 4 },
  { day: 'Sat', earnings: 11200, pickups: 7 },
  { day: 'Sun', earnings: 6400, pickups: 4 },
];

export const ENVIRONMENTAL_IMPACT_DEMO = {
  totalTonnesCollected: 87.9,
  co2AvoidedTonnes: 124.6,
  devicesRefurbished: 11480,
  landfillDivertedPct: 91,
};

export const CUSTOMER_TESTIMONIALS = [
  {
    id: 'test-1',
    name: 'Ananya Deshmukh',
    role: 'Product Designer',
    city: 'Pune',
    quote:
      'Instead of keeping two dead laptops in a cupboard for three years, I listed them in under three minutes, compared four clear offers, and had a collector at my door the same evening.',
    metric: '₹21,500 received · 18 hrs to pickup',
  },
  {
    id: 'test-2',
    name: 'Karthik Subramanian',
    role: 'IT Operations Lead, Kaveri Digital',
    city: 'Chennai',
    quote:
      'We used to call three scrap dealers and guess fair rates. Reloop gave us transparent category quotes for 18 retired motherboards and complete pickup documentation.',
    metric: '245 kg recycled · 4 verified quotes',
  },
  {
    id: 'test-3',
    name: 'Meera Sundaram',
    role: 'Homeowner',
    city: 'Coimbatore',
    quote:
      'The weighing was done right in front of me and every cable and old mixer was accounted for. Easily the cleanest way to clear electronics responsibly.',
    metric: '₹14,200 earned across 4 pickups',
  },
];
