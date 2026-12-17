import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { CONFIGURATOR_PRESETS } from '../data/components.js';
import { STUDIO_IMAGES } from '../assets/images/index.js';
import { evaluateCompatibility } from '../engine/compatibility.js';

const StoreContext = createContext(null);

const STORAGE_CART_KEY = 'monolith_cart_v1';
const STORAGE_BUILD_KEY = 'monolith_build_v1';
const STORAGE_PROMO_KEY = 'monolith_promo_v1';
const STORAGE_COUNTER_KEY = 'monolith_custom_seq_v1';

export const VALID_PROMO_CODE = 'MONOLITH5';
export const PROMO_DISCOUNT_RATE = 0.05;

function parsePageFromHash() {
  const hash = (window.location.hash || '').replace(/^#/, '');
  if (hash.startsWith('/configurator')) return 'configurator';
  if (hash.startsWith('/builds')) return 'builds';
  if (hash.startsWith('/about')) return 'about';
  return 'landing';
}

function pageToHash(page) {
  if (page === 'configurator') return '#/configurator';
  if (page === 'builds') return '#/builds';
  if (page === 'about') return '#/about';
  return '#/';
}

function loadJson(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function StoreProvider({ children }) {
  const [page, setPage] = useState(() => parsePageFromHash());
  const [build, setBuild] = useState(() => {
    const saved = loadJson(STORAGE_BUILD_KEY, null);
    if (saved && typeof saved === 'object') return saved;
    return { ...CONFIGURATOR_PRESETS[0].parts };
  });
  const [activeStep, setActiveStep] = useState('cpu');
  const [cart, setCart] = useState(() => loadJson(STORAGE_CART_KEY, []));
  const [promoCode, setPromoCode] = useState(() => loadJson(STORAGE_PROMO_KEY, ''));
  const [customSeq, setCustomSeq] = useState(() => loadJson(STORAGE_COUNTER_KEY, 84));
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [toasts, setToasts] = useState([]);

  // Sync URL hash <-> page state
  useEffect(() => {
    const handleHashChange = () => {
      setPage(parsePageFromHash());
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Persist to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_BUILD_KEY, JSON.stringify(build));
    } catch {
      // ignore storage quota errors
    }
  }, [build]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_CART_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_PROMO_KEY, JSON.stringify(promoCode));
    } catch {
      // ignore
    }
  }, [promoCode]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_COUNTER_KEY, JSON.stringify(customSeq));
    } catch {
      // ignore
    }
  }, [customSeq]);

  const addToast = useCallback((message, tone = 'signal') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const navigate = useCallback((targetPage) => {
    setPage(targetPage);
    const nextHash = pageToHash(targetPage);
    try {
      if (window.location.hash !== nextHash) {
        window.location.hash = nextHash;
      }
    } catch {
      // ignore hash restrictions in sandboxed preview iframes
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const selectComponent = useCallback((category, componentId) => {
    setBuild((prev) => ({ ...prev, [category]: componentId }));
  }, []);

  const applyPreset = useCallback(
    (parts, label) => {
      setBuild({ ...parts });
      if (label) {
        addToast(`Применён пресет «${label}»`, 'ok');
      }
    },
    [addToast]
  );

  const resetBuild = useCallback(() => {
    setBuild({
      cpu: null,
      motherboard: null,
      gpu: null,
      ram: null,
      ssd: null,
      cooler: null,
      psu: null,
      case: null,
    });
    setActiveStep('cpu');
    addToast('Конфигурация сброшена');
  }, [addToast]);

  const loadBuildToConfigurator = useCallback(
    (parts, sourceTitle) => {
      setBuild({ ...parts });
      setActiveStep('gpu');
      navigate('configurator');
      addToast(
        sourceTitle
          ? `Сборка ${sourceTitle} загружена в конфигуратор`
          : 'Сборка загружена в конфигуратор',
        'ok'
      );
    },
    [navigate, addToast]
  );

  const addPrebuiltToCart = useCallback(
    (system, selectedOptions = []) => {
      const optionsPrice = selectedOptions.reduce((sum, opt) => sum + opt.price, 0);
      const optionKey = selectedOptions
        .map((o) => o.id)
        .sort()
        .join('+');
      const itemId = `prebuilt-${system.id}${optionKey ? `-${optionKey}` : ''}`;

      setCart((prev) => {
        const existing = prev.find((item) => item.id === itemId);
        if (existing) {
          return prev.map((item) =>
            item.id === itemId ? { ...item, quantity: item.quantity + 1 } : item
          );
        }
        return [
          ...prev,
          {
            id: itemId,
            type: 'prebuilt',
            name: system.name,
            subtitle: system.tagline,
            summaryLine: system.highlights.slice(0, 3).join(' · '),
            image: system.image,
            unitPrice: system.price + optionsPrice,
            quantity: 1,
            parts: { ...system.parts },
            options: selectedOptions,
          },
        ];
      });
      setIsCartOpen(true);
      addToast(`${system.name} добавлен в корзину`, 'ok');
    },
    [addToast]
  );

  const addCustomBuildToCart = useCallback(() => {
    const compat = evaluateCompatibility(build);
    if (!compat.isComplete) {
      addToast('Выберите все 8 комплектующих перед добавлением в корзину');
      return false;
    }
    if (!compat.isCompatible) {
      addToast('Устраните конфликты совместимости перед добавлением в корзину');
      return false;
    }

    const seqNum = String(customSeq).padStart(3, '0');
    setCustomSeq((n) => n + 1);

    const item = {
      id: `custom-${Date.now()}`,
      type: 'custom',
      name: `КАСТОМНАЯ СБОРКА #${seqNum}`,
      subtitle: 'Индивидуальная конфигурация MONOLITH',
      summaryLine: [
        compat.parts.cpu?.name,
        compat.parts.gpu?.name,
        compat.parts.ram?.name,
      ]
        .filter(Boolean)
        .join(' · '),
      image: compat.parts.case?.image || STUDIO_IMAGES.heroStealth,
      unitPrice: compat.totalPrice,
      quantity: 1,
      parts: { ...build },
      options: [],
    };

    setCart((prev) => [item, ...prev]);
    setIsCartOpen(true);
    addToast(`${item.name} добавлена в корзину`, 'ok');
    return true;
  }, [build, customSeq, addToast]);

  const updateCartQuantity = useCallback((itemId, delta) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.id === itemId ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const removeFromCart = useCallback((itemId) => {
    setCart((prev) => prev.filter((item) => item.id !== itemId));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
    setPromoCode('');
  }, []);

  const applyPromoCode = useCallback(
    (rawCode) => {
      const normalized = rawCode.trim().toUpperCase();
      if (normalized === VALID_PROMO_CODE) {
        setPromoCode(VALID_PROMO_CODE);
        addToast('Промокод MONOLITH5 активирован (-5%)', 'ok');
        return { ok: true };
      }
      addToast('Неверный промокод. Попробуйте MONOLITH5');
      return { ok: false };
    },
    [addToast]
  );

  const removePromoCode = useCallback(() => {
    setPromoCode('');
  }, []);

  const cartStats = useMemo(() => {
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
    const hasPromo = promoCode === VALID_PROMO_CODE && subtotal > 0;
    const discount = hasPromo ? Math.round(subtotal * PROMO_DISCOUNT_RATE) : 0;
    const total = Math.max(0, subtotal - discount);
    return { count, subtotal, discount, total, hasPromo };
  }, [cart, promoCode]);

  const value = {
    page,
    navigate,
    build,
    activeStep,
    setActiveStep,
    selectComponent,
    applyPreset,
    resetBuild,
    loadBuildToConfigurator,
    cart,
    cartStats,
    promoCode,
    applyPromoCode,
    removePromoCode,
    isCartOpen,
    setIsCartOpen,
    isCheckoutOpen,
    setIsCheckoutOpen,
    addPrebuiltToCart,
    addCustomBuildToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    toasts,
    addToast,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
