// ─── data/mockData.js ────────────────────────────────────────────────────────
const now = Date.now();
const d = (days) => new Date(now + days * 86400000);

export const mockInventory = [
  {
    id: '1', name: 'Whole Milk', category: 'Fridge', quantity: '1.5 Liters',
    expiryDate: d(1), purchaseDate: d(-6), price: 3.99, consumed: false, donated: false, image: 'milk',
    storageAdvice: 'Keep refrigerated at 0–4°C. Store away from strong-smelling foods.',
    cookingAdvice: 'Great for white sauce, smoothies, baking, and coffee drinks.',
  },
  {
    id: '2', name: 'Baby Spinach', category: 'Fridge', quantity: '250g',
    expiryDate: d(3), purchaseDate: d(-4), price: 2.50, consumed: false, donated: false, image: 'spinach',
    storageAdvice: 'Keep refrigerated. Avoid excess moisture — store with a paper towel.',
    cookingAdvice: 'Great for salads, stir-fries, pasta, and green smoothies.',
  },
  {
    id: '7', name: 'Greek Yogurt', category: 'Fridge', quantity: '500g',
    expiryDate: d(-2), purchaseDate: d(-10), price: 3.50, consumed: false, donated: false, image: 'yogurt',
    storageAdvice: 'Keep refrigerated. Consume as soon as possible after opening.',
    cookingAdvice: 'Serve with fruit for breakfast or use as a dip base.',
  },
  {
    id: '6', name: 'Sourdough Bread', category: 'Pantry', quantity: '1 Loaf',
    expiryDate: d(4), purchaseDate: d(-1), price: 5.00, consumed: false, donated: false, image: 'bread',
    storageAdvice: 'Store at room temperature. Avoid humidity — use a bread bag.',
    cookingAdvice: 'Perfect for sandwiches, avocado toast, or bruschetta.',
  },
  {
    id: '3', name: 'Organic Eggs', category: 'Fridge', quantity: '6 Units',
    expiryDate: d(12), purchaseDate: d(-3), price: 4.20, consumed: false, donated: false, image: 'eggs',
    storageAdvice: 'Refrigerate with pointy end down. Keep away from strong odors.',
    cookingAdvice: 'Versatile: boiled, scrambled, fried, or used in baking.',
  },
  {
    id: '4', name: 'Chicken Breast', category: 'Freezer', quantity: '800g',
    expiryDate: d(180), purchaseDate: d(-1), price: 8.90, consumed: false, donated: false, image: 'chicken',
    storageAdvice: 'Freeze at −18°C or below. Thaw in the fridge overnight.',
    cookingAdvice: 'Grill, pan-sear, or simmer in soups and stews after thawing.',
  },
  {
    id: '5', name: 'Orange Juice', category: 'Fridge', quantity: '1L',
    expiryDate: d(0), purchaseDate: d(-7), price: 2.80, consumed: false, donated: false, image: 'juice',
    storageAdvice: 'Keep refrigerated once opened. Drink within 3 days of opening.',
    cookingAdvice: 'Drink straight or use in marinades and cocktails.',
  },
];

export const mockUser = {
  name: 'Alex Rivera', level: 5, points: 1250,
  badge: 'Sustainable Member', totalSaved: 420.50, co2Reduced: 125,
  pet: { name: 'Capybara', level: 5, happiness: 75 },
};

// Analytics: 6-month history (Oct → Mar)
export const mockAnalytics = {
  months: [
    { month: 'Oct', consumed: 700, donated: 290, wasted: 180, financial: 380 },
    { month: 'Nov', consumed: 720, donated: 310, wasted: 160, financial: 395 },
    { month: 'Dec', consumed: 800, donated: 350, wasted: 110, financial: 415 },
    { month: 'Jan', consumed: 760, donated: 330, wasted: 140, financial: 400 },
    { month: 'Feb', consumed: 790, donated: 345, wasted: 125, financial: 420 },
    { month: 'Mar', consumed: 780, donated: 340, wasted: 120, financial: 432.50 },
  ],
  co2Saved: 2.4,
  treesSaved: 45,
  waterSaved: 12000,
};

