import { useRef, useState } from 'react';
import {
  ArrowRight,
  Cpu,
  Activity,
  SlidersHorizontal,
  Check,
  ChevronDown,
  MapPin,
} from 'lucide-react';
import { useStore } from '../context/StoreContext.jsx';
import { PREBUILT_SYSTEMS } from '../data/prebuilts.js';
import { STORE_INFO } from '../data/storeInfo.js';
import { STUDIO_IMAGES } from '../assets/images/index.js';
import { useScrollReveal } from '../hooks/useScrollReveal.js';
import { formatRub } from '../utils/format.js';
import './LandingPage.css';

const SERIES_SHOWCASE = [
  {
    series: 'CORE',
    title: 'CORE Series',
    subtitle: 'От доступного 1080p до компактного mATX 1440p',
    fromPrice: 94900,
    fpsTag: 'от 94 900 ₽ · 1440p',
    image: STUDIO_IMAGES.pcCore,
    systemId: 'core-start',
    specs: ['RTX 4060 / 5060 Ti / 5070 Ti', 'Ryzen 5 7500F – Ryzen 7 9800X3D', 'Акустика от 24 дБ'],
  },
  {
    series: 'APEX',
    title: 'APEX Series',
    subtitle: 'Двухкамерное панорамное шасси и СЖО 360 мм',
    fromPrice: 269900,
    fpsTag: '4K · до 138 FPS',
    image: STUDIO_IMAGES.pcApex,
    systemId: 'apex-02',
    specs: ['RTX 5070 Ti / 5080', 'Ryzen 7 9800X3D', 'PCIe 5.0 NVMe · 1000W'],
  },
  {
    series: 'TITAN',
    title: 'TITAN Series',
    subtitle: 'Флагманская производительность 4K 160+ Гц',
    fromPrice: 499900,
    fpsTag: '4K · 168 FPS',
    image: STUDIO_IMAGES.pcTitan,
    systemId: 'titan-01',
    specs: ['RTX 5090 32GB GDDR7', 'Ryzen 9 9950X3D', '1200W Titanium · 4TB Gen5'],
  },
];

