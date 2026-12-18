import { MapPin, Clock, Phone } from 'lucide-react';
import { useStore } from '../context/StoreContext.jsx';
import { STORE_INFO } from '../data/storeInfo.js';
import './Footer.css';

export function Footer() {
  const { navigate } = useStore();

  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div className="footer-brand-col">
          <div className="brand-logo brand-font">
            MONOLITH<span className="brand-dot" aria-hidden="true" />
          </div>
          <p className="footer-desc">
            Инженерное ателье кастомных игровых ПК. Ручная сборка, 24-часовой стресс-тест OCCT &amp; FurMark и гарантия 3 года.
          </p>
        </div>

        <div className="footer-links-col">
          <div className="footer-col-title mono">НАВИГАЦИЯ</div>
          <div className="footer-links">
            <button type="button" onClick={() => navigate('landing')}>
              Главная
            </button>
            <button type="button" onClick={() => navigate('configurator')}>
              Конфигуратор ПК
            </button>
            <button type="button" onClick={() => navigate('builds')}>
              Готовые сборки
            </button>
            <button type="button" onClick={() => navigate('about')}>
              О нас и шоурум
            </button>
          </div>
        </div>

        <div className="footer-meta-col">
          <div className="footer-col-title mono">ШОУРУМ И ЛАБОРАТОРИЯ</div>
          <ul className="footer-address-list" id="footer-store-address">
            <li>
              <MapPin size={14} className="footer-addr-icon" />
              <span>{STORE_INFO.addressFull}</span>
            </li>
            <li>
              <Clock size={14} className="footer-addr-icon" />
              <span>{STORE_INFO.hours} · {STORE_INFO.metro}</span>
            </li>
            <li className="mono">
              <Phone size={14} className="footer-addr-icon" />
              <span>{STORE_INFO.phone} · {STORE_INFO.email}</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="container footer-bottom">
        <span className="mono">© 2026 {STORE_INFO.brand}. ВСЕ ПРАВА ЗАЩИЩЕНЫ.</span>
        <span className="mono">ПРОМОКОД НА ПЕРВЫЙ ЗАКАЗ: MONOLITH5</span>
      </div>
    </footer>
  );
}
