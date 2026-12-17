import { ArrowRight, Cpu, Activity, SlidersHorizontal, Check } from 'lucide-react';
import { useStore } from '../context/StoreContext.jsx';
import { PREBUILT_SYSTEMS } from '../data/prebuilts.js';
import { STUDIO_IMAGES } from '../assets/images/index.js';
import { formatRub } from '../utils/format.js';
import './LandingPage.css';

const SERIES_SHOWCASE = [
  {
    series: 'CORE',
    title: 'CORE Series',
    subtitle: 'Компактный матовый алюминий mATX',
    fromPrice: 189900,
    fpsTag: '1440p · до 182 FPS',
    image: STUDIO_IMAGES.pcCore,
    systemId: 'core-01',
    specs: ['RTX 5070 / 5070 Ti', 'Ryzen 7 9700X / 9800X3D', 'Акустика от 25 дБ'],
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

  const handleOpenSeriesInConfigurator = (systemId) => {
    const found = PREBUILT_SYSTEMS.find((s) => s.id === systemId);
    if (found) {
      loadBuildToConfigurator(found.parts, found.name);
    } else {
      navigate('configurator');
    }
  };

  return (
    <div className="landing-page">
      {/* HERO SECTION */}
      <section className="hero-section">
        <div className="container hero-grid">
          <div className="hero-copy">
            <h1 className="hero-title">
              МОЩНОСТЬ
              <br />
              БЕЗ КОМПРОМИССОВ
            </h1>
            <p className="hero-subtitle">
              Кастомные игровые станции премиального уровня. Экстремальная
              производительность, абсолютная тишина и ручная сборка на шасси из
              авиационного алюминия.
            </p>

            <div className="hero-actions">
              <button
                type="button"
                id="hero-configurator-cta"
                className="btn btn-primary btn-lg"
                onClick={() => navigate('configurator')}
              >
                Собрать свой ПК
                <ArrowRight size={17} />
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

            <div className="hero-meta mono">
              <span>24Ч СТРЕСС-ТЕСТ</span>
              <span className="meta-dot">·</span>
              <span>26 ДБ</span>
              <span className="meta-dot">·</span>
              <span>ГАРАНТИЯ 3 ГОДА</span>
            </div>
          </div>

          <div className="hero-visual">
            <div className="hero-stage">
              <img
                src={STUDIO_IMAGES.heroStealth}
                alt="Флагманский игровой ПК MONOLITH на тёмном базальтовом постаменте"
                className="hero-image"
              />

              <div className="telemetry-tag telemetry-tag--top mono">
                <Cpu size={14} className="telemetry-icon" />
                <span>RTX 5090 · 4K 168 FPS</span>
              </div>

              <div className="telemetry-tag telemetry-tag--bottom mono">
                <Activity size={14} className="telemetry-icon" />
                <span>61°C · 26 дБ</span>
              </div>
            </div>
          </div>
        </div>

        {/* BOTTOM 3 ENGINEERING PILLARS STRIP */}
        <div className="container">
          <div className="hero-pillars">
            <div className="pillar-card">
              <div className="pillar-content">
                <div className="pillar-index mono">
                  <span>01</span> / ТЕРМОДИНАМИКА
                </div>
                <h2 className="pillar-title">26 дБ под нагрузкой</h2>
                <p className="pillar-desc">Бесшумное кастомное охлаждение</p>
              </div>
              <svg className="pillar-graphic" viewBox="0 0 96 64" fill="none" aria-hidden="true">
                <path d="M8 18C34 18 52 14 84 8" stroke="rgba(255,255,255,0.18)" strokeWidth="1.4" />
                <path d="M8 26C36 26 56 23 86 20" stroke="rgba(255,255,255,0.28)" strokeWidth="1.4" />
                <path d="M8 34C38 34 58 34 88 34" stroke="rgba(255,77,0,0.45)" strokeWidth="1.6" />
                <path d="M8 42C36 42 56 45 86 48" stroke="rgba(255,255,255,0.28)" strokeWidth="1.4" />
                <path d="M8 50C34 50 52 54 84 58" stroke="rgba(255,255,255,0.18)" strokeWidth="1.4" />
              </svg>
            </div>

            <div className="pillar-card">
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
                  stroke="rgba(255,255,255,0.34)"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="43" cy="14" r="2.5" fill="#FF4D00" />
              </svg>
            </div>

            <div className="pillar-card">
              <div className="pillar-content">
                <div className="pillar-index mono">
                  <span>03</span> / ЭКСТРЕМАЛЬНЫЙ FPS
                </div>
                <h2 className="pillar-title">до 4K 160+ Гц</h2>
                <p className="pillar-desc">Максимальный фреймрейт в 4K</p>
              </div>
              <svg className="pillar-graphic" viewBox="0 0 96 64" fill="none" aria-hidden="true">
                <rect x="14" y="42" width="10" height="14" rx="2" fill="rgba(255,255,255,0.12)" />
                <rect x="30" y="34" width="10" height="22" rx="2" fill="rgba(255,255,255,0.18)" />
                <rect x="46" y="24" width="10" height="32" rx="2" fill="rgba(255,255,255,0.26)" />
                <rect x="62" y="14" width="10" height="42" rx="2" fill="rgba(255,77,0,0.65)" />
                <rect x="78" y="8" width="10" height="48" rx="2" fill="#FF4D00" />
              </svg>
            </div>
          </div>
        </div>
      </section>

      {/* ENGINEERING STANDARDS SECTION */}
      <section className="standards-section">
        <div className="container">
          <div className="section-head">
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
            <div className="standards-visual">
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
              <article className="standard-item">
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

              <article className="standard-item">
                <div className="standard-num mono">02</div>
                <div>
                  <h3>24 часа непрерывного OCCT &amp; FurMark</h3>
                  <p>
                    Проверяем стабильность памяти EXPO/XMP, пиковые температуры хотспота и
                    пульсации линий БП. Вы получаете печатный паспорт телеметрии своего ПК.
                  </p>
                </div>
              </article>

              <article className="standard-item">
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
          <div className="section-head">
            <div>
              <div className="section-kicker mono">МОДЕЛЬНЫЙ РЯД</div>
              <h2 className="section-title">Линейки систем MONOLITH</h2>
            </div>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => navigate('builds')}
            >
              Все 6 готовых сборок
              <ArrowRight size={15} />
            </button>
          </div>

          <div className="series-grid">
            {SERIES_SHOWCASE.map((item) => (
              <article key={item.series} className="series-card">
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

      {/* FINAL CTA BANNER */}
      <section className="final-cta-section">
        <div className="container">
          <div className="final-cta-box">
            <div className="final-cta-text">
              <div className="section-kicker mono">ИНЖЕНЕРНЫЙ КОНФИГУРАТОР</div>
              <h2>Соберите конфигурацию под свои требования</h2>
              <p>
                Автоматическая проверка совместимости сокета, длины видеокарты, 360-мм СЖО и
                запаса блока питания с живым расчётом FPS в 1080p, 1440p и 4K.
              </p>
            </div>
            <div className="final-cta-actions">
              <button
                type="button"
                className="btn btn-primary btn-lg"
                onClick={() => navigate('configurator')}
              >
                Перейти в конфигуратор
                <ArrowRight size={17} />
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
