import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Banknote, CheckCircle2, AlertCircle, ArrowLeft } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { orderService } from '../services/orderService';
import { extractApiError } from '../services/api';
import './CheckoutPage.css';

const CheckoutPage = () => {
  const { items, subtotal, deliveryFee, total, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    customerName: user?.name || '',
    phone: user?.phone || '',
    deliveryAddress: user?.address || '',
    notes: '',
  });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        customerName: prev.customerName || user.name || '',
        phone: prev.phone || user.phone || '',
        deliveryAddress: prev.deliveryAddress || user.address || '',
      }));
    }
  }, [user]);

  const validate = () => {
    const nextErrors = {};
    if (!form.customerName.trim() || form.customerName.trim().length < 2) {
      nextErrors.customerName = 'Please enter your full name (at least 2 characters).';
    }
    const digits = form.phone.replace(/\D/g, '');
    if (digits.length < 7) {
      nextErrors.phone = 'Please enter a valid phone number.';
    }
    if (!form.deliveryAddress.trim() || form.deliveryAddress.trim().length < 8) {
      nextErrors.deliveryAddress = 'Please enter a complete delivery address.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      const payload = {
        customerName: form.customerName.trim(),
        phone: form.phone.trim(),
        deliveryAddress: form.deliveryAddress.trim(),
        notes: form.notes.trim(),
        paymentMethod: 'Cash on Delivery',
        items: items.map((item) => ({
          menuItem: item.menuItem,
          quantity: item.quantity,
          selectedCustomizations: item.selectedCustomizations || [],
        })),
      };

      const order = await orderService.createOrder(payload);
      clearCart();
      navigate('/dashboard', { state: { newOrderNumber: order.orderNumber } });
    } catch (err) {
      setSubmitError(extractApiError(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="container section">
        <div className="card" style={{ maxWidth: 520, margin: '0 auto', padding: '2.5rem', textAlign: 'center' }}>
          <h1 className="section-title" style={{ fontSize: '2rem', marginBottom: '0.75rem' }}>
            Nothing to check out yet
          </h1>
          <p style={{ color: 'var(--color-text-secondary)', marginBottom: '1.5rem' }}>
            Your cart is currently empty. Add dishes from our menu before placing an order.
          </p>
          <Link to="/menu" className="btn btn-primary">
            Browse Menu
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container section checkout-page">
      <Link to="/cart" className="back-link">
        <ArrowLeft size={16} /> Back to Cart
      </Link>

      <div className="section-header" style={{ marginTop: '0.75rem' }}>
        <div>
          <span className="section-eyebrow">Complete Your Order</span>
          <h1 className="section-title">Delivery & Checkout</h1>
        </div>
      </div>

      <div className="checkout-grid">
        <form className="checkout-form card" onSubmit={handleSubmit} noValidate>
          <h2>Delivery Details</h2>

          {submitError && (
            <div className="alert alert-error">
              <AlertCircle size={18} style={{ flexShrink: 0 }} />
              <span>{submitError}</span>
            </div>
          )}

          <div className="form-group">
            <label htmlFor="customerName" className="form-label">
              Full Name
            </label>
            <input
              id="customerName"
              type="text"
              className="form-input"
              placeholder="e.g., Maya Lin"
              value={form.customerName}
              onChange={(e) => setForm({ ...form, customerName: e.target.value })}
            />
            {errors.customerName && <span className="form-error">{errors.customerName}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="phone" className="form-label">
              Phone Number
            </label>
            <input
              id="phone"
              type="tel"
              className="form-input"
              placeholder="e.g., +1 (555) 392-1044"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
            {errors.phone && <span className="form-error">{errors.phone}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="deliveryAddress" className="form-label">
              Delivery Address
            </label>
            <textarea
              id="deliveryAddress"
              rows="3"
              className="form-textarea"
              placeholder="Street address, apartment/suite, and delivery instructions"
              value={form.deliveryAddress}
              onChange={(e) => setForm({ ...form, deliveryAddress: e.target.value })}
            />
            {errors.deliveryAddress && <span className="form-error">{errors.deliveryAddress}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="notes" className="form-label">
              Kitchen or Rider Notes (Optional)
            </label>
            <input
              id="notes"
              type="text"
              className="form-input"
              placeholder="e.g., Extra napkins, ring bell on arrival"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
            />
          </div>

          <div className="payment-box">
            <span className="form-label">Payment Method</span>
            <div className="payment-option is-selected">
              <Banknote size={20} />
              <div>
                <strong>Cash on Delivery</strong>
                <small>Pay comfortably when your fresh order arrives at your door.</small>
              </div>
              <CheckCircle2 size={18} className="payment-check" />
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-accent btn-lg"
            style={{ width: '100%', marginTop: '1.25rem' }}
            disabled={submitting}
          >
            {submitting ? 'Placing Your Order...' : `Place Order • $${total.toFixed(2)}`}
          </button>
        </form>

        <aside className="checkout-summary card">
          <h2>Order Summary</h2>
          <ul className="checkout-items">
            {items.map((item) => (
              <li key={item.cartKey} className="checkout-item-row">
                <div>
                  <strong>
                    {item.quantity} × {item.name}
                  </strong>
                  {item.selectedCustomizations?.length > 0 && (
                    <small>
                      {item.selectedCustomizations.map((c) => c.option).join(', ')}
                    </small>
                  )}
                </div>
                <span>${(item.price * item.quantity).toFixed(2)}</span>
              </li>
            ))}
          </ul>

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
              <span>Total (Cash on Delivery)</span>
              <span>${total.toFixed(2)}</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default CheckoutPage;