export const mockFoodBanks = [
  { id: 'fb1', name: 'City Food Pantry',     distance: '0.3 km', status: 'Open Now', address: '123 Main St, San Francisco', hours: 'Mon–Fri 9am–5pm', phone: '+1 (415) 555-0101' },
  { id: 'fb2', name: 'Community Kitchen',    distance: '0.7 km', status: 'Open Now', address: '456 Oak Ave, San Francisco', hours: 'Mon–Sat 10am–4pm', phone: '+1 (415) 555-0202' },
  { id: 'fb3', name: 'Harbor Relief Center', distance: '0.9 km', status: 'Open Now', address: '789 Harbor Blvd, San Francisco', hours: 'Daily 8am–6pm', phone: '+1 (415) 555-0303' },
];

export const mockCoupons = [
  {
    id: 'c1', merchant: 'Whole Foods Market', merchantIcon: 'storefront-outline',
    offers: [
      { id: 'c1a', title: '20% Off Fresh Produce',    desc: 'Valid for 2 more days', points: 200 },
      { id: 'c1b', title: '$10 Off Organic Groceries', desc: 'On orders over $50',   points: 350 },
    ],
  },
  { id: 'c2', merchant: 'Organic Deli',       merchantIcon: 'leaf-outline',       offers: [{ id: 'c2a', title: '15% Off All Items',      desc: 'Valid this week',  points: 150 }] },
  { id: 'c3', merchant: 'Green Grain Bakery', merchantIcon: 'restaurant-outline', offers: [{ id: 'c3a', title: 'Free Coffee with Pastry', desc: 'Morning special',  points: 100 }] },
  { id: 'c4', merchant: 'Eco Roast Coffee',   merchantIcon: 'cafe-outline',       offers: [{ id: 'c4a', title: 'Buy 1 Get 1 Free',        desc: 'Beverages only',   points: 250 }] },
];

export const mockCommunityDeals = [
  { id: 'd1', name: 'Artisan Sourdough',    merchant: 'The Golden Crust Bakery', price: 4.50, quality: 98, timeLeft: '3 hrs', distance: '0.4km', imagePath: require('../images/sourdough.jpg') },
  { id: 'd2', name: 'Miso Salmon Bowl',     merchant: 'Green Leaf Organics',     price: 8.20, quality: 95, timeLeft: '1 hr',  distance: '0.7km', imagePath: require('../images/salmon_bowl.jpg') },
  { id: 'd3', name: 'Dozen Glazed Donuts',  merchant: 'Sugar Rush Donuts',       price: 6.00, quality: 92, timeLeft: '45 min',distance: '0.2km', imagePath: require('../images/donuts.jpg') },
  { id: 'd4', name: 'Organic Berry Mix',    merchant: 'Fresh Farm Co.',          price: 3.80, quality: 90, timeLeft: '2 hrs', distance: '0.5km', imagePath: require('../images/berry_mix.jpg') },
];

export const mockLastImported = [
  { id: 'i1', name: 'Whole Milk 1.5L',   sku: '0123-456', units: 1, timeAgo: '2 mins ago' },
  { id: 'i2', name: 'Baby Spinach 250g', sku: '7890-ABC', units: 1, timeAgo: '15 mins ago' },
  { id: 'i3', name: 'Organic Eggs ×6',   sku: '4321-XYZ', units: 6, timeAgo: '1 hr ago' },
];

