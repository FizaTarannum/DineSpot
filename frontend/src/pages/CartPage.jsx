import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext';
import './CartPage.css';

const CartPage = () => {
  const {
    items,
    subtotal,
    deliveryFee,
    total,
    freeDeliveryThreshold,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useCart();
  const navigate = useNavigate();

  if (items.length === 0) {
    return (
      <div className="container section">
        <div className="cart-empty card">
          <div className="cart-empty-icon">
            <ShoppingBag size={30} />
          </div>
          <h1>Your table basket is empty</h1>
          <p>
            Explore our seasonal starters, wood-fired mains, and artisan desserts to start building
            your order.
          </p>
          <Link to="/menu" className="btn btn-primary btn-lg">
            Explore Menu <ArrowRight size={17} />
          </Link>
        </div>
      </div>
    );
  }

  const remainingForFreeDelivery = Math.max(0, freeDeliveryThreshold - subtotal);

  return (
    <div className="container section cart-page">
      <div className="section-header">
        <div>
          <span className="section-eyebrow">Your Selection</span>
          <h1 className="section-title">Order Basket</h1>
        </div>
        <button type="button" className="btn btn-ghost" onClick={clearCart}>
          <Trash2 size={16} /> Clear Cart
        </button>
      </div>

      <div className="cart-layout">
        <div className="cart-items-list">
          {items.map((item) => (
            <div key={item.cartKey} className="cart-item card">
              <img
                src={item.image || '/images/dish-fallback.svg'}
                alt={item.name}
                className="cart-item-img"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = '/images/dish-fallback.svg';
                }}
              />

              <div className="cart-item-info">
                <span className="cart-item-cat">{item.category}</span>
                <h3>{item.name}</h3>
                {item.selectedCustomizations?.length > 0 && (
                  <p className="cart-item-custom">
                    {item.selectedCustomizations
                      .map((c) => `${c.group}: ${c.option}`)
                      .join(' • ')}
                  </p>
                )}
                <span className="cart-item-unit">${item.price.toFixed(2)} each</span>
              </div>

              <div className="cart-item-controls">
                <div className="qty-control">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => updateQuantity(item.cartKey, item.quantity - 1)}
                  >
                    <Minus size={14} />
                  </button>
                  <span>{item.quantity}</span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() => updateQuantity(item.cartKey, item.quantity + 1)}
                  >
                    <Plus size={14} />
                  </button>
                </div>

                <div className="cart-item-total">
                  <strong>${(item.price * item.quantity).toFixed(2)}</strong>
                  <button
                    type="button"
                    className="remove-link"
                    onClick={() => removeFromCart(item.cartKey)}
                  >
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <aside className="cart-summary card">
          <h2>Order Summary</h2>

          {remainingForFreeDelivery > 0 ? (
            <p className="delivery-hint">
              Add <strong>${remainingForFreeDelivery.toFixed(2)}</strong> more for complimentary
              delivery.
            </p>
          ) : (
            <p className="delivery-hint is-unlocked">You’ve unlocked free delivery!</p>
          )}

          <div className="summary-rows">
            <div className="summary-row">
              <span>Subtotal</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            <div className="summary-row">
              <span>Delivery Fee</span>
              <span>{deliveryFee === 0 ? 'Free' : `$${deliveryFee.toFixed(2)}`}</span>
            </div>
            <div className="summary-row summary-total">
              <span>Total</span>
              <span>${total.toFixed(2)}</span>
            </div>
          </div>

          <button
            type="button"
            className="btn btn-accent btn-lg"
            style={{ width: '100%' }}
            onClick={() => navigate('/checkout')}
          >
            Proceed to Checkout <ArrowRight size={17} />
          </button>

          <Link to="/menu" className="btn btn-ghost" style={{ width: '100%', marginTop: '0.5rem' }}>
            Continue Browsing Menu
          </Link>
        </aside>
      </div>
    </div>
  );
};

export default CartPage;
