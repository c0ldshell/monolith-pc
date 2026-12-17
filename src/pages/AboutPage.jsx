import { useRef, useState } from 'react';
import {
  MapPin,
  Clock,
  Phone,
  Mail,
  Copy,
  Check,
  ArrowRight,
  ShieldCheck,
  Cpu,
  Volume2,
  Thermometer,
} from 'lucide-react';
import { useStore } from '../context/StoreContext.jsx';
import { STORE_INFO } from '../data/storeInfo.js';
import { STUDIO_IMAGES } from '../assets/images/index.js';
import { useScrollReveal } from '../hooks/useScrollReveal.js';
import { AnimatedNumber } from '../components/AnimatedNumber.jsx';
import './AboutPage.css';

const LAB_METRICS = [
  { value: 1420, suffix: '+', label: 'Собранных станций', sub: 'с 2021 года в Москве' },
  { value: 24, suffix: ' ч', label: 'Стресс-тест OCCT', sub: 'каждый ПК перед выдачей' },
  { value: 26, suffix: ' дБ', label: 'Акустический порог', sub: 'замер с дистанции 1 метр' },
  { value: 3, suffix: ' года', label: 'Полная гарантия', sub: 'с подменным фондом в РФ' },
];

const LAB_PROCESS = [
  {
    step: '01',
    icon: Cpu,
    title: 'Отбор и входной тест железа',
    text: 'Проверяем каждый накопитель, блок питания и комплект памяти на стенде ещё до установки в корпус. Отсеиваем экземпляры с паразитным писком дросселей.',
  },
  {
    step: '02',
    icon: ShieldCheck,
    title: 'Ручная сборка на шасси MONOLITH',
    text: 'Один инженер ведёт машину от первого винта до финальной пломбы. Кабели 12V-2x6 укладываются через алюминиевые гребни без натяжения коннекторов.',
  },
  {
    step: '03',
    icon: Volume2,
    title: 'Акустическая калибровка кривых',
    text: 'В полубезэховой зоне настраиваем обороты помпы и вентиляторов так, чтобы система оставалась бесшумной в простое и не превышала 26 дБ под игровой нагрузкой.',
  },
  {
    step: '04',
    icon: Thermometer,
    title: '24ч прогон и печатный паспорт',
    text: 'Суточное тестирование OCCT Power + FurMark + TestMem5. Графики пиковых температур CPU/GPU и частот вкладываются в фирменный конверт вместе с ПК.',
  },
];

