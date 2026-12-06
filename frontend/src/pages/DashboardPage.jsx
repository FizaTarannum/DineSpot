import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Utensils,
  ShoppingBag,
  Package,
  User,
  CheckCircle2,
  AlertCircle,
  Clock,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { orderService } from '../services/orderService';
import { extractApiError } from '../services/api';
import './DashboardPage.css';

const STATUS_CLASS = {
  Pending: 'status-pending',
  Confirmed: 'status-confirmed',
  Preparing: 'status-preparing',
  'Out for Delivery': 'status-delivery',
  Delivered: 'status-delivered',
  Cancelled: 'status-cancelled',
};

const DashboardPage = () => {
  const { user, updateProfile } = useAuth();
  const { totalItems } = useCart();
  const location = useLocation();
  const newOrderNumber = location.state?.newOrderNumber;

  const [activeTab, setActiveTab] = useState('orders');
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [ordersError, setOrdersError] = useState('');

  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    address: user?.address || '',
  });
  const [profileMsg, setProfileMsg] = useState('');
  const [profileErr, setProfileErr] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  useEffect(() => {
    if (user) {
      setProfileForm({
        name: user.name || '',
        phone: user.phone || '',
        address: user.address || '',
      });
    }
  }, [user]);

  useEffect(() => {
    let active = true;
    const loadOrders = async () => {
      setLoadingOrders(true);
      setOrdersError('');
      try {
        const data = await orderService.getMyOrders();
        if (active) setOrders(data);
      } catch (err) {
        if (active) setOrdersError(extractApiError(err));
      } finally {
        if (active) setLoadingOrders(false);
      }
    };
    loadOrders();
    return () => {
      active = false;
    };
  }, []);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setProfileMsg('');
    setProfileErr('');
    if (!profileForm.name.trim() || profileForm.name.trim().length < 2) {
      setProfileErr('Name must be at least 2 characters.');
      return;
    }

    setSavingProfile(true);
    try {
      await updateProfile(profileForm);
      setProfileMsg('Your profile details have been updated.');
    } catch (err) {
      setProfileErr(extractApiError(err));
    } finally {
      setSavingProfile(false);
    }
  };

  return (
    <div className="container section dashboard-page">
      <div className="dashboard-welcome card">
        <div>
          <span className="section-eyebrow">Customer Dashboard</span>
          <h1>Welcome back, {user?.name || 'Guest'}</h1>
          <p>Manage your active orders, saved delivery details, and dining preferences.</p>
        </div>

        <div className="dashboard-quick-links">
          <Link to="/menu" className="btn btn-primary">
            <Utensils size={16} /> Explore Menu
          </Link>
          <Link to="/cart" className="btn btn-outline">
            <ShoppingBag size={16} /> Cart ({totalItems})
          </Link>
        </div>
      </div>

      {newOrderNumber && (
        <div className="alert alert-success" style={{ marginTop: '1.25rem' }}>
          <CheckCircle2 size={18} style={{ flexShrink: 0 }} />
          <span>
            Order <strong>{newOrderNumber}</strong> has been placed! Our kitchen will begin
            preparing your meal shortly.
          </span>
        </div>
      )}

      <div className="dashboard-tabs">
        <button
          type="button"
          className={`dash-tab ${activeTab === 'orders' ? 'is-active' : ''}`}
          onClick={() => setActiveTab('orders')}
        >
          <Package size={16} /> My Orders ({orders.length})
        </button>
        <button
          type="button"
          className={`dash-tab ${activeTab === 'profile' ? 'is-active' : ''}`}
          onClick={() => setActiveTab('profile')}
        >
          <User size={16} /> Profile Details
        </button>
      </div>

      {activeTab === 'orders' ? (
        <section className="orders-section">
          {loadingOrders ? (
            <div className="card" style={{ padding: '2rem', textAlign: 'center' }}>
              Loading your orders...
            </div>
          ) : ordersError ? (
            <div className="alert alert-error">
              <AlertCircle size={18} style={{ flexShrink: 0 }} />
              <span>{ordersError}</span>
            </div>
          ) : orders.length === 0 ? (
            <div className="card empty-orders">
              <h3>No orders placed yet</h3>
              <p>Once you place an order, you can track its status and review items here.</p>
              <Link to="/menu" className="btn btn-accent">
                Order Your First Meal
              </Link>
            </div>
          ) : (
            <div className="orders-list">
              {orders.map((order) => (
                <article key={order._id} className="order-card card">
                  <div className="order-card-top">
                    <div>
                      <span className="order-number">{order.orderNumber}</span>
                      <span className="order-date">
                        <Clock size={14} />
                        {new Date(order.createdAt).toLocaleString()}
                      </span>
                    </div>
                    <span className={`order-status ${STATUS_CLASS[order.status] || ''}`}>
                      {order.status}
                    </span>
                  </div>

                  <ul className="order-items-list">
                    {order.items.map((item, idx) => (
                      <li key={`${order._id}-${idx}`}>
                        <span>
                          {item.quantity} × {item.name}
                        </span>
                        <span>${(item.price * item.quantity).toFixed(2)}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="order-card-bottom">
                    <div className="order-meta">
                      <span>Deliver to: {order.deliveryAddress}</span>
                      <span>Payment: {order.paymentMethod}</span>
                    </div>
                    <strong className="order-total">Total: ${order.total.toFixed(2)}</strong>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      ) : (
        <section className="profile-section card">
          <h2>Personal & Delivery Information</h2>
          <p className="profile-sub">
            Keep your phone and address up to date for faster checkout.
          </p>

          {profileMsg && (
            <div className="alert alert-success">
              <CheckCircle2 size={18} />
              <span>{profileMsg}</span>
            </div>
          )}
          {profileErr && (
            <div className="alert alert-error">
              <AlertCircle size={18} />
              <span>{profileErr}</span>
            </div>
          )}

          <form onSubmit={handleProfileSave}>
            <div className="form-group">
              <label className="form-label" htmlFor="prof-email">
                Email Address
              </label>
              <input
                id="prof-email"
                type="email"
                className="form-input"
                value={user?.email || ''}
                disabled
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="prof-name">
                Full Name
              </label>
              <input
                id="prof-name"
                type="text"
                className="form-input"
                value={profileForm.name}
                onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="prof-phone">
                Phone Number
              </label>
              <input
                id="prof-phone"
                type="tel"
                className="form-input"
                value={profileForm.phone}
                onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="prof-address">
                Default Delivery Address
              </label>
              <textarea
                id="prof-address"
                rows="3"
                className="form-textarea"
                value={profileForm.address}
                onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })}
              />
            </div>

            <button type="submit" className="btn btn-primary" disabled={savingProfile}>
              {savingProfile ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </section>
      )}
    </div>
  );
};

export default DashboardPage;
