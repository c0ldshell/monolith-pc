import { useState, useEffect, useRef } from 'react';
import { X, ShieldCheck, Truck, CreditCard, MapPin, Check } from 'lucide-react';
import { useStore } from '../context/StoreContext.jsx';
import { STORE_INFO } from '../data/storeInfo.js';
import { formatRub } from '../utils/format.js';
import './CheckoutModal.css';

const BOOT_STEPS = [
  { code: '01', text: 'Проверка совместимости и спецификации' },
  { code: '02', text: 'Резервирование комплектующих MONOLITH LAB' },
  { code: '03', text: 'Назначение стенда 24ч OCCT & FurMark' },
];

export function CheckoutModal() {
  const {
    isCheckoutOpen,
    setIsCheckoutOpen,
    cart,
    cartStats,
    promoCode,
    clearCart,
    addToast,
  } = useStore();

  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    delivery: 'courier',
    address: '',
    payment: 'card',
  });
  const [error, setError] = useState('');
  const [stage, setStage] = useState('form'); // 'form' | 'processing' | 'confirmed'
  const [bootIndex, setBootIndex] = useState(0);
  const [confirmedOrder, setConfirmedOrder] = useState(null);
  const timersRef = useRef([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    return () => clearTimers();
  }, []);

  useEffect(() => {
    if (!isCheckoutOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape' && stage !== 'processing') handleClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (!isCheckoutOpen) return null;

  const handleClose = () => {
    clearTimers();
    setIsCheckoutOpen(false);
    setStage('form');
    setBootIndex(0);
    setConfirmedOrder(null);
    setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.phone.trim() || !form.email.trim()) {
      setError('Пожалуйста, заполните имя, телефон и электронную почту.');
      return;
    }
    if (form.delivery === 'courier' && !form.address.trim()) {
      setError('Укажите адрес курьерской доставки.');
      return;
    }

    const orderNum = `MN-26-${Math.floor(1000 + Math.random() * 9000)}`;
    const snapshot = {
      number: orderNum,
      total: cartStats.total,
      itemCount: cartStats.count,
      customerName: form.name.trim(),
      delivery: form.delivery,
    };

    setError('');
    setStage('processing');
    setBootIndex(0);
    clearTimers();

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setConfirmedOrder(snapshot);
      setStage('confirmed');
      clearCart();
      addToast(`Заказ ${orderNum} успешно оформлен`, 'ok');
      return;
    }

    const t1 = window.setTimeout(() => setBootIndex(1), 580);
    const t2 = window.setTimeout(() => setBootIndex(2), 1160);
    const t3 = window.setTimeout(() => setBootIndex(3), 1720);
    const t4 = window.setTimeout(() => {
      setConfirmedOrder(snapshot);
      setStage('confirmed');
      clearCart();
      addToast(`Заказ ${orderNum} успешно оформлен`, 'ok');
    }, 2120);

    timersRef.current = [t1, t2, t3, t4];
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Оформление заказа"
      onClick={(e) => {
        if (e.target === e.currentTarget && stage !== 'processing') handleClose();
      }}
    >
      <div className="checkout-modal modal-pop" id="checkout-modal">
        <div className="checkout-header">
          <div>
            <div className="checkout-kicker mono">MONOLITH ORDER DESK</div>
            <h2 className="checkout-title">
              {stage === 'processing'
                ? 'Инициализация заказа'
                : stage === 'confirmed'
                  ? 'Заказ подтверждён'
                  : 'Оформление заказа'}
            </h2>
          </div>
          {stage !== 'processing' && (
            <button
              type="button"
              id="checkout-close-btn"
              className="drawer-close-btn"
              onClick={handleClose}
              aria-label="Закрыть окно оформления заказа"
            >
              <X size={20} />
            </button>
          )}
        </div>

        {/* STAGE 2: ORIGINAL HARDWARE TELEMETRY BOOT SEQUENCE */}
        {stage === 'processing' && (
          <div className="checkout-boot" id="checkout-processing">
            <div className="boot-visual" aria-hidden="true">
              <svg viewBox="0 0 180 180" fill="none" className="boot-chassis-svg">
                {/* Corner telemetry reticles */}
                <path d="M18 32V18H32" stroke="rgba(255,77,0,0.6)" strokeWidth="1.5" />
                <path d="M148 18H162V32" stroke="rgba(255,77,0,0.6)" strokeWidth="1.5" />
                <path d="M18 148V162H32" stroke="rgba(255,77,0,0.6)" strokeWidth="1.5" />
                <path d="M162 148V162H148" stroke="rgba(255,77,0,0.6)" strokeWidth="1.5" />

                {/* PC Tower Wireframe */}
                <rect
                  x="44"
                  y="28"
                  width="92"
                  height="122"
                  rx="8"
                  stroke="#F2F3F5"
                  strokeWidth="1.6"
                  className="boot-draw-frame"
                />
                {/* Top 360 AIO */}
                <rect
                  x="54"
                  y="38"
                  width="72"
                  height="12"
                  rx="2.5"
                  stroke="rgba(255,255,255,0.45)"
                  strokeWidth="1.2"
                  className="boot-draw-inner"
                />
                {/* CPU Block */}
                <rect
                  x="76"
                  y="62"
                  width="24"
                  height="24"
                  rx="4"
                  stroke="#FF4D00"
                  strokeWidth="1.6"
                  className="boot-node-pulse"
                />
                {/* GPU */}
                <rect
                  x="54"
                  y="98"
                  width="72"
                  height="16"
                  rx="3"
                  stroke="#FF4D00"
                  strokeWidth="1.5"
                  className="boot-draw-gpu"
                />
                {/* PSU Shroud */}
                <rect
                  x="54"
                  y="124"
                  width="72"
                  height="16"
                  rx="3"
                  stroke="rgba(255,255,255,0.35)"
                  strokeWidth="1.2"
                  className="boot-draw-inner"
                />
                {/* Telemetry laser scan line */}
                <line
                  x1="36"
                  y1="32"
                  x2="144"
                  y2="32"
                  stroke="#FF4D00"
                  strokeWidth="2"
                  className="boot-scan-beam"
                />
              </svg>
            </div>

            <div className="boot-progress-track">
              <div
                className="boot-progress-fill"
                style={{ width: `${Math.min(100, (bootIndex + 1) * 28)}%` }}
              />
            </div>

            <ul className="boot-checklist mono">
              {BOOT_STEPS.map((item, idx) => {
                const isDone = bootIndex > idx;
                const isCurrent = bootIndex === idx;
                return (
                  <li
                    key={item.code}
                    className={`boot-check-row ${isDone ? 'is-done' : ''} ${
                      isCurrent ? 'is-current' : ''
                    }`}
                  >
                    <span className="boot-code">[{item.code}]</span>
                    <span className="boot-text">{item.text}</span>
                    <span className="boot-state">
                      {isDone ? 'OK' : isCurrent ? '...' : '—'}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        {/* STAGE 3: CONFIRMED WITH ANIMATED CHECKMARK & SERIAL STAMP */}
        {stage === 'confirmed' && confirmedOrder && (
          <div className="checkout-success" id="checkout-success">
            <div className="checkout-check-stage">
              <span className="check-shockwave" aria-hidden="true" />
              <div className="checkout-success-icon">
                <svg viewBox="0 0 48 48" fill="none" className="check-draw-svg">
                  <circle
                    cx="24"
                    cy="24"
                    r="21"
                    stroke="#1FA971"
                    strokeWidth="2"
                    className="check-circle-path"
                  />
                  <path
                    d="M15 24.5L21.5 31L33.5 18"
                    stroke="#3DD696"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="check-tick-path"
                  />
                </svg>
              </div>
            </div>

            <div className="checkout-order-id mono">{confirmedOrder.number}</div>
            <h3>Спасибо, {confirmedOrder.customerName}!</h3>
            <p>
              Мы приняли ваш заказ ({confirmedOrder.itemCount} поз.) на сумму{' '}
              <strong className="mono">{formatRub(confirmedOrder.total)}</strong>. Инженер
              MONOLITH свяжется с вами в течение 15 минут для подтверждения сборки.
            </p>

            <div className="checkout-pipeline">
              <div className="pipeline-step pipeline-reveal-1">
                <span className="mono">01</span>
                <div>
                  <strong>Комплектация и сборка</strong>
                  <span>Ручной кабель-менеджмент и настройка кривых</span>
                </div>
                <Check size={14} className="pipeline-ok" />
              </div>
              <div className="pipeline-step pipeline-reveal-2">
                <span className="mono">02</span>
                <div>
                  <strong>24ч стресс-тест OCCT &amp; FurMark</strong>
                  <span>Отчёт телеметрии вкладывается в паспорт ПК</span>
                </div>
              </div>
              <div className="pipeline-step pipeline-reveal-3">
                <span className="mono">03</span>
                <div>
                  <strong>
                    {confirmedOrder.delivery === 'courier'
                      ? 'Застрахованная доставка'
                      : `Самовывоз: ${STORE_INFO.addressShort}`}
                  </strong>
                  <span>
                    {confirmedOrder.delivery === 'courier'
                      ? 'Ударопрочный кейс · Гарантия 3 года'
                      : `${STORE_INFO.hours} · ${STORE_INFO.metro}`}
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              id="checkout-done-btn"
              className="btn btn-primary btn-lg btn-full"
              onClick={handleClose}
            >
              Вернуться в магазин
            </button>
          </div>
        )}

        {/* STAGE 1: CHECKOUT FORM */}
        {stage === 'form' && (
          <form className="checkout-body" onSubmit={handleSubmit}>
            <div className="checkout-form-grid">
              <div className="form-group">
                <label htmlFor="checkout-name">Имя и фамилия *</label>
                <input
                  id="checkout-name"
                  type="text"
                  placeholder="Алексей Соколов"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label htmlFor="checkout-phone">Телефон *</label>
                <input
                  id="checkout-phone"
                  type="tel"
                  placeholder="+7 (999) 123-45-67"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
              </div>

              <div className="form-group form-group--full">
                <label htmlFor="checkout-email">Электронная почта *</label>
                <input
                  id="checkout-email"
                  type="email"
                  placeholder="alexey@domain.ru"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>

              <div className="form-group form-group--full">
                <label>Способ получения</label>
                <div className="segmented-choice">
                  <button
                    type="button"
                    className={form.delivery === 'courier' ? 'is-active' : ''}
                    onClick={() => setForm({ ...form, delivery: 'courier' })}
                  >
                    <Truck size={15} />
                    Курьером (бесплатно)
                  </button>
                  <button
                    type="button"
                    id="checkout-pickup-btn"
                    className={form.delivery === 'pickup' ? 'is-active' : ''}
                    onClick={() => setForm({ ...form, delivery: 'pickup' })}
                  >
                    <ShieldCheck size={15} />
                    Самовывоз из шоурума
                  </button>
                </div>
              </div>

              {form.delivery === 'courier' ? (
                <div className="form-group form-group--full">
                  <label htmlFor="checkout-address">Адрес доставки *</label>
                  <input
                    id="checkout-address"
                    type="text"
                    placeholder="г. Москва, ул. Тверская, д. 12, кв. 45"
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                  />
                </div>
              ) : (
                <div className="form-group form-group--full">
                  <div className="pickup-address-card">
                    <MapPin size={16} className="pickup-pin" />
                    <div>
                      <strong>{STORE_INFO.addressFull}</strong>
                      <span>
                        {STORE_INFO.metro} · {STORE_INFO.hours}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              <div className="form-group form-group--full">
                <label>Способ оплаты</label>
                <div className="segmented-choice">
                  <button
                    type="button"
                    className={form.payment === 'card' ? 'is-active' : ''}
                    onClick={() => setForm({ ...form, payment: 'card' })}
                  >
                    <CreditCard size={15} />
                    Картой онлайн
                  </button>
                  <button
                    type="button"
                    className={form.payment === 'delivery' ? 'is-active' : ''}
                    onClick={() => setForm({ ...form, payment: 'delivery' })}
                  >
                    При получении
                  </button>
                </div>
              </div>
            </div>

            <div className="checkout-summary-box">
              <div className="checkout-summary-items">
                {cart.map((item) => (
                  <div key={item.id} className="checkout-summary-line">
                    <span>
                      {item.name} × {item.quantity}
                    </span>
                    <span className="mono">
                      {formatRub(item.unitPrice * item.quantity)}
                    </span>
                  </div>
                ))}
                {cartStats.hasPromo && (
                  <div className="checkout-summary-line checkout-summary-line--ok">
                    <span>Промокод {promoCode} (-5%)</span>
                    <span className="mono">−{formatRub(cartStats.discount)}</span>
                  </div>
                )}
              </div>
              <div className="checkout-summary-total">
                <span>К оплате</span>
                <span className="mono">{formatRub(cartStats.total)}</span>
              </div>
            </div>

            {error && <div className="checkout-error compat-shake">{error}</div>}

            <button
              type="submit"
              id="checkout-submit-btn"
              className="btn btn-primary btn-lg btn-full"
            >
              Подтвердить заказ · {formatRub(cartStats.total)}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
