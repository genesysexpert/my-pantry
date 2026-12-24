// Fixed settings shared by every module.

export const CATEGORIES = Object.freeze([
  'Fridge', 'Freezer', 'Pantry', 'Spices', 'Produce', 'Cleaning', 'Personal care', 'Other',
]);

export const UNITS = Object.freeze(['pcs', 'kg', 'g', 'L', 'ml', 'pack', 'bottle', 'can', 'jar', 'dozen']);

// Index is the stored level: 0 = Out ... 3 = Plenty.
export const LEVELS = Object.freeze(['Out', 'Low', 'Half', 'Plenty']);
export const PLENTY = 3;

// Items expiring within this many days count as "expiring soon".
export const SOON_DAYS = 3;

// Storage keys. Keep these names: lists already saved on phones use them.
export const STORAGE_KEY = 'kitchen-inventory-v1';
export const SETUP_FLAG = 'kitchen-setup-done';

// Hard limits that untrusted input (setup links, backups) must respect.
export const LIMITS = Object.freeze({
  maxItems: 1000,
  maxCodeLength: 400_000,
  name: 60,
  alt: 60,
  note: 120,
  id: 64,
});

export const STAPLES = Object.freeze([
  ['Rice', 'Pantry'], ['Wheat flour', 'Pantry'], ['Sugar', 'Pantry'], ['Salt', 'Spices'],
  ['Cooking oil', 'Pantry'], ['Lentils', 'Pantry'], ['Tea', 'Pantry'], ['Coffee', 'Pantry'],
  ['Milk', 'Fridge'], ['Eggs', 'Fridge'], ['Butter', 'Fridge'], ['Yogurt', 'Fridge'],
  ['Bread', 'Pantry'], ['Onions', 'Produce'], ['Potatoes', 'Produce'], ['Tomatoes', 'Produce'],
  ['Garlic', 'Produce'], ['Ginger', 'Produce'], ['Turmeric', 'Spices'], ['Chilli powder', 'Spices'],
  ['Cumin', 'Spices'], ['Frozen peas', 'Freezer'], ['Dish soap', 'Cleaning'], ['Shampoo', 'Personal care'],
]);
