import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Leaf, ShoppingBag, User, Menu as MenuIcon, X, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import './Navbar.css';

const Navbar = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const { totalItems } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  const closeMenu = () => setMobileOpen(false);

  return (
    <header className="navbar-wrapper">
      <div className="container navbar">
        <Link to="/" className="navbar-brand" onClick={closeMenu}>
          <span className="brand-emblem">
            <Leaf size={18} strokeWidth={2.2} />
          </span>
          <span className="brand-text">
            <strong>DineSpot</strong>
            <small>Modern Bistro</small>
          </span>
        </Link>

        <nav className={`navbar-links ${mobileOpen ? 'is-open' : ''}`} aria-label="Main navigation">
          <NavLink to="/" end className="nav-link" onClick={closeMenu}>
            Home
          </NavLink>
          <NavLink to="/menu" className="nav-link" onClick={closeMenu}>
            Menu
          </NavLink>
          <NavLink to="/cart" className="nav-link nav-cart" onClick={closeMenu}>
            <ShoppingBag size={17} />
            <span>Cart</span>
            {totalItems > 0 && <span className="cart-pill">{totalItems}</span>}
          </NavLink>

          <div className="nav-auth-group">
            {isAuthenticated ? (
              <>
                <NavLink to="/dashboard" className="btn btn-outline btn-sm" onClick={closeMenu}>
                  <User size={15} />
                  <span>{user?.name?.split(' ')[0] || 'Dashboard'}</span>
                </NavLink>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={handleLogout}
                  title="Sign out"
                >
                  <LogOut size={15} />
                  <span>Sign Out</span>
                </button>
              </>
            ) : (
              <>
                <NavLink to="/login" className="nav-link" onClick={closeMenu}>
                  Login
                </NavLink>
                <NavLink to="/register" className="btn btn-primary btn-sm" onClick={closeMenu}>
                  Register
                </NavLink>
              </>
            )}
          </div>
        </nav>

        <div className="navbar-mobile-actions">
          <Link to="/cart" className="mobile-cart-btn" aria-label="View Cart" onClick={closeMenu}>
            <ShoppingBag size={20} />
            {totalItems > 0 && <span className="cart-pill">{totalItems}</span>}
          </Link>
          <button
            type="button"
            className="mobile-toggle-btn"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            {mobileOpen ? <X size={22} /> : <MenuIcon size={22} />}
          </button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
