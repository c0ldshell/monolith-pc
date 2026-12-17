import { useState, useEffect } from 'react';
import { X, CheckCircle2, ShieldCheck, Truck, CreditCard } from 'lucide-react';
import { useStore } from '../context/StoreContext.jsx';
import { formatRub } from '../utils/format.js';
import './CheckoutModal.css';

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
    comment: '',
  });
  const [error, setError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  useEffect(() => {
    if (!isCheckoutOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') handleClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (!isCheckoutOpen) return null;

  const handleClose = () => {
    setIsCheckoutOpen(false);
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
    setConfirmedOrder({
      number: orderNum,
      total: cartStats.total,
      itemCount: cartStats.count,
      customerName: form.name.trim(),
      delivery: form.delivery,
    });
    clearCart();
    setError('');
    addToast(`Заказ ${orderNum} успешно оформлен`, 'ok');
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Оформление заказа"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div className="checkout-modal" id="checkout-modal">
        <div className="checkout-header">
          <div>
            <div className="checkout-kicker mono">MONOLITH ORDER DESK</div>
            <h2 className="checkout-title">
              {confirmedOrder ? 'Заказ подтверждён' : 'Оформление заказа'}
            </h2>
          </div>
          <button
            type="button"
            id="checkout-close-btn"
            className="drawer-close-btn"
            onClick={handleClose}
            aria-label="Закрыть окно оформления заказа"
          >
            <X size={20} />
          </button>
        </div>

        {confirmedOrder ? (
          <div className="checkout-success" id="checkout-success">
            <div className="checkout-success-icon">
              <CheckCircle2 size={36} />
            </div>
            <div className="checkout-order-id mono">{confirmedOrder.number}</div>
            <h3>Спасибо, {confirmedOrder.customerName}!</h3>
            <p>
              Мы приняли ваш заказ ({confirmedOrder.itemCount} поз.) на сумму{' '}
              <strong className="mono">{formatRub(confirmedOrder.total)}</strong>. Инженер
              MONOLITH свяжется с вами в течение 15 минут для подтверждения сборки.
            </p>

            <div className="checkout-pipeline">
              <div className="pipeline-step">
                <span className="mono">01</span>
                <div>
                  <strong>Комплектация и сборка</strong>
                  <span>Ручной кабель-менеджмент и настройка кривых</span>
                </div>
              </div>
              <div className="pipeline-step">
                <span className="mono">02</span>
                <div>
                  <strong>24ч стресс-тест OCCT &amp; FurMark</strong>
                  <span>Отчёт телеметрии вкладывается в паспорт ПК</span>
                </div>
              </div>
              <div className="pipeline-step">
                <span className="mono">03</span>
                <div>
                  <strong>
                    {confirmedOrder.delivery === 'courier'
                      ? 'Застрахованная доставка'
                      : 'Готов к выдаче в шоуруме'}
                  </strong>
                  <span>Ударопрочный кейс · Гарантия 3 года</span>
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
        ) : (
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
                    className={form.delivery === 'pickup' ? 'is-active' : ''}
                    onClick={() => setForm({ ...form, delivery: 'pickup' })}
                  >
                    <ShieldCheck size={15} />
                    Самовывоз из шоурума
                  </button>
                </div>
              </div>

              {form.delivery === 'courier' && (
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

            {error && <div className="checkout-error">{error}</div>}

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
