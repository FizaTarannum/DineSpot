import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search, AlertCircle, ShoppingBag } from 'lucide-react';
import { menuService } from '../services/menuService';
import { extractApiError } from '../services/api';
import { useCart } from '../context/CartContext';
import FoodCard from '../components/FoodCard';
import './MenuPage.css';

const CATEGORY_TABS = ['All', 'Starters', 'Main Course', 'Snacks', 'Desserts'];
const DIETARY_FILTERS = ['All', 'Vegetarian', 'Vegan', 'Gluten-Free', 'Spicy', 'Chef Special'];

const MenuPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') || 'All';

  const [selectedCategory, setSelectedCategory] = useState(
    CATEGORY_TABS.includes(initialCategory) ? initialCategory : 'All'
  );
  const [selectedDietary, setSelectedDietary] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const { totalItems, total } = useCart();

  useEffect(() => {
    const paramCat = searchParams.get('category');
    if (paramCat && CATEGORY_TABS.includes(paramCat)) {
      setSelectedCategory(paramCat);
    }
  }, [searchParams]);

  useEffect(() => {
    let active = true;

    const fetchMenu = async () => {
      setLoading(true);
      setError('');
      try {
        const params = {};
        if (selectedCategory !== 'All') params.category = selectedCategory;
        if (selectedDietary !== 'All') params.dietary = selectedDietary;
        if (searchQuery.trim()) params.search = searchQuery.trim();

        const data = await menuService.getMenuItems(params);
        if (active) {
          setItems(data);
        }
      } catch (err) {
        if (active) {
          setError(extractApiError(err));
          setItems([]);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    const timer = setTimeout(fetchMenu, 180);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [selectedCategory, selectedDietary, searchQuery]);

  const handleCategorySelect = (category) => {
    setSelectedCategory(category);
    if (category === 'All') {
      searchParams.delete('category');
      setSearchParams(searchParams);
    } else {
      setSearchParams({ category });
    }
  };

  return (
    <div className="container section menu-page">
      <div className="menu-header">
        <div>
          <span className="section-eyebrow">Seasonal Kitchen</span>
          <h1 className="section-title">The DineSpot Menu</h1>
          <p className="section-subtitle">
            Prepared fresh to order. Filter by course or dietary preference and customize your
            selections before adding to cart.
          </p>
        </div>

        {totalItems > 0 && (
          <Link to="/cart" className="btn btn-accent">
            <ShoppingBag size={17} />
            <span>
              View Cart ({totalItems}) • ${total.toFixed(2)}
            </span>
          </Link>
        )}
      </div>

      {/* Filters Bar */}
      <div className="menu-controls card">
        <div className="category-tabs" role="tablist" aria-label="Menu categories">
          {CATEGORY_TABS.map((category) => (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={selectedCategory === category}
              className={`category-tab ${selectedCategory === category ? 'is-active' : ''}`}
              onClick={() => handleCategorySelect(category)}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="menu-secondary-filters">
          <div className="search-box">
            <Search size={17} className="search-icon" />
            <input
              type="search"
              className="form-input search-input"
              placeholder="Search dishes, ingredients..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="dietary-pills">
            {DIETARY_FILTERS.map((tag) => (
              <button
                key={tag}
                type="button"
                className={`dietary-pill ${selectedDietary === tag ? 'is-active' : ''}`}
                onClick={() => setSelectedDietary(tag)}
              >
                {tag === 'All' ? 'All Dietary' : tag}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Menu Grid / States */}
      {loading ? (
        <div className="menu-grid">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="skeleton-card card" />
          ))}
        </div>
      ) : error ? (
        <div className="alert alert-error">
          <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
          <div>
            <strong>Unable to fetch menu from MongoDB</strong>
            <p style={{ marginTop: '0.25rem' }}>{error}</p>
          </div>
        </div>
      ) : items.length === 0 ? (
        <div className="menu-empty card">
          <h3>No dishes match your selection</h3>
          <p>
            Try clearing your search or dietary filters. If you haven’t seeded the database yet, run{' '}
            <code>npm run seed</code> inside <code>backend/</code> after configuring MongoDB Atlas.
          </p>
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => {
              setSelectedCategory('All');
              setSelectedDietary('All');
              setSearchQuery('');
              setSearchParams({});
            }}
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="menu-grid">
          {items.map((dish) => (
            <FoodCard key={dish._id} item={dish} />
          ))}
        </div>
      )}
    </div>
  );
};

export default MenuPage;
