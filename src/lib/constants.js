export const STORAGE_KEY = 'nova-life-planner:v1';
export const SCHEMA_VERSION = 2;

export const DEFAULT_THEME = 'fresh-wellness';

/**
 * Five switchable palettes from the Web Design Cheat Sheet.
 */
export const THEMES = Object.freeze([
  {
    id: 'calm-trust',
    name: '01 Calm Trust',
    tagline: 'Business · SaaS · Finance (#0B3C5D, #328CC1, #D9B310, #F4F6F8)',
  },
  {
    id: 'fresh-wellness',
    name: '02 Fresh Wellness',
    tagline: 'Health · Organic · Eco (#1B4332, #52B788, #D8F3DC, #F9C74F)',
  },
  {
    id: 'bold-creative',
    name: '03 Bold Creative',
    tagline: 'Portfolio · Agency · Apps (#1A1A2E, #6C4AB6, #FF6B6B, #FFF4E6)',
  },
  {
    id: 'warm-lifestyle',
    name: '04 Warm Lifestyle',
    tagline: 'Food · Cafe · Boutique (#3E2C23, #C8553D, #F4B393, #FFF1E6)',
  },
  {
    id: 'clean-minimal',
    name: '05 Clean Minimal',
    tagline: 'Blog · Docs · Startup (#222222, #6B7280, #E5E7EB, #2563EB)',
  },
]);

export const THEME_IDS = Object.freeze(THEMES.map((theme) => theme.id));

export const DEFAULT_SETTINGS = Object.freeze({
  waterGoal: 8,
  readingGoal: 20,
  workoutGoal: 4,
  currency: 'USD',
  remindersEnabled: true,
});

export const CURRENCIES = Object.freeze([
  { code: 'USD', label: 'US Dollar', symbol: '$' },
  { code: 'EUR', label: 'Euro', symbol: '€' },
  { code: 'GBP', label: 'British Pound', symbol: '£' },
  { code: 'INR', label: 'Indian Rupee', symbol: '₹' },
  { code: 'LKR', label: 'Sri Lankan Rupee', symbol: 'Rs' },
  { code: 'AUD', label: 'Australian Dollar', symbol: 'A$' },
  { code: 'CAD', label: 'Canadian Dollar', symbol: 'C$' },
  { code: 'SGD', label: 'Singapore Dollar', symbol: 'S$' },
]);

export const CURRENCY_CODES = Object.freeze(CURRENCIES.map((currency) => currency.code));
export const DEFAULT_CURRENCY = 'USD';

/** Starter reminders: gently useful out of the box, easy to edit or remove. */
export const DEFAULT_REMINDERS = Object.freeze([
  Object.freeze({
    id: 'reminder_hydration',
    label: 'Hydration check — pour a glass of water',
    time: '10:00',
    enabled: true,
  }),
  Object.freeze({
    id: 'reminder_evening',
    label: 'Evening check-in — log your mood and plan tomorrow',
    time: '20:00',
    enabled: true,
  }),
]);

export const LIMITS = Object.freeze({
  waterGoal: { min: 1, max: 16 },
  readingGoal: { min: 1, max: 1000 },
  workoutGoal: { min: 1, max: 7 },
  water: { min: 0, max: 16 },
  reading: { min: 0, max: 100000 },
  rating: { min: 1, max: 5 },
  moodNote: { max: 280 },
  taskTitle: { max: 120 },
  ideaTitle: { max: 80 },
  ideaBody: { max: 1000 },
  tasksPerWeek: 500,
  ideas: 500,
  noteTitle: { max: 120 },
  noteBody: { max: 5000 },
  notes: 300,
  expenseNote: { max: 120 },
  expenseAmount: { max: 1_000_000 },
  expenses: 3000,
  reminderLabel: { max: 60 },
  reminders: 12,
});

export const GLASS_ML = 250;

export const MOOD_IDS = Object.freeze([
  'joyful',
  'calm',
  'grateful',
  'tired',
  'anxious',
  'low',
]);

export const MOOD_LABELS = Object.freeze({
  joyful: 'Joyful',
  calm: 'Calm',
  grateful: 'Grateful',
  tired: 'Tired',
  anxious: 'Anxious',
  low: 'Low',
});

export const ENERGY_LABELS = Object.freeze({
  1: 'Drained',
  2: 'Low',
  3: 'Steady',
  4: 'Good',
  5: 'Energized',
});

export const FOCUS_LABELS = Object.freeze({
  1: 'Scattered',
  2: 'Foggy',
  3: 'Okay',
  4: 'Sharp',
  5: 'Locked in',
});

export const SIGNAL_KEYS = Object.freeze([
  'water',
  'reading',
  'workout',
  'energy',
  'focus',
  'mood',
]);

export const SIGNAL_LABELS = Object.freeze({
  water: 'Water',
  reading: 'Reading',
  workout: 'Workout',
  energy: 'Energy',
  focus: 'Focus',
  mood: 'Mood',
});

export const EXPENSE_CATEGORIES = Object.freeze([
  { id: 'food', label: 'Food & Drink', tone: 'coral' },
  { id: 'groceries', label: 'Groceries', tone: 'leaf' },
  { id: 'transport', label: 'Transport', tone: 'water' },
  { id: 'bills', label: 'Bills & Home', tone: 'iris' },
  { id: 'shopping', label: 'Shopping', tone: 'rose' },
  { id: 'health', label: 'Health', tone: 'leaf' },
  { id: 'fun', label: 'Fun & Leisure', tone: 'energy' },
  { id: 'other', label: 'Other', tone: 'water' },
]);

export const EXPENSE_CATEGORY_IDS = Object.freeze(
  EXPENSE_CATEGORIES.map((category) => category.id),
);

export const EXPENSE_CATEGORY_LABELS = Object.freeze(
  Object.fromEntries(EXPENSE_CATEGORIES.map((category) => [category.id, category.label])),
);

export const DEFAULT_EXPENSE_CATEGORY = 'food';

export const ROUTES = Object.freeze({
  dashboard: '/',
  daily: '/daily',
  week: '/week',
  ideas: '/ideas',
  notes: '/notes',
  expenses: '/expenses',
  analytics: '/analytics',
  settings: '/settings',
});
