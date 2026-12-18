import { useState, useEffect, useRef } from 'react';
import { ShoppingBag, Menu, X } from 'lucide-react';
import { useStore } from '../context/StoreContext.jsx';
import './Header.css';

const NAV_ITEMS = [
  { id: 'landing', label: 'Главная' },
  { id: 'configurator', label: 'Конфигуратор' },
  { id: 'builds', label: 'Готовые сборки' },
  { id: 'about', label: 'О нас' },
];

export function Header() {
  const { page, navigate, cartStats, setIsCartOpen } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [cartBump, setCartBump] = useState(false);
  const prevCountRef = useRef(cartStats.count);

  useEffect(() => {
    if (cartStats.count > prevCountRef.current) {
      setCartBump(true);
      const t = window.setTimeout(() => setCartBump(false), 400);
      prevCountRef.current = cartStats.count;
      return () => window.clearTimeout(t);
    }
    prevCountRef.current = cartStats.count;
  }, [cartStats.count]);

  const handleNav = (id) => {
    navigate(id);
    setMobileMenuOpen(false);
  };

  return (
    <header className="site-header">
      <div className="container header-inner">
        <button
          type="button"
          id="nav-logo"
          className="brand-logo brand-font"
          onClick={() => handleNav('landing')}
          aria-label="MONOLITH — На главную"
        >
          MONOLITH<span className="brand-dot" aria-hidden="true" />
        </button>

        <nav className="header-nav" aria-label="Основная навигация">
          {NAV_ITEMS.map((item) => {
            const isActive = page === item.id;
            return (
              <button
                key={item.id}
                type="button"
                id={`nav-${item.id}`}
                className={`header-nav-link ${isActive ? 'is-active' : ''}`}
                onClick={() => handleNav(item.id)}
                aria-current={isActive ? 'page' : undefined}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="header-actions">
          <button
            type="button"
            id="header-cart-btn"
            className={`header-cart-btn ${cartBump ? 'cart-bump' : ''}`}
            onClick={() => setIsCartOpen(true)}
            aria-label={`Открыть корзину, товаров: ${cartStats.count}`}
          >
            <ShoppingBag size={16} strokeWidth={1.8} />
            <span>
              Корзина <span className="mono">({cartStats.count})</span>
            </span>
          </button>

          <button
            type="button"
            id="header-mobile-menu-btn"
            className="header-mobile-toggle"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Меню навигации"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="mobile-nav-panel">
          <div className="container mobile-nav-list">
            {NAV_ITEMS.map((item) => {
              const isActive = page === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`mobile-nav-link ${isActive ? 'is-active' : ''}`}
                  onClick={() => handleNav(item.id)}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
}
