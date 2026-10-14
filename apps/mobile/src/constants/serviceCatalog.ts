// src/constants/serviceCatalog.ts

export const SERVICE_TYPE_OPTIONS = [
  { label: 'Room / Stay', value: 'room', defaultUnit: 'per night' },
  { label: 'Dining / Meal Plan', value: 'table', defaultUnit: 'per person' },
  { label: 'Cuisine / Dish', value: 'menu_item', defaultUnit: 'per plate' },
  { label: 'Buffet / Package', value: 'package', defaultUnit: 'per person' },
  { label: 'Activity', value: 'activity', defaultUnit: 'per person' },
  { label: 'Tour', value: 'tour', defaultUnit: 'per person' },
  { label: 'Rental Vehicle', value: 'rental_unit', defaultUnit: 'per day' },
  { label: 'Other Service', value: 'other', defaultUnit: 'per item' },
];

// Room & Stay Presets
export const ROOM_TYPE_PRESETS = [
  'Standard Room',
  'Deluxe Room',
  'Super Deluxe',
  'Executive Suite',
  'Family Suite',
  'Dorm Bed',
  'Private Cottage',
  'Luxury Villa',
  'Tent / Glamping',
];

export const BED_TYPE_OPTIONS = [
  'King Bed',
  'Queen Bed',
  'Twin Beds',
  'Single Bed',
  'Bunk Bed',
];

export const MAX_GUESTS_OPTIONS = [
  { label: '1 Guest', value: 1 },
  { label: '2 Guests', value: 2 },
  { label: '3 Guests', value: 3 },
  { label: '4 Guests', value: 4 },
  { label: '6+ Guests', value: 6 },
];

export const ROOM_AMENITIES_OPTIONS = [
  '❄️ Air Conditioned (AC)',
  '🚿 Attached Bathroom',
  '🌅 Balcony / View',
  '📶 High-Speed Wi-Fi',
  '🍳 Breakfast Included',
  '📺 Smart TV',
  '♨️ Geyser / Hot Water',
  '🏊 Pool Access',
  '💼 Work Desk',
  '🫖 Electric Kettle',
];

// Dining & Food Presets
export const CUISINE_OPTIONS = [
  'North Indian',
  'South Indian',
  'Chinese',
  'Continental',
  'Italian',
  'Coastal / Seafood',
  'Mughlai',
  'Pan-Asian',
  'Bakery / Desserts',
  'Beverages / Bar',
  'Multi-Cuisine',
];

export const DIETARY_OPTIONS = [
  { key: 'veg', label: '🟢 Veg' },
  { key: 'non_veg', label: '🔴 Non-Veg' },
  { key: 'vegan', label: '🌱 Vegan' },
  { key: 'none', label: 'Not Specified' },
];

export const MEAL_PERIOD_OPTIONS = [
  'Breakfast',
  'Lunch',
  'Dinner',
  'Buffet',
  'All Day',
];

// Vehicle & Rental Presets
export const VEHICLE_TYPE_PRESETS = [
  'Scooter / Moped',
  'Cruiser / Royal Enfield',
  'Standard Bike (150cc)',
  'Hatchback Car',
  'Sedan Car',
  'SUV / 7-Seater',
  'Bicycle / E-Bike',
];

export const TRANSMISSION_OPTIONS = ['Manual', 'Automatic'];

export const FUEL_TYPE_OPTIONS = ['Petrol', 'Diesel', 'Electric (EV)'];

export const VEHICLE_INCLUSIONS_OPTIONS = [
  '🪖 Helmet(s) Included',
  '🛣️ Unlimited KMs',
  '🛡️ Insurance Included',
  '❄️ AC Vehicle',
  '⚡ Free Charging / Fuel Option',
  '📱 Phone Mount / GPS',
  '🧳 Luggage Carrier',
];

// Tour & Activity Presets
export const TOUR_DURATION_OPTIONS = [
  '1 - 2 Hours',
  'Half Day (4 hrs)',
  'Full Day (8 hrs)',
  '2 Days / 1 Night',
  'Multi-Day',
];

export const GROUP_TYPE_OPTIONS = ['Private Tour', 'Shared Group'];

export const TOUR_INCLUSIONS_OPTIONS = [
  '🧭 Certified Guide',
  '🦺 Safety Gear / Equipment',
  '🎟️ Entry Tickets Included',
  '🥪 Snacks & Water Included',
  '🚙 Hotel Pickup & Drop',
  '📸 Free Photos / Video',
];
