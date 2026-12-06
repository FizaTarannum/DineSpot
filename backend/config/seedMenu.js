import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { connectDB } from './db.js';
import Menu from '../models/Menu.js';

dotenv.config();

const sampleMenu = [
  {
    name: 'Truffle Whipped Burrata & Fig Bruschetta',
    description:
      'Creamy Pugliese burrata over charred sourdough, roasted black mission figs, aged balsamic glaze, and crushed pistachios.',
    price: 13.5,
    category: 'Starters',
    image: '/images/dish-burrata.jpg',
    dietaryTags: ['Vegetarian', 'Chef Special'],
    prepTime: '12-15 mins',
    featured: true,
    customizations: [
      {
        name: 'Bread Option',
        options: [
          { label: 'Artisan Sourdough', priceDelta: 0 },
          { label: 'Gluten-Free Seeded Loaf', priceDelta: 2.0 },
        ],
      },
    ],
  },
  {
    name: 'Crispy Artichoke & Herb Aioli',
    description:
      'Golden-fried baby artichokes tossed in Meyer lemon zest, sea salt flakes, and served with tarragon-garlic aioli.',
    price: 11.0,
    category: 'Starters',
    image: '/images/dish-artichoke.jpg',
    dietaryTags: ['Vegetarian', 'Gluten-Free'],
    prepTime: '10-15 mins',
    featured: false,
  },
  {
    name: 'Wood-Fired Herb Crusted Salmon',
    description:
      'Wild-caught Atlantic salmon glazed with Dijon and garden herbs, paired with saffron risotto and charred broccolini.',
    price: 26.0,
    category: 'Main Course',
    image: '/images/dish-salmon.jpg',
    dietaryTags: ['Gluten-Free', 'Chef Special'],
    prepTime: '20-25 mins',
    featured: true,
    customizations: [
      {
        name: 'Doneness',
        options: [
          { label: 'Medium (Recommended)', priceDelta: 0 },
          { label: 'Well Done', priceDelta: 0 },
        ],
      },
      {
        name: 'Add Side',
        options: [
          { label: 'No Extra Side', priceDelta: 0 },
          { label: 'Roasted Garlic Asparagus', priceDelta: 4.5 },
        ],
      },
    ],
  },
  {
    name: 'Wild Mushroom & Sage Pappardelle',
    description:
      'Fresh ribbon pasta folded with roasted chanterelles, crispy sage, aged Parmigiano-Reggiano, and brown butter.',
    price: 21.5,
    category: 'Main Course',
    image: '/images/dish-pasta.jpg',
    dietaryTags: ['Vegetarian'],
    prepTime: '18-22 mins',
    featured: true,
  },
  {
    name: 'Harissa Spiced Chickpea & Halloumi Bowl',
    description:
      'Seared halloumi, warm spiced chickpeas, quinoa, pomegranate seeds, pickled red onion, and tahini-lemon dressing.',
    price: 18.5,
    category: 'Main Course',
    image: '/images/dish-bowl.jpg',
    dietaryTags: ['Vegetarian', 'Gluten-Free', 'Spicy'],
    prepTime: '15-18 mins',
    featured: false,
  },
  {
    name: 'Rosemary Parmesan Truffle Fries',
    description:
      'Hand-cut Kennebec potatoes crisp-fried with fresh rosemary, white truffle oil, and grated aged Parmesan.',
    price: 8.5,
    category: 'Snacks',
    image: '/images/dish-fries.jpg',
    dietaryTags: ['Vegetarian', 'Gluten-Free'],
    prepTime: '10-12 mins',
    featured: false,
  },
  {
    name: 'Mediterranean Mezze & Warm Pita',
    description:
      'Smoky roasted red pepper muhammara, creamy garlic hummus, marinated Castelvetrano olives, and wood-fired flatbread.',
    price: 12.0,
    category: 'Snacks',
    image: '/images/dish-mezze.jpg',
    dietaryTags: ['Vegan'],
    prepTime: '10-12 mins',
    featured: false,
  },
  {
    name: 'Olive Oil Citrus Almond Cake',
    description:
      'Moist single-origin olive oil cake infused with blood orange zest, served with mascarpone cream and candied peel.',
    price: 10.5,
    category: 'Desserts',
    image: '/images/dish-cake.jpg',
    dietaryTags: ['Vegetarian', 'Chef Special'],
    prepTime: '8-10 mins',
    featured: true,
  },
  {
    name: 'Dark Chocolate Espresso Panna Cotta',
    description:
      'Silky 70% dark chocolate and roasted espresso cream topped with sea-salt cacao nibs and hazelnut praline.',
    price: 9.5,
    category: 'Desserts',
    image: '/images/dish-pannacotta.jpg',
    dietaryTags: ['Vegetarian', 'Gluten-Free'],
    prepTime: '8-10 mins',
    featured: false,
  },
];

const seedDatabase = async () => {
  const { connected, reason } = await connectDB();
  if (!connected) {
    console.error(`Seed aborted: ${reason}`);
    process.exit(1);
  }

  try {
    await Menu.deleteMany({});
    const inserted = await Menu.insertMany(sampleMenu);
    console.log(`[Seed] Inserted ${inserted.length} menu items into food.menu_data.`);
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error(`[Seed] Failed: ${error.message}`);
    await mongoose.connection.close();
    process.exit(1);
  }
};

seedDatabase();
