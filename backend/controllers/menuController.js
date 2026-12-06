import Menu from '../models/Menu.js';

export const getMenuItems = async (req, res, next) => {
  try {
    const { category, search, dietary } = req.query;
    const filter = { available: true };

    if (category && category !== 'All') {
      filter.category = category;
    }

    if (dietary && dietary !== 'All') {
      filter.dietaryTags = dietary;
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [{ name: regex }, { description: regex }];
    }

    const items = await Menu.find(filter).sort({ category: 1, featured: -1, createdAt: 1 });
    return res.json({ items });
  } catch (error) {
    return next(error);
  }
};

export const getFeaturedItems = async (req, res, next) => {
  try {
    let items = await Menu.find({ available: true, featured: true }).limit(4);
    if (items.length === 0) {
      items = await Menu.find({ available: true }).limit(4);
    }
    return res.json({ items });
  } catch (error) {
    return next(error);
  }
};

export const getMenuItemById = async (req, res, next) => {
  try {
    const item = await Menu.findById(req.params.id);
    if (!item) {
      res.status(404);
      throw new Error('Menu item not found');
    }
    return res.json({ item });
  } catch (error) {
    return next(error);
  }
};
