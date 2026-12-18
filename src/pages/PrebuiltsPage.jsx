import { useState, useMemo } from 'react';
import { SlidersHorizontal, ArrowUpDown, Eye } from 'lucide-react';
import { useStore } from '../context/StoreContext.jsx';
import { PREBUILT_SERIES, PREBUILT_SYSTEMS } from '../data/prebuilts.js';
import { ProductModal } from '../components/ProductModal.jsx';
import { formatRub } from '../utils/format.js';
import './PrebuiltsPage.css';

export function PrebuiltsPage() {
  const { addPrebuiltToCart, loadBuildToConfigurator } = useStore();
  const [selectedSeries, setSelectedSeries] = useState('Все');
  const [sortBy, setSortBy] = useState('default');
  const [activeModalSystem, setActiveModalSystem] = useState(null);

  const visibleSystems = useMemo(() => {
    const filtered =
      selectedSeries === 'Все'
        ? PREBUILT_SYSTEMS
        : PREBUILT_SYSTEMS.filter((s) => s.series === selectedSeries);

    const copy = [...filtered];
    if (sortBy === 'price-asc') {
      copy.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      copy.sort((a, b) => b.price - a.price);
    }
    return copy;
  }, [selectedSeries, sortBy]);

  return (
    <div className="prebuilts-page page-transition">
      <div className="container">
        {/* Page Header + Series Filters ONLY + Price Sort */}
        <div className="prebuilts-header">
          <div>
            <h1 className="prebuilts-title">Готовые сборки</h1>
            <p className="prebuilts-sub">
              В наличии ({visibleSystems.length}) · 24ч стресс-тест · Готовы к отправке
            </p>
          </div>

          <div className="prebuilts-controls">
            <div
              className="series-filter-bar"
              role="tablist"
              aria-label="Фильтр по сериям"
            >
              {PREBUILT_SERIES.map((series) => (
                <button
                  key={series}
                  type="button"
                  role="tab"
                  id={`series-filter-${series.toLowerCase()}`}
                  aria-selected={selectedSeries === series}
                  className={`series-filter-btn ${
                    selectedSeries === series ? 'is-active' : ''
                  }`}
                  onClick={() => setSelectedSeries(series)}
                >
                  {series}
                </button>
              ))}
            </div>

            <div className="price-sort-wrap">
              <ArrowUpDown size={14} className="sort-icon" />
              <select
                id="prebuilts-sort-select"
                aria-label="Сортировка по цене"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="default">По цене</option>
                <option value="price-asc">Сначала дешевле</option>
                <option value="price-desc">Сначала дороже</option>
              </select>
            </div>
          </div>
        </div>

        {/* Prebuilt Cards Grid */}
        <div className="prebuilts-grid" id="prebuilts-grid">
          {visibleSystems.map((system, idx) => (
            <article
              key={`${selectedSeries}-${sortBy}-${system.id}`}
              id={`prebuilt-${system.id}`}
              className="prebuilt-card sheen-card part-card-enter"
              style={{ animationDelay: `${Math.min(idx, 8) * 45}ms` }}
            >
              <div className="prebuilt-card-top">
                <div>
                  <h2 className="prebuilt-name brand-font">{system.name}</h2>
                  <div className="prebuilt-series-label mono">{system.series} SERIES</div>
                </div>
                <button
                  type="button"
                  id={`details-${system.id}`}
                  className="prebuilt-details-link"
                  onClick={() => setActiveModalSystem(system)}
                >
                  <Eye size={14} />
                  Подробнее
                </button>
              </div>

              <button
                type="button"
                className="prebuilt-media"
                onClick={() => setActiveModalSystem(system)}
                aria-label={`Открыть спецификацию ${system.name}`}
              >
                <img src={system.image} alt={`Игровой ПК MONOLITH ${system.name}`} loading="lazy" />
              </button>

              <ul className="prebuilt-highlights">
                {system.highlights.map((spec) => (
                  <li key={spec}>
                    <span className="highlight-dot" aria-hidden="true" />
                    <span>{spec}</span>
                  </li>
                ))}
              </ul>

              <div className="prebuilt-telemetry-row">
                <span className="fps-pill mono">{system.leadBadge}</span>
                <span className="prebuilt-price mono">{formatRub(system.price)}</span>
              </div>

              <div className="prebuilt-actions">
                <button
                  type="button"
                  id={`buy-${system.id}`}
                  className="btn btn-primary"
                  onClick={() => addPrebuiltToCart(system, [])}
                >
                  В корзину
                </button>
                <button
                  type="button"
                  id={`configure-${system.id}`}
                  className="btn btn-secondary"
                  onClick={() => loadBuildToConfigurator(system.parts, system.name)}
                >
                  <SlidersHorizontal size={14} />
                  В конфигуратор
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>

      <ProductModal
        system={activeModalSystem}
        onClose={() => setActiveModalSystem(null)}
        onAddToCart={addPrebuiltToCart}
        onConfigure={loadBuildToConfigurator}
      />
    </div>
  );
}
