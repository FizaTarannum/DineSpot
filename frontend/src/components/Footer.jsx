import { Link } from 'react-router-dom';
import { Leaf, MapPin, Clock, Phone } from 'lucide-react';
import './Footer.css';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <div className="footer-logo">
            <span className="brand-emblem">
              <Leaf size={18} />
            </span>
            <span className="font-display footer-name">DineSpot</span>
          </div>
          <p className="footer-tagline">Good food, great company, zero hassle.</p>
          <p className="footer-desc">
            A modern neighborhood bistro crafting seasonal starters, wood-fired mains, and
            handcrafted desserts with locally sourced olive oil and farm-fresh produce.
          </p>
        </div>

        <div className="footer-col">
          <h4>Explore</h4>
          <ul>
            <li><Link to="/">Home</Link></li>
            <li><Link to="/menu">Seasonal Menu</Link></li>
            <li><Link to="/cart">Your Cart</Link></li>
            <li><Link to="/dashboard">Customer Dashboard</Link></li>
          </ul>
        </div>

        <div className="footer-col">
          <h4>Kitchen Hours</h4>
          <ul className="footer-meta">
            <li><Clock size={15} /> Tue – Thu: 11:30 AM – 10:00 PM</li>
            <li><Clock size={15} /> Fri – Sun: 11:00 AM – 11:00 PM</li>
            <li><MapPin size={15} /> 214 Olive Grove Lane, Bistro Quarter</li>
            <li><Phone size={15} /> +1 (555) 234-8910</li>
          </ul>
        </div>
      </div>

      <div className="container footer-bottom">
        <p>&copy; {new Date().getFullYear()} DineSpot Modern Bistro. All rights reserved.</p>
        <p>Freshly prepared to order • Cash on Delivery available</p>
      </div>
    </footer>
  );
};

export default Footer;