export function AboutPage() {
  const { navigate, addToast } = useStore();
  const pageRef = useRef(null);
  const [copiedAddr, setCopiedAddr] = useState(false);

  useScrollReveal(pageRef, []);

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(STORE_INFO.addressFull);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = STORE_INFO.addressFull;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopiedAddr(true);
    addToast('Адрес шоурума скопирован', 'ok');
    window.setTimeout(() => setCopiedAddr(false), 2200);
  };

  return (
    <div className="about-page page-transition" ref={pageRef}>
      {/* HERO MANIFESTO */}
      <section className="about-hero">
        <div className="container">
          <div className="about-hero-top">
            <div className="about-kicker mono hero-stagger-1">
              <span className="live-pulse-dot" aria-hidden="true" />
              О НАС · MONOLITH SYSTEMS LAB
            </div>
            <h1 className="about-title hero-stagger-2">
              Собираем компьютеры
              <span className="hero-title-muted">
                <br />
                как точные приборы.
              </span>
            </h1>
            <p className="about-lead hero-stagger-3">
              MONOLITH родился из усталости от шумных коробок с кислотной подсветкой и
              случайными комплектующими. Мы проектируем тихие, монолитные игровые и
              рабочие станции с акцентом на термодинамику, честную телеметрию и
              безупречную культуру сборки.
            </p>
          </div>

          <div className="about-metrics-grid hero-stagger-4">
            {LAB_METRICS.map((item) => (
              <div key={item.label} className="about-metric-card sheen-card">
                <div className="about-metric-val mono">
                  <AnimatedNumber
                    value={item.value}
                    duration={900}
                    formatter={(n) => Math.round(n).toLocaleString('ru-RU')}
                  />
                  <span>{item.suffix}</span>
                </div>
                <div className="about-metric-label">{item.label}</div>
                <div className="about-metric-sub">{item.sub}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ENGINEERING PROCESS */}
      <section className="about-lab-section">
        <div className="container">
          <div className="section-head" data-reveal="">
            <div>
              <div className="section-kicker mono">ЛАБОРАТОРИЯ СБОРКИ</div>
              <h2 className="section-title">Четыре этапа контроля каждой машины</h2>
            </div>
            <p className="section-lead">
              Независимо от того, выбираете ли вы стартовый CORE START или флагманский
              TITAN 01 — каждая система проходит один и тот же строгий регламент.
            </p>
          </div>

          <div className="about-lab-grid">
            <div className="about-lab-photo sheen-card" data-reveal="" data-reveal-delay="1">
              <img
                src={STUDIO_IMAGES.craftDark}
                alt="Лаборатория сборки MONOLITH — водоблок и кабель-менеджмент"
              />
              <div className="about-lab-photo-bar mono">
                <span>СТЕНД #04 · АКУСТИЧЕСКАЯ КАЛИБРОВКА</span>
                <span>25.8 ДБ · 61°C</span>
              </div>
            </div>

            <div className="about-process-list">
              {LAB_PROCESS.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <article
                    key={item.step}
                    className="about-process-card sheen-card"
                    data-reveal=""
                    data-reveal-delay={String(idx + 1)}
                  >
                    <div className="about-process-head">
                      <span className="about-process-num mono">{item.step}</span>
                      <Icon size={17} className="about-process-icon" />
                    </div>
                    <h3>{item.title}</h3>
                    <p>{item.text}</p>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* SHOWROOM & ADDRESS */}
      <section className="about-showroom-section" id="store-showroom">
        <div className="container">
          <div className="showroom-panel sheen-card" data-reveal="">
            <div className="showroom-info">
              <div className="section-kicker mono">ШОУРУМ И ТОЧКА САМОВЫВОЗА</div>
              <h2 className="showroom-title">Приезжайте послушать сборки вживую</h2>
              <p className="showroom-desc">
                В нашем павильоне на «Красном Октябре» выставлены действующие стенды серий
                CORE, APEX, STUDIO и TITAN на мониторах 4K 240 Гц. Можно оценить уровень
                шума в реальных играх и подобрать конфигурацию вместе с инженером.
              </p>

              <div className="showroom-details" id="about-store-address">
                <div className="showroom-detail-row">
                  <MapPin size={17} className="showroom-icon" />
                  <div>
                    <div className="showroom-detail-label mono">АДРЕС МАГАЗИНА</div>
                    <div className="showroom-detail-val">{STORE_INFO.addressFull}</div>
                    <div className="showroom-detail-sub">{STORE_INFO.metro}</div>
                  </div>
                </div>

                <div className="showroom-detail-row">
                  <Clock size={17} className="showroom-icon" />
                  <div>
                    <div className="showroom-detail-label mono">РЕЖИМ РАБОТЫ</div>
                    <div className="showroom-detail-val">{STORE_INFO.hours}</div>
                    <div className="showroom-detail-sub">Без выходных, запись не требуется</div>
                  </div>
                </div>

                <div className="showroom-detail-row">
                  <Phone size={17} className="showroom-icon" />
                  <div>
                    <div className="showroom-detail-label mono">СВЯЗЬ С ИНЖЕНЕРАМИ</div>
                    <div className="showroom-detail-val mono">{STORE_INFO.phone}</div>
                    <div className="showroom-detail-sub mono">
                      <Mail size={12} style={{ display: 'inline', marginRight: 5 }} />
                      {STORE_INFO.email}
                    </div>
                  </div>
                </div>
              </div>

              <div className="showroom-actions">
                <button
                  type="button"
                  id="about-copy-address-btn"
                  className="btn btn-secondary"
                  onClick={handleCopyAddress}
                >
                  {copiedAddr ? <Check size={15} /> : <Copy size={15} />}
                  {copiedAddr ? 'Адрес скопирован' : 'Скопировать адрес'}
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => navigate('configurator')}
                >
                  Собрать ПК онлайн
                  <ArrowRight size={16} className="arrow-shift" />
                </button>
              </div>
            </div>

            {/* Architectural Dark Schematic Map */}
            <div className="showroom-map" aria-label="Схема проезда к шоуруму MONOLITH LAB">
              <div className="showroom-map-coords mono">
                <span>{STORE_INFO.coordinates}</span>
                <span>КРАСНЫЙ ОКТЯБРЬ</span>
              </div>

              <svg viewBox="0 0 420 340" fill="none" className="map-svg">
                {/* River curve */}
                <path
                  d="M-20 85 C 110 75, 220 120, 440 95 L 440 155 C 225 182, 108 138, -20 148 Z"
                  fill="rgba(255,255,255,0.035)"
                  stroke="rgba(255,255,255,0.08)"
                  strokeWidth="1"
                />
                {/* Water canal */}
                <path
                  d="M-20 278 C 140 265, 280 285, 440 270 L 440 302 C 280 318, 140 298, -20 310 Z"
                  fill="rgba(255,255,255,0.025)"
                  stroke="rgba(255,255,255,0.06)"
                  strokeWidth="1"
                />
                {/* Patriarshy Bridge */}
                <line
                  x1="168"
                  y1="30"
                  x2="196"
                  y2="315"
                  stroke="rgba(255,255,255,0.16)"
                  strokeWidth="4"
                />
                {/* Embankment road */}
                <path
                  d="M 10 165 Q 200 185 410 170"
                  stroke="rgba(255,255,255,0.14)"
                  strokeWidth="2"
                  strokeDasharray="6 6"
                />
                {/* Loft buildings */}
                <rect x="92" y="184" width="54" height="32" rx="4" fill="#171A21" stroke="rgba(255,255,255,0.10)" />
                <rect x="220" y="182" width="76" height="44" rx="5" fill="#1D212B" stroke="rgba(255,77,0,0.45)" strokeWidth="1.4" />
                <rect x="312" y="188" width="52" height="34" rx="4" fill="#171A21" stroke="rgba(255,255,255,0.10)" />
                <rect x="112" y="232" width="48" height="24" rx="4" fill="#15181F" stroke="rgba(255,255,255,0.07)" />
                <rect x="228" y="238" width="60" height="22" rx="4" fill="#15181F" stroke="rgba(255,255,255,0.07)" />

                {/* Metro Kropotkinskaya marker */}
                <circle cx="152" cy="48" r="10" fill="#1B1E25" stroke="rgba(255,255,255,0.22)" />
                <text x="152" y="52" textAnchor="middle" fill="#F2F3F5" fontSize="10" fontFamily="monospace" fontWeight="700">M</text>
                <text x="170" y="52" fill="#949BA4" fontSize="11" fontFamily="sans-serif">Кропоткинская</text>

                {/* River label */}
                <text x="296" y="132" fill="#636973" fontSize="10.5" fontFamily="monospace" letterSpacing="2">МОСКВА-РЕКА</text>
                <text x="28" y="180" fill="#636973" fontSize="10" fontFamily="monospace">Берсеневская наб.</text>

                {/* MONOLITH LAB Beacon */}
                <circle cx="258" cy="204" r="24" fill="rgba(255,77,0,0.12)" className="map-beacon-ring" />
                <circle cx="258" cy="204" r="12" fill="rgba(255,77,0,0.24)" />
                <circle cx="258" cy="204" r="5.5" fill="#FF4D00" />
              </svg>

              <div className="showroom-map-tag mono">
                <span className="live-pulse-dot" aria-hidden="true" />
                <span>MONOLITH LAB · стр. 3</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
