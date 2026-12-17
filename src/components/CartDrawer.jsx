import { useState, useEffect } from 'react';
import {
  X,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Minus,
  Plus,
  ShoppingBag,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react';
import { useStore } from '../context/StoreContext.jsx';
import { CATEGORY_STEPS } from '../data/components.js';
import { resolveBuildParts } from '../engine/compatibility.js';
import { formatRub } from '../utils/format.js';
import './CartDrawer.css';

export function CartDrawer() {
  const {
    cart,
    cartStats,
    promoCode,
    applyPromoCode,
    removePromoCode,
    isCartOpen,
    setIsCartOpen,
    setIsCheckoutOpen,
    updateCartQuantity,
    removeFromCart,
    loadBuildToConfigurator,
    navigate,
  } = useStore();

  const [promoInput, setPromoInput] = useState('');
  const [expandedIds, setExpandedIds] = useState({});

  useEffect(() => {
    if (!isCartOpen) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') setIsCartOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isCartOpen, setIsCartOpen]);

  if (!isCartOpen) return null;

  const toggleExpand = (id) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleApplyPromo = (e) => {
    e.preventDefault();
    if (!promoInput.trim()) return;
    const res = applyPromoCode(promoInput);
    if (res.ok) setPromoInput('');
  };

  const handleEditCustomBuild = (item) => {
    setIsCartOpen(false);
    loadBuildToConfigurator(item.parts, item.name);
  };

  const handleStartCheckout = () => {
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  };

  return (
    <div
      className="drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Корзина покупок"
      onClick={(e) => {
        if (e.target === e.currentTarget) setIsCartOpen(false);
      }}
    >
      <aside className="cart-drawer" id="cart-drawer">
        <div className="cart-drawer-header">
          <h2 className="cart-drawer-title brand-font">
            КОРЗИНА <span className="cart-title-sep">·</span>{' '}
            <span className="mono">{cartStats.count}</span>
          </h2>
          <button
            type="button"
            id="cart-close-btn"
            className="drawer-close-btn"
            onClick={() => setIsCartOpen(false)}
            aria-label="Закрыть корзину"
          >
            <X size={20} />
          </button>
        </div>

        {cart.length === 0 ? (
          <div className="cart-empty">
            <div className="cart-empty-icon">
              <ShoppingBag size={28} strokeWidth={1.5} />
            </div>
            <h3>Корзина пока пуста</h3>
            <p>
              Соберите персональную систему в конфигураторе или выберите готовый ПК из наличия.
            </p>
            <div className="cart-empty-actions">
              <button
                type="button"
                className="btn btn-primary btn-full"
                onClick={() => {
                  setIsCartOpen(false);
                  navigate('configurator');
                }}
              >
                Открыть конфигуратор
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-full"
                onClick={() => {
                  setIsCartOpen(false);
                  navigate('builds');
                }}
              >
                Готовые сборки
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="cart-items-list">
              {cart.map((item) => {
                const isCustom = item.type === 'custom';
                const resolvedParts = item.parts ? resolveBuildParts(item.parts) : null;
                const isExpanded = Boolean(expandedIds[item.id]);

                return (
                  <article key={item.id} className="cart-item">
                    <div className="cart-item-top">
                      <div className="cart-item-info">
                        <div className="cart-item-name">{item.name}</div>
                        <div className="cart-item-subtitle">{item.subtitle}</div>

                        {!isCustom && item.summaryLine && (
                          <div className="cart-item-summary mono">{item.summaryLine}</div>
                        )}

                        {item.options && item.options.length > 0 && (
                          <ul className="cart-item-options">
                            {item.options.map((opt) => (
                              <li key={opt.id}>+ {opt.name}</li>
                            ))}
                          </ul>
                        )}

                        {isCustom && resolvedParts && (
                          <div className="cart-custom-parts-wrap">
                            <ul className="cart-custom-preview">
                              {(isExpanded ? CATEGORY_STEPS : CATEGORY_STEPS.slice(0, 5)).map(
                                (step) => {
                                  const part = resolvedParts[step.key];
                                  if (!part) return null;
                                  return (
                                    <li key={step.key}>
                                      <span className="cart-part-bullet" />
                                      <span>{part.name}</span>
                                    </li>
                                  );
                                }
                              )}
                            </ul>
                            <button
                              type="button"
                              className="cart-expand-btn"
                              onClick={() => toggleExpand(item.id)}
                            >
                              {isExpanded ? (
                                <>
                                  Свернуть состав <ChevronUp size={14} />
                                </>
                              ) : (
                                <>
                                  Весь состав (8) <ChevronDown size={14} />
                                </>
                              )}
                            </button>
                          </div>
                        )}
                      </div>

                      <div className="cart-item-thumb">
                        <img src={item.image} alt={item.name} />
                      </div>
                    </div>

                    <div className="cart-item-footer">
                      <div className="cart-qty-control" aria-label="Количество">
                        <button
                          type="button"
                          className="qty-btn"
                          onClick={() => updateCartQuantity(item.id, -1)}
                          aria-label="Уменьшить количество"
                        >
                          <Minus size={13} />
                        </button>
                        <span className="qty-val mono">{item.quantity}</span>
                        <button
                          type="button"
                          className="qty-btn"
                          onClick={() => updateCartQuantity(item.id, 1)}
                          aria-label="Увеличить количество"
                        >
                          <Plus size={13} />
                        </button>
                      </div>

                      <div className="cart-item-price mono">
                        {formatRub(item.unitPrice * item.quantity)}
                      </div>

                      <div className="cart-item-links">
                        {isCustom && (
                          <button
                            type="button"
                            className="cart-text-action"
                            onClick={() => handleEditCustomBuild(item)}
                          >
                            <SlidersHorizontal size={13} />
                            Изменить
                          </button>
                        )}
                        <button
                          type="button"
                          className="cart-text-action cart-text-action--danger"
                          onClick={() => removeFromCart(item.id)}
                          aria-label={`Удалить ${item.name}`}
                        >
                          <Trash2 size={13} />
                          Удалить
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            <div className="cart-drawer-footer">
              <form className="promo-row" onSubmit={handleApplyPromo}>
                <input
                  id="cart-promo-input"
                  type="text"
                  className="promo-input mono"
                  placeholder="ПРОМОКОД (MONOLITH5)"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                />
                {cartStats.hasPromo ? (
                  <button
                    type="button"
                    id="cart-promo-remove"
                    className="promo-applied-pill mono"
                    onClick={removePromoCode}
                    title="Удалить промокод"
                  >
                    {promoCode} (-5%) <X size={13} />
                  </button>
                ) : (
                  <button
                    type="submit"
                    id="cart-promo-apply"
                    className="btn btn-secondary btn-sm"
                  >
                    Применить
                  </button>
                )}
              </form>

              <div className="cart-totals">
                <div className="cart-total-row">
                  <span>Стоимость товаров</span>
                  <span className="mono">{formatRub(cartStats.subtotal)}</span>
                </div>
                {cartStats.hasPromo && (
                  <div className="cart-total-row cart-total-row--discount">
                    <span>Скидка ({promoCode})</span>
                    <span className="mono">−{formatRub(cartStats.discount)}</span>
                  </div>
                )}
                <div className="cart-total-row">
                  <span>Доставка курьером</span>
                  <span className="mono">0 ₽</span>
                </div>
                <div className="cart-total-grand">
                  <span>Итого</span>
                  <span className="mono" id="cart-total-value">
                    {formatRub(cartStats.total)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                id="cart-checkout-btn"
                className="btn btn-primary btn-lg btn-full"
                onClick={handleStartCheckout}
              >
                ОФОРМИТЬ ЗАКАЗ
                <ArrowRight size={17} />
              </button>

              <div className="cart-assurance">
                Бесплатная доставка курьером · Гарантия 3 года · 24ч стресс-тест
              </div>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