export function LandingPage() {
  const { navigate, loadBuildToConfigurator } = useStore();
  const pageRef = useRef(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  useScrollReveal(pageRef, []);

  const handleOpenSeriesInConfigurator = (systemId) => {
    const found = PREBUILT_SYSTEMS.find((s) => s.id === systemId);
    if (found) {
      loadBuildToConfigurator(found.parts, found.name);
    } else {
      navigate('configurator');
    }
  };

  const handleHeroMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: nx * 10, y: ny * 8 });
  };

  const handleHeroMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
  };

  const scrollToStandards = () => {
    const target = document.getElementById('engineering-standards');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="landing-page page-transition" ref={pageRef}>
      {/* HERO SECTION */}
      <section className="hero-section">
        <div className="container hero-grid">
          <div className="hero-copy">
            <h1 className="hero-title hero-stagger-1">
              Мощность.
              <span className="hero-title-muted">
                <br />
                Без компромиссов.
              </span>
            </h1>
            <p className="hero-subtitle hero-stagger-2">
              Кастомные игровые станции премиального уровня. Экстремальная
              производительность, абсолютная тишина и ручная сборка на шасси из
              авиационного алюминия.
            </p>

            <div className="hero-actions hero-stagger-3">
              <button
                type="button"
                id="hero-configurator-cta"
                className="btn btn-primary btn-lg"
                onClick={() => navigate('configurator')}
              >
                Собрать свой ПК
                <ArrowRight size={17} className="arrow-shift" />
              </button>
              <button
                type="button"
                id="hero-builds-cta"
                className="btn btn-secondary btn-lg"
                onClick={() => navigate('builds')}
              >
                Готовые сборки
              </button>
            </div>

            <div className="hero-meta mono hero-stagger-4">
              <span>24Ч СТРЕСС-ТЕСТ</span>
              <span className="meta-dot">·</span>
              <span>26 ДБ</span>
              <span className="meta-dot">·</span>
              <span>ГАРАНТИЯ 3 ГОДА</span>
            </div>
          </div>

          <div className="hero-visual hero-stage-anim">
            <div
              className="hero-stage"
              onMouseMove={handleHeroMouseMove}
              onMouseLeave={handleHeroMouseLeave}
            >
              <img
                src={STUDIO_IMAGES.heroStealth}
                alt="Флагманский игровой ПК MONOLITH на тёмном базальтовом постаменте"
                className="hero-image"
                style={{
                  transform: `translate3d(${tilt.x * -0.8}px, ${tilt.y * -0.8}px, 0) scale(1.02)`,
                }}
              />

              <div
                className="telemetry-tag telemetry-tag--top telemetry-float-a mono"
                style={{
                  transform: `translate3d(${tilt.x * 0.7}px, ${tilt.y * 0.7}px, 0)`,
                }}
              >
                <span className="live-pulse-dot" aria-hidden="true" />
                <Cpu size={14} className="telemetry-icon" />
                <span>RTX 5090 · 4K 168 FPS</span>
              </div>

              <div
                className="telemetry-tag telemetry-tag--bottom telemetry-float-b mono"
                style={{
                  transform: `translate3d(${tilt.x * 0.5}px, ${tilt.y * 0.5}px, 0)`,
                }}
              >
                <span className="live-pulse-dot live-pulse-dot--ok" aria-hidden="true" />
                <Activity size={14} className="telemetry-icon" />
                <span>61°C · 26 дБ</span>
              </div>
            </div>
          </div>
        </div>

        {/* BOTTOM 3 ENGINEERING PILLARS STRIP */}
        <div className="container">
          <div className="hero-pillars hero-stagger-4">
            <div className="pillar-card sheen-card">
              <div className="pillar-content">
                <div className="pillar-index mono">
                  <span>01</span> / ТЕРМОДИНАМИКА
                </div>
                <h2 className="pillar-title">26 дБ под нагрузкой</h2>
                <p className="pillar-desc">Бесшумное кастомное охлаждение</p>
              </div>
              <svg className="pillar-graphic" viewBox="0 0 96 64" fill="none" aria-hidden="true">
                <path className="airflow-line" d="M8 18C34 18 52 14 84 8" stroke="rgba(255,255,255,0.22)" strokeWidth="1.4" />
                <path className="airflow-line" d="M8 26C36 26 56 23 86 20" stroke="rgba(255,255,255,0.32)" strokeWidth="1.4" />
                <path className="airflow-line--fast" d="M8 34C38 34 58 34 88 34" stroke="rgba(255,77,0,0.65)" strokeWidth="1.6" />
                <path className="airflow-line" d="M8 42C36 42 56 45 86 48" stroke="rgba(255,255,255,0.32)" strokeWidth="1.4" />
                <path className="airflow-line" d="M8 50C34 50 52 54 84 58" stroke="rgba(255,255,255,0.22)" strokeWidth="1.4" />
              </svg>
            </div>

            <div className="pillar-card sheen-card">
              <div className="pillar-content">
                <div className="pillar-index mono">
                  <span>02</span> / 24Ч СТРЕСС-ТЕСТ
                </div>
                <h2 className="pillar-title">OCCT &amp; FurMark паспорт</h2>
                <p className="pillar-desc">Суточное нагрузочное тестирование</p>
              </div>
              <svg className="pillar-graphic" viewBox="0 0 96 64" fill="none" aria-hidden="true">
                <path
                  d="M6 34H22L28 24L35 44L43 14L51 50L59 26L66 38L72 34H90"
                  stroke="rgba(255,255,255,0.14)"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  className="scope-wave"
                  d="M6 34H22L28 24L35 44L43 14L51 50L59 26L66 38L72 34H90"
                  stroke="rgba(255,255,255,0.52)"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="43" cy="14" r="2.6" fill="#FF4D00" />
              </svg>
            </div>

            <div className="pillar-card sheen-card">
              <div className="pillar-content">
                <div className="pillar-index mono">
                  <span>03</span> / ЭКСТРЕМАЛЬНЫЙ FPS
                </div>
                <h2 className="pillar-title">до 4K 160+ Гц</h2>
                <p className="pillar-desc">Максимальный фреймрейт в 4K</p>
              </div>
              <svg className="pillar-graphic" viewBox="0 0 96 64" fill="none" aria-hidden="true">
                <rect className="fps-pillar-bar" x="14" y="42" width="10" height="14" rx="2" fill="rgba(255,255,255,0.14)" />
                <rect className="fps-pillar-bar" x="30" y="34" width="10" height="22" rx="2" fill="rgba(255,255,255,0.22)" />
                <rect className="fps-pillar-bar" x="46" y="24" width="10" height="32" rx="2" fill="rgba(255,255,255,0.3)" />
                <rect className="fps-pillar-bar" x="62" y="14" width="10" height="42" rx="2" fill="rgba(255,77,0,0.68)" />
                <rect className="fps-pillar-bar" x="78" y="8" width="10" height="48" rx="2" fill="#FF4D00" />
              </svg>
            </div>
          </div>

          {/* ANIMATED "ЛИСТАЙ НИЖЕ" SCROLL CUE */}
          <div className="scroll-cue-wrap hero-stagger-4">
            <button
              type="button"
              id="scroll-down-cue"
              className="scroll-cue-btn"
              onClick={scrollToStandards}
              aria-label="Листай ниже к разделу Инженерный стандарт"
            >
              <span className="scroll-cue-label mono">
                <span className="live-pulse-dot" aria-hidden="true" />
                Листай ниже
              </span>
              <span className="scroll-cue-track" aria-hidden="true">
                <span className="scroll-cue-drop" />
              </span>
              <span className="scroll-cue-chevrons" aria-hidden="true">
                <ChevronDown size={16} />
                <ChevronDown size={16} />
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* ENGINEERING STANDARDS SECTION */}
      <section className="standards-section" id="engineering-standards">
        <div className="container">
          <div className="section-head" data-reveal="">
            <div>
              <div className="section-kicker mono">ИНЖЕНЕРНЫЙ СТАНДАРТ MONOLITH</div>
              <h2 className="section-title">Точность сборки на уровне телеметрии</h2>
            </div>
            <p className="section-lead">
              Мы не ставим случайные комплектующие и не прячем компромиссы за подсветкой.
              Каждый ПК проходит акустическую калибровку, термопрофилирование и суточный прогон.
            </p>
          </div>

          <div className="standards-layout">
            <div className="standards-visual sheen-card" data-reveal="" data-reveal-delay="1">
              <img
                src={STUDIO_IMAGES.craftDark}
                alt="Внутренняя инженерия, кабель-менеджмент и водоблок MONOLITH"
              />
              <div className="standards-caption mono">
                <span>КАБЕЛЬ-МЕНЕДЖМЕНТ · ОПЛЁТКА 12V-2X6</span>
                <span>ΔT ПОД НАГРУЗКОЙ ≤ 61°C</span>
              </div>
            </div>

            <div className="standards-list">
              <article className="standard-item sheen-card" data-reveal="" data-reveal-delay="2">
                <div className="standard-num mono">01</div>
                <div>
                  <h3>Акустическая и тепловая калибровка</h3>
                  <p>
                    Подбираем кривые вентиляторов и помпы по датчикам VRM, CPU и GPU. В
                    простое система работает полностью бесшумно, а в 4K-нагрузке удерживает
                    26 дБ.
                  </p>
                </div>
              </article>

              <article className="standard-item sheen-card" data-reveal="" data-reveal-delay="3">
                <div className="standard-num mono">02</div>
                <div>
                  <h3>24 часа непрерывного OCCT &amp; FurMark</h3>
                  <p>
                    Проверяем стабильность памяти EXPO/XMP, пиковые температуры хотспота и
                    пульсации линий БП. Вы получаете печатный паспорт телеметрии своего ПК.
                  </p>
                </div>
              </article>

              <article className="standard-item sheen-card" data-reveal="" data-reveal-delay="4">
                <div className="standard-num mono">03</div>
                <div>
                  <h3>Чистая архитектура без лишнего</h3>
                  <p>
                    Матовый анодированный алюминий, идеально уложенные кабели с гребнями,
                    свободный приток холодного воздуха и zero-bloatware настройка BIOS.
                  </p>
                </div>
              </article>
            </div>
          </div>
        </div>
      </section>

      {/* SERIES OVERVIEW SECTION */}
      <section className="series-section">
        <div className="container">
          <div className="section-head" data-reveal="">
            <div>
              <div className="section-kicker mono">МОДЕЛЬНЫЙ РЯД</div>
              <h2 className="section-title">Линейки систем MONOLITH</h2>
            </div>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => navigate('builds')}
            >
              Все {PREBUILT_SYSTEMS.length} готовых сборок
              <ArrowRight size={15} />
            </button>
          </div>

          <div className="series-grid">
            {SERIES_SHOWCASE.map((item, idx) => (
              <article
                key={item.series}
                className="series-card sheen-card"
                data-reveal=""
                data-reveal-delay={String(idx + 1)}
              >
                <div className="series-card-head">
                  <span className="series-code brand-font">{item.title}</span>
                  <span className="badge badge-signal-soft">{item.fpsTag}</span>
                </div>

                <div className="series-card-media">
                  <img src={item.image} alt={item.title} loading="lazy" />
                </div>

                <p className="series-card-sub">{item.subtitle}</p>

                <ul className="series-card-specs">
                  {item.specs.map((spec) => (
                    <li key={spec}>
                      <Check size={14} className="spec-check" />
                      <span>{spec}</span>
                    </li>
                  ))}
                </ul>

                <div className="series-card-footer">
                  <div className="series-price">
                    <span className="series-price-label">от</span>
                    <span className="mono">{formatRub(item.fromPrice)}</span>
                  </div>
                  <div className="series-card-actions">
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => navigate('builds')}
                    >
                      В каталог
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => handleOpenSeriesInConfigurator(item.systemId)}
                      title="Открыть в конфигураторе"
                    >
                      <SlidersHorizontal size={14} />
                      Настроить
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL CTA BANNER + SHOWROOM CALLOUT */}
      <section className="final-cta-section">
        <div className="container">
          <div className="final-cta-box sheen-card" data-reveal="">
            <div className="final-cta-text">
              <div className="section-kicker mono">ИНЖЕНЕРНЫЙ КОНФИГУРАТОР</div>
              <h2>Соберите конфигурацию под свои требования</h2>
              <p>
                Более 70 проверенных комплектующих, автоматическая проверка совместимости и
                живой расчёт FPS в 1080p, 1440p и 4K.
              </p>
              <button
                type="button"
                className="final-showroom-pill mono"
                onClick={() => navigate('about')}
              >
                <MapPin size={13} />
                <span>Шоурум: {STORE_INFO.addressShort} · Подробнее о нас →</span>
              </button>
            </div>
            <div className="final-cta-actions">
              <button
                type="button"
                className="btn btn-primary btn-lg"
                onClick={() => navigate('configurator')}
              >
                Перейти в конфигуратор
                <ArrowRight size={17} className="arrow-shift" />
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-lg"
                onClick={() => navigate('builds')}
              >
                Выбрать из наличия
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
