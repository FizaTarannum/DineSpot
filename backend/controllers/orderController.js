import crypto from 'crypto';
import Order from '../models/Order.js';
import Menu from '../models/Menu.js';

const FREE_DELIVERY_THRESHOLD = 35;
const STANDARD_DELIVERY_FEE = 3.5;

const buildOrderNumber = () => {
  const randomSuffix = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `DS-${Date.now().toString().slice(-5)}-${randomSuffix}`;
};

export const createOrder = async (req, res, next) => {
  try {
    const {
      customerName,
      phone,
      deliveryAddress,
      notes = '',
      items,
      paymentMethod = 'Cash on Delivery',
    } = req.body;

    if (!customerName?.trim() || !phone?.trim() || !deliveryAddress?.trim()) {
      res.status(400);
      throw new Error('Customer name, phone number, and delivery address are required');
    }

    if (!Array.isArray(items) || items.length === 0) {
      res.status(400);
      throw new Error('Your cart is empty');
    }

    if (paymentMethod !== 'Cash on Delivery') {
      res.status(400);
      throw new Error('Only Cash on Delivery is currently supported');
    }

    const itemIds = items.map((entry) => entry.menuItem);
    const dbItems = await Menu.find({ _id: { $in: itemIds }, available: true });
    const dbItemMap = new Map(dbItems.map((doc) => [doc._id.toString(), doc]));

    const orderItems = [];
    let subtotal = 0;

    for (const entry of items) {
      const dbItem = dbItemMap.get(String(entry.menuItem));
      if (!dbItem) {
        res.status(400);
        throw new Error('One or more selected menu items are no longer available');
      }

      const quantity = Number(entry.quantity);
      if (!Number.isInteger(quantity) || quantity < 1) {
        res.status(400);
        throw new Error(`Invalid quantity for ${dbItem.name}`);
      }

      const selectedCustomizations = [];
      let customizationExtra = 0;

      if (Array.isArray(entry.selectedCustomizations)) {
        for (const chosen of entry.selectedCustomizations) {
          const group = dbItem.customizations.find((g) => g.name === chosen.group);
          const option = group?.options.find((o) => o.label === chosen.option);
          if (group && option) {
            selectedCustomizations.push({
              group: group.name,
              option: option.label,
              priceDelta: option.priceDelta,
            });
            customizationExtra += option.priceDelta;
          }
        }
      }

      const unitPrice = Number((dbItem.price + customizationExtra).toFixed(2));
      subtotal += unitPrice * quantity;

      orderItems.push({
        menuItem: dbItem._id,
        name: dbItem.name,
        price: unitPrice,
        quantity,
        image: dbItem.image,
        selectedCustomizations,
      });
    }

    subtotal = Number(subtotal.toFixed(2));
    const deliveryFee = subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : STANDARD_DELIVERY_FEE;
    const total = Number((subtotal + deliveryFee).toFixed(2));

    const order = await Order.create({
      orderNumber: buildOrderNumber(),
      user: req.user._id,
      customerName: customerName.trim(),
      phone: phone.trim(),
      deliveryAddress: deliveryAddress.trim(),
      notes: notes.trim(),
      items: orderItems,
      subtotal,
      deliveryFee,
      total,
      paymentMethod,
    });

    return res.status(201).json({ order });
  } catch (error) {
    return next(error);
  }
};

export const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    return res.json({ orders });
  } catch (error) {
    return next(error);
  }
};

export const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      res.status(404);
      throw new Error('Order not found');
    }

    if (order.user.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error('Access denied: you can only view your own orders');
    }

    return res.json({ order });
  } catch (error) {
    return next(error);
  }
};