export const mockRecipes = {
  milk: [
    {
      id: 'r1', name: 'Creamy Pasta Boscaiola', time: '20 min', difficulty: 'Easy',
      ingredients: ['Milk 200ml', 'Butter 30g', 'Garlic 2 cloves', 'Pasta 200g', 'Parmesan cheese'],
      steps: ['Cook pasta al dente', 'Melt butter and sauté garlic', 'Add milk and simmer until thick', 'Toss with drained pasta', 'Top with Parmesan and serve'],
    },
    {
      id: 'r2', name: 'Milk Risotto', time: '30 min', difficulty: 'Medium',
      ingredients: ['Milk 400ml', 'Rice 1 cup', 'Half onion', 'Parmesan', 'Butter'],
      steps: ['Sauté onion until soft', 'Add rice and stir to coat', 'Add milk gradually, stirring', 'Cook until rice is tender', 'Finish with butter and cheese'],
    },
    {
      id: 'r3', name: 'Quiche Lorraine', time: '45 min', difficulty: 'Advanced',
      ingredients: ['Milk 250ml', 'Eggs 3', 'Bacon', 'Cheese', 'Pastry shell'],
      steps: ['Preheat oven to 180°C', 'Whisk milk and eggs together', 'Layer bacon and cheese', 'Pour egg mixture over filling', 'Bake 35 minutes until set'],
    },
  ],
  spinach: [
    {
      id: 'r4', name: 'Spinach & Egg Stir-Fry', time: '10 min', difficulty: 'Easy',
      ingredients: ['Spinach 250g', 'Eggs 2', 'Minced garlic', 'Salt', 'Oil'],
      steps: ['Beat eggs and scramble', 'Set eggs aside', 'Sauté garlic in oil', 'Add spinach and stir-fry', 'Return eggs, season and serve'],
    },
    {
      id: 'r5', name: 'Green Smoothie', time: '5 min', difficulty: 'Easy',
      ingredients: ['Spinach 100g', 'Banana 1', 'Milk 200ml', 'Honey'],
      steps: ['Add all ingredients to blender', 'Blend on high for 1 minute', 'Adjust sweetness with honey and serve'],
    },
  ],
  bread: [
    {
      id: 'r7', name: 'French Toast', time: '15 min', difficulty: 'Easy',
      ingredients: ['Bread 4 slices', 'Eggs 2', 'Milk 100ml', 'Sugar', 'Butter'],
      steps: ['Mix eggs, milk and sugar', 'Soak bread slices in mixture', 'Heat butter in pan', 'Fry each side until golden', 'Dust with powdered sugar and serve'],
    },
    {
      id: 'r8', name: 'Garlic Bread', time: '10 min', difficulty: 'Easy',
      ingredients: ['Bread 4 slices', 'Butter 40g', 'Garlic 3 cloves', 'Parsley', 'Salt'],
      steps: ['Mix butter with minced garlic', 'Spread over bread slices', 'Preheat oven to 200°C', 'Bake 8 minutes until crisp'],
    },
  ],
  eggs: [
    {
      id: 'r9', name: 'Japanese Chawanmushi', time: '25 min', difficulty: 'Medium',
      ingredients: ['Eggs 2', 'Dashi broth 300ml', 'Shrimp', 'Mushrooms', 'Soy sauce'],
      steps: ['Beat eggs with dashi and strain', 'Add toppings to cups', 'Steam on medium heat 15 min', 'Drizzle with soy sauce and serve'],
    },
  ],
  chicken: [
    {
      id: 'r10', name: 'Pan-Seared Chicken Salad', time: '20 min', difficulty: 'Easy',
      ingredients: ['Chicken breast 200g', 'Olive oil', 'Salt & pepper', 'Mixed greens', 'Cherry tomatoes'],
      steps: ['Pound chicken thin and season', 'Heat oil in pan on high', 'Sear 4 minutes each side', 'Slice and serve over greens'],
    },
  ],
  yogurt: [
    {
      id: 'r11', name: 'Yogurt Fruit Bowl', time: '5 min', difficulty: 'Easy',
      ingredients: ['Greek yogurt 200g', 'Blueberries', 'Strawberries', 'Honey', 'Granola'],
      steps: ['Spoon yogurt into a bowl', 'Top with fresh fruit', 'Sprinkle granola', 'Drizzle with honey and serve'],
    },
  ],
  juice: [
    {
      id: 'r12', name: 'Orange Glazed Chicken Wings', time: '35 min', difficulty: 'Medium',
      ingredients: ['Orange juice 200ml', 'Chicken wings 6', 'Soy sauce', 'Honey', 'Garlic'],
      steps: ['Marinate wings for 30 min', 'Sear wings until golden', 'Add sauce and cover', 'Simmer until sauce reduces and coats wings'],
    },
  ],
};
