import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Leaf, UtensilsCrossed, Truck, Sparkles, AlertCircle } from 'lucide-react';
import { menuService } from '../services/menuService';
import { extractApiError } from '../services/api';
import FoodCard from '../components/FoodCard';
import './HomePage.css';

const CATEGORIES = [
  {
    name: 'Starters',
    subtitle: 'Artisanal bruschetta, crispy artichokes & small plates',
  },
  {
    name: 'Main Course',
    subtitle: 'Wood-fired salmon, hand-rolled pasta & bistro bowls',
  },
  {
    name: 'Snacks',
    subtitle: 'Truffle fries, warm pita & Mediterranean mezze',
  },
  {
    name: 'Desserts',
    subtitle: 'Citrus olive oil cake & espresso dark chocolate',
  },
];

const HomePage = () => {
  const [featuredDishes, setFeaturedDishes] = useState([]);
  const [loadingFeatured, setLoadingFeatured] = useState(true);
  const [featuredNotice, setFeaturedNotice] = useState('');

  useEffect(() => {
    let active = true;

    const loadFeatured = async () => {
      try {
        const items = await menuService.getFeaturedItems();
        if (active) {
          setFeaturedDishes(items);
          setFeaturedNotice('');
        }
      } catch (error) {
        if (active) {
          setFeaturedNotice(extractApiError(error));
        }
      } finally {
        if (active) {
          setLoadingFeatured(false);
        }
      }
    };

    loadFeatured();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="home-page">
      {/* Full-Width Hero Section */}
      <section className="hero">
        <div
          className="hero-backdrop"
          style={{ backgroundImage: "url('/images/hero-bistro.jpg')" }}
          role="img"
          aria-label="DineSpot modern bistro dining spread"
        />
        <div className="hero-overlay" />

        <div className="container hero-content">
          <span className="hero-pill">
            <Sparkles size={14} /> Seasonal Modern Bistro • Crafted Fresh Daily
          </span>
          <h1 className="hero-title">DineSpot</h1>
          <p className="hero-tagline">Good food, great company, zero hassle.</p>
          <p className="hero-description">
            Thoughtfully plated Mediterranean-inspired comfort food made with cold-pressed olive
            oil, heirloom produce, and warm hospitality—ready to order straight to your table.
          </p>
          <div className="hero-actions">
            <Link to="/menu" className="btn btn-accent btn-lg">
              <span>Explore Menu</span>
              <ArrowRight size={18} />
            </Link>
            <Link to="/register" className="btn btn-hero-ghost btn-lg">
              Create Account
            </Link>
          </div>
        </div>
      </section>

      {/* Culinary Introduction */}
      <section className="section intro-section">
        <div className="container intro-grid">
          <div className="intro-copy">
            <span className="section-eyebrow">Our Bistro Story</span>
            <h2 className="section-title">Warmth on every plate, simplicity in every order.</h2>
            <p className="intro-text">
              At DineSpot, we pair slow-crafted kitchen traditions with effortless online ordering.
              Whether you are sharing crisp starters with friends or unwinding over a comforting
              pasta bowl at home, every dish leaves our pass fresh, balanced, and unhurried.
            </p>
            <Link to="/menu" className="btn btn-outline">
              Browse Full Menu <ArrowRight size={16} />
            </Link>
          </div>

          <div className="intro-pillars">
            <div className="pillar-card card">
              <div className="pillar-icon">
                <Leaf size={20} />
              </div>
              <h3>Market-Fresh Sourcing</h3>
              <p>Seasonal greens, single-estate olive oil, and sustainable proteins.</p>
            </div>
            <div className="pillar-card card">
              <div className="pillar-icon">
                <UtensilsCrossed size={20} />
              </div>
              <h3>Custom-Plated</h3>
              <p>Clear dietary tags and thoughtful dish customizations for every palate.</p>
            </div>
            <div className="pillar-card card">
              <div className="pillar-icon">
                <Truck size={20} />
              </div>
              <h3>Zero-Hassle Delivery</h3>
              <p>Free delivery on orders over $35 with convenient Cash on Delivery.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Category Discovery */}
      <section className="section categories-section">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="section-eyebrow">Curated Courses</span>
              <h2 className="section-title">Explore by Category</h2>
            </div>
            <Link to="/menu" className="btn btn-ghost">
              View All Dishes <ArrowRight size={16} />
            </Link>
          </div>

          <div className="category-grid">
            {CATEGORIES.map((cat) => (
              <Link
                key={cat.name}
                to={`/menu?category=${encodeURIComponent(cat.name)}`}
                className="category-tile card"
              >
                <span className="category-arrow">
                  <ArrowRight size={16} />
                </span>
                <h3>{cat.name}</h3>
                <p>{cat.subtitle}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Dishes (from Backend API) */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="section-eyebrow">Chef’s Highlights</span>
              <h2 className="section-title">Featured Dishes</h2>
              <p className="section-subtitle">
                Signature favorites fetched live from our kitchen menu database.
              </p>
            </div>
            <Link to="/menu" className="btn btn-primary">
              Order Now <ArrowRight size={16} />
            </Link>
          </div>

          {loadingFeatured ? (
            <div className="menu-skeleton-grid">
              {[1, 2, 3].map((n) => (
                <div key={n} className="skeleton-card card" />
              ))}
            </div>
          ) : featuredDishes.length > 0 ? (
            <div className="featured-grid">
              {featuredDishes.map((dish) => (
                <FoodCard key={dish._id} item={dish} />
              ))}
            </div>
          ) : (
            <div className="alert alert-info">
              <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
              <div>
                <strong>Live menu awaiting database connection</strong>
                <p style={{ marginTop: '0.25rem' }}>
                  {featuredNotice ||
                    'No featured dishes are currently in food.menu_data. Connect MongoDB Atlas in backend/.env and run npm run seed inside backend/.'}
                </p>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default HomePage;
