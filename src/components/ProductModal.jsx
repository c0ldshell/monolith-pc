import { useState, useEffect, useMemo } from 'react';
import { X, SlidersHorizontal, ShoppingBag, Check } from 'lucide-react';
import { CATEGORY_STEPS } from '../data/components.js';
import { BUILD_OPTIONS } from '../data/prebuilts.js';
import { resolveBuildParts } from '../engine/compatibility.js';
import { FpsTelemetry } from './FpsTelemetry.jsx';
import { formatRub } from '../utils/format.js';
import './ProductModal.css';

export function ProductModal({ system, onClose, onAddToCart, onConfigure }) {
  const [resolution, setResolution] = useState('4K');
  const [selectedOptionIds, setSelectedOptionIds] = useState([]);

  useEffect(() => {
    if (!system) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [system, onClose]);

  const resolvedParts = useMemo(
    () => (system ? resolveBuildParts(system.parts) : null),
    [system]
  );

  if (!system || !resolvedParts) return null;

  const selectedOptions = BUILD_OPTIONS.filter((opt) =>
    selectedOptionIds.includes(opt.id)
  );
  const optionsExtra = selectedOptions.reduce((sum, opt) => sum + opt.price, 0);
  const finalPrice = system.price + optionsExtra;

  const toggleOption = (id) => {
    setSelectedOptionIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={`Подробнее о сборке ${system.name}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="product-modal modal-pop" id="product-modal">
        <button
          type="button"
          id="product-modal-close"
          className="product-modal-close"
          onClick={onClose}
          aria-label="Закрыть окно"
        >
          <X size={20} />
        </button>

        <div className="product-modal-grid">
          {/* Left column: Specs + Telemetry */}
          <div className="product-modal-left">
            <div className="product-modal-header">
              <div>
                <h2 className="product-modal-title brand-font">{system.name}</h2>
                <div className="product-modal-series mono">{system.series} SERIES</div>
              </div>
              <span className="badge badge-neutral">В НАЛИЧИИ · 24Ч ТЕСТ</span>
            </div>

            <p className="product-modal-desc">{system.description}</p>

            <div className="product-spec-list">
              {CATEGORY_STEPS.map((step) => {
                const part = resolvedParts[step.key];
                if (!part) return null;
                return (
                  <div key={step.key} className="product-spec-item">
                    <span className="product-spec-label">
                      <span className="spec-bullet" />
                      {step.label}
                    </span>
                    <span className="product-spec-val">{part.name}</span>
                  </div>
                );
              })}
            </div>

            <div className="product-modal-telemetry">
              <div className="telemetry-block-label mono">
                ТЕЛЕМЕТРИЯ / FPS ({resolution})
              </div>
              <FpsTelemetry
                build={system.parts}
                resolution={resolution}
                onResolutionChange={setResolution}
                compact
              />
            </div>
          </div>

          {/* Right column: Studio Render + Add-ons + Actions */}
          <div className="product-modal-right">
            <div className="product-modal-stage">
              <img src={system.image} alt={system.name} />
              <div className="product-stage-metrics mono">
                <span>{system.tempC}</span>
                <span>·</span>
                <span>{system.noiseDb}</span>
                <span>·</span>
                <span>{system.leadBadge}</span>
              </div>
            </div>

            <div className="product-addons">
              <div className="addons-label mono">ДОПОЛНИТЕЛЬНЫЕ ОПЦИИ</div>
              {BUILD_OPTIONS.map((opt) => {
                const checked = selectedOptionIds.includes(opt.id);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    id={`modal-option-${opt.id}`}
                    className={`addon-option ${checked ? 'is-checked' : ''}`}
                    onClick={() => toggleOption(opt.id)}
                  >
                    <span className="addon-checkbox" aria-hidden="true">
                      {checked && <Check size={12} strokeWidth={3} />}
                    </span>
                    <span className="addon-name">{opt.name}</span>
                    <span className="addon-price mono">+{formatRub(opt.price)}</span>
                  </button>
                );
              })}
            </div>

            <div className="product-modal-footer">
              <div className="product-modal-price-row">
                <span className="mono">ИТОГО</span>
                <span className="product-modal-price mono">{formatRub(finalPrice)}</span>
              </div>

              <div className="product-modal-actions">
                <button
                  type="button"
                  id="product-modal-add-cart"
                  className="btn btn-primary btn-lg btn-full"
                  onClick={() => {
                    onAddToCart(system, selectedOptions);
                    onClose();
                  }}
                >
                  <ShoppingBag size={16} />
                  В корзину
                </button>
                <button
                  type="button"
                  id="product-modal-to-config"
                  className="btn btn-secondary btn-lg btn-full"
                  onClick={() => {
                    onClose();
                    onConfigure(system.parts, system.name);
                  }}
                >
                  <SlidersHorizontal size={16} />
                  Настроить в конфигураторе
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
