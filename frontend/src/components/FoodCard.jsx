import { useState } from 'react';
import { Minus, Plus, ShoppingBag, Clock, Check, SlidersHorizontal } from 'lucide-react';
import { useCart } from '../context/CartContext';
import './FoodCard.css';

const FoodCard = ({ item }) => {
  const { addToCart } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [showCustomizations, setShowCustomizations] = useState(false);

  const [selectedOptions, setSelectedOptions] = useState(() => {
    if (!item.customizations?.length) return {};
    const defaults = {};
    item.customizations.forEach((group) => {
      if (group.options?.length) {
        defaults[group.name] = group.options[0];
      }
    });
    return defaults;
  });

  const handleOptionChange = (groupName, option) => {
    setSelectedOptions((prev) => ({ ...prev, [groupName]: option }));
  };

  const extraPrice = Object.values(selectedOptions).reduce(
    (sum, opt) => sum + (opt?.priceDelta || 0),
    0
  );
  const displayPrice = (item.price + extraPrice).toFixed(2);

  const handleAddToCart = () => {
    const selectedCustomizations = Object.entries(selectedOptions).map(([group, opt]) => ({
      group,
      option: opt.label,
      priceDelta: opt.priceDelta || 0,
    }));

    addToCart(item, quantity, selectedCustomizations);
    setQuantity(1);
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1400);
  };

  return (
    <article className="food-card card">
      <div className="food-card-media">
        <img
          src={item.image || '/images/dish-fallback.svg'}
          alt={item.name}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = '/images/dish-fallback.svg';
          }}
        />
        <span className="food-category-chip">{item.category}</span>
      </div>

      <div className="food-card-body">
        {item.dietaryTags?.length > 0 && (
          <div className="food-tags">
            {item.dietaryTags.map((tag) => (
              <span
                key={tag}
                className={`badge ${tag === 'Chef Special' ? 'badge-accent' : ''}`}
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        <div className="food-card-heading">
          <h3>{item.name}</h3>
          <span className="food-price">${displayPrice}</span>
        </div>

        <p className="food-desc">{item.description}</p>

        {item.prepTime && (
          <div className="food-meta">
            <Clock size={14} />
            <span>{item.prepTime}</span>
          </div>
        )}

        {item.customizations?.length > 0 && (
          <div className="food-customizations">
            <button
              type="button"
              className="customize-toggle"
              onClick={() => setShowCustomizations((prev) => !prev)}
            >
              <SlidersHorizontal size={14} />
              <span>{showCustomizations ? 'Hide options' : 'Customize dish'}</span>
            </button>

            {showCustomizations && (
              <div className="customization-panel">
                {item.customizations.map((group) => (
                  <div key={group.name} className="customization-group">
                    <span className="customization-group-title">{group.name}</span>
                    <div className="customization-options">
                      {group.options.map((option) => {
                        const isSelected = selectedOptions[group.name]?.label === option.label;
                        return (
                          <button
                            key={option.label}
                            type="button"
                            className={`option-pill ${isSelected ? 'is-selected' : ''}`}
                            onClick={() => handleOptionChange(group.name, option)}
                          >
                            {option.label}
                            {option.priceDelta > 0 && ` (+$${option.priceDelta.toFixed(2)})`}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="food-card-actions">
          <div className="qty-control" aria-label={`Quantity for ${item.name}`}>
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              aria-label="Decrease quantity"
            >
              <Minus size={15} />
            </button>
            <span>{quantity}</span>
            <button
              type="button"
              onClick={() => setQuantity((q) => q + 1)}
              aria-label="Increase quantity"
            >
              <Plus size={15} />
            </button>
          </div>

          <button
            type="button"
            className={`btn btn-sm ${addedFeedback ? 'btn-accent' : 'btn-primary'} add-cart-btn`}
            onClick={handleAddToCart}
          >
            {addedFeedback ? (
              <>
                <Check size={15} />
                <span>Added</span>
              </>
            ) : (
              <>
                <ShoppingBag size={15} />
                <span>Add to Cart</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
};

export default FoodCard;
