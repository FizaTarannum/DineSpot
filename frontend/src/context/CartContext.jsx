import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const CartContext = createContext(null);
const CART_STORAGE_KEY = 'dinespot_cart';
const FREE_DELIVERY_THRESHOLD = 35;
const STANDARD_DELIVERY_FEE = 3.5;

const buildCartKey = (menuItemId, selectedCustomizations = []) => {
  if (!selectedCustomizations.length) return String(menuItemId);
  const signature = selectedCustomizations
    .map((c) => `${c.group}:${c.option}`)
    .sort()
    .join('|');
  return `${menuItemId}__${signature}`;
};

export const CartProvider = ({ children }) => {
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const addToCart = (dish, quantity = 1, selectedCustomizations = []) => {
    const qty = Math.max(1, Number(quantity) || 1);
    const extra = selectedCustomizations.reduce((sum, opt) => sum + (opt.priceDelta || 0), 0);
    const unitPrice = Number((dish.price + extra).toFixed(2));
    const cartKey = buildCartKey(dish._id, selectedCustomizations);

    setItems((prev) => {
      const existingIndex = prev.findIndex((item) => item.cartKey === cartKey);
      if (existingIndex > -1) {
        return prev.map((item, idx) =>
          idx === existingIndex ? { ...item, quantity: item.quantity + qty } : item
        );
      }

      return [
        ...prev,
        {
          cartKey,
          menuItem: dish._id,
          name: dish.name,
          price: unitPrice,
          image: dish.image,
          category: dish.category,
          quantity: qty,
          selectedCustomizations,
        },
      ];
    });
  };

  const updateQuantity = (cartKey, nextQuantity) => {
    if (nextQuantity <= 0) {
      removeFromCart(cartKey);
      return;
    }
    setItems((prev) =>
      prev.map((item) => (item.cartKey === cartKey ? { ...item, quantity: nextQuantity } : item))
    );
  };

  const removeFromCart = (cartKey) => {
    setItems((prev) => prev.filter((item) => item.cartKey !== cartKey));
  };

  const clearCart = () => {
    setItems([]);
  };

  const summary = useMemo(() => {
    const subtotal = Number(
      items.reduce((sum, item) => sum + item.price * item.quantity, 0).toFixed(2)
    );
    const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
    const deliveryFee =
      subtotal === 0 || subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : STANDARD_DELIVERY_FEE;
    const total = Number((subtotal + deliveryFee).toFixed(2));

    return {
      subtotal,
      deliveryFee,
      total,
      totalItems,
      freeDeliveryThreshold: FREE_DELIVERY_THRESHOLD,
    };
  }, [items]);

  return (
    <CartContext.Provider
      value={{
        items,
        ...summary,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used inside a CartProvider');
  }
  return ctx;
};
