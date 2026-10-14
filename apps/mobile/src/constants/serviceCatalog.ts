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

// Goibibo / MakeMyTrip Room Inclusions
export const GOIBIBO_ROOM_INCLUSIONS = [
  'Free Cancellation (before 24h)',
  'Complimentary Breakfast',
  'Free High-Speed Wi-Fi',
  'No Prepayment Needed / Pay at Hotel',
  'Daily Sanitized Housekeeping',
  'Welcome Refreshment on Arrival',
  'Early Check-in Subject to Availability',
];

export const ROOM_VIEW_OPTIONS = [
  'Balcony View',
  'City View',
  'Garden View',
  'Mountain View',
  'Pool View',
  'Sea / Lake View',
];

export const ROOM_SIZE_PRESETS = [
  '180 sq.ft',
  '240 sq.ft',
  '320 sq.ft',
  '450 sq.ft',
  '600+ sq.ft',
];

// Curated High-Definition Unsplash Photos for instant 1-tap assignment
export const CURATED_SERVICE_PHOTOS = {
  room: [
    {
      label: 'Deluxe King Room',
      url: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=800&q=80',
    },
    {
      label: 'Modern Twin Bed',
      url: 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=800&q=80',
    },
    {
      label: 'Suite with Balcony',
      url: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80',
    },
    {
      label: 'Luxury Villa / Penthouse',
      url: 'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=800&q=80',
    },
    {
      label: 'Cottage / Glamping Tent',
      url: 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=800&q=80',
    },
    {
      label: 'Attached Luxury Washroom',
      url: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=800&q=80',
    },
  ],
  dining: [
    {
      label: 'Royal Thali / Feast',
      url: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80',
    },
    {
      label: 'Biryani & Kebabs',
      url: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=800&q=80',
    },
    {
      label: 'North Indian Curries & Naan',
      url: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=800&q=80',
    },
    {
      label: 'South Indian Dosa & Filter Coffee',
      url: 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=800&q=80',
    },
    {
      label: 'Wood-Fired Pizza & Pasta',
      url: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80',
    },
    {
      label: 'Breakfast Buffet & Spread',
      url: 'https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?auto=format&fit=crop&w=800&q=80',
    },
    {
      label: 'Artisanal Cafe Drinks & Desserts',
      url: 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=800&q=80',
    },
  ],
  rental: [
    {
      label: 'Scooter / Enfield Bike',
      url: 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=800&q=80',
    },
    {
      label: 'Sedan / SUV Rental',
      url: 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=800&q=80',
    },
  ],
  tour: [
    {
      label: 'Adventure / Trek Tour',
      url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80',
    },
    {
      label: 'City Sightseeing Tour',
      url: 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=800&q=80',
    },
  ],
};

export function getServiceFallbackImage(
  serviceType?: string,
  roomType?: string,
  cuisine?: string,
): string {
  const type = (serviceType || '').toLowerCase();
  const room = (roomType || '').toLowerCase();

  if (type === 'room' || type === 'stay' || type === 'accommodation') {
    if (room.includes('suite') || room.includes('villa')) {
      return 'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=800&q=80';
    }
    if (room.includes('twin') || room.includes('dorm')) {
      return 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=800&q=80';
    }
    if (
      room.includes('cottage') ||
      room.includes('tent') ||
      room.includes('glamp')
    ) {
      return 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=800&q=80';
    }
    return 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=800&q=80';
  }

  if (
    type === 'table' ||
    type === 'menu_item' ||
    type === 'dining' ||
    type === 'restaurant'
  ) {
    if (
      cuisine?.toLowerCase().includes('cafe') ||
      (cuisine && cuisine.toLowerCase().includes('coffee'))
    ) {
      return 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=800&q=80';
    }
    return 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80';
  }

  if (
    type === 'rental_unit' ||
    type === 'rental' ||
    type === 'bike' ||
    type === 'car'
  ) {
    return 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=800&q=80';
  }

  if (type === 'tour' || type === 'activity') {
    return 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80';
  }

  return 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80';
}
