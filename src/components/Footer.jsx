import { useStore } from '../context/StoreContext.jsx';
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
          </div>
        </div>

        <div className="footer-meta-col">
          <div className="footer-col-title mono">СТАНДАРТ СБОРКИ</div>
          <ul className="footer-specs mono">
            <li>24Ч СТРЕСС-ТЕСТ · ПАСПОРТ СИСТЕМЫ</li>
            <li>26 ДБ ПОД НАГРУЗКОЙ · КРИВЫЕ ВЕНТИЛЯТОРОВ</li>
            <li>МОСКВА · ДОСТАВКА ПО ВСЕЙ РФ</li>
          </ul>
        </div>
      </div>

      <div className="container footer-bottom">
        <span className="mono">© 2026 MONOLITH SYSTEMS. ВСЕ ПРАВА ЗАЩИЩЕНЫ.</span>
        <span className="mono">ПРОМОКОД НА ПЕРВЫЙ ЗАКАЗ: MONOLITH5</span>
      </div>
    </footer>
  );
}
