import mongoose from 'mongoose';

const customizationOptionSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true },
    priceDelta: { type: Number, default: 0, min: 0 },
  },
  { _id: false }
);

const customizationGroupSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    options: { type: [customizationOptionSchema], default: [] },
  },
  { _id: false }
);

const menuSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Dish name is required'],
      trim: true,
      maxlength: [100, 'Dish name cannot exceed 100 characters'],
    },
    description: {
      type: String,
      required: [true, 'Dish description is required'],
      trim: true,
      maxlength: [400, 'Description cannot exceed 400 characters'],
    },
    price: {
      type: Number,
      required: [true, 'Dish price is required'],
      min: [0, 'Price must be non-negative'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: {
        values: ['Starters', 'Main Course', 'Snacks', 'Desserts'],
        message: 'Category must be Starters, Main Course, Snacks, or Desserts',
      },
    },
    image: {
      type: String,
      required: [true, 'Image URL is required'],
      trim: true,
    },
    dietaryTags: {
      type: [String],
      default: [],
    },
    customizations: {
      type: [customizationGroupSchema],
      default: [],
    },
    prepTime: {
      type: String,
      default: '15-20 mins',
      trim: true,
    },
    featured: {
      type: Boolean,
      default: false,
    },
    available: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    collection: 'menu_data',
  }
);

const Menu = mongoose.model('Menu', menuSchema);
export default Menu;
