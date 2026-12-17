import { useState, useMemo } from 'react';
import { Search, RotateCcw, AlertCircle, Check } from 'lucide-react';
import { useStore } from '../context/StoreContext.jsx';
import {
  CATEGORY_STEPS,
  COMPONENTS,
  CONFIGURATOR_PRESETS,
} from '../data/components.js';
import {
  evaluateCompatibility,
  checkCandidateCompatibility,
} from '../engine/compatibility.js';
import { HardwareThumbnail } from '../components/HardwareThumbnail.jsx';
import { BuildSummaryPanel } from '../components/BuildSummaryPanel.jsx';
import { formatRub } from '../utils/format.js';
import './ConfiguratorPage.css';

export function ConfiguratorPage() {
  const {
    build,
    activeStep,
    setActiveStep,
    selectComponent,
    applyPreset,
    resetBuild,
    addCustomBuildToCart,
    addToast,
  } = useStore();

  const [onlyCompatible, setOnlyCompatible] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [resolution, setResolution] = useState('1440p');

  const compat = useMemo(() => evaluateCompatibility(build), [build]);
  const currentStepMeta =
    CATEGORY_STEPS.find((s) => s.key === activeStep) || CATEGORY_STEPS[0];

  const errorCategories = useMemo(() => {
    const set = new Set();
    for (const issue of compat.issues) {
      for (const cat of issue.categories) set.add(cat);
    }
    return set;
  }, [compat.issues]);

  const activePresetId = useMemo(() => {
    const match = CONFIGURATOR_PRESETS.find((preset) =>
      CATEGORY_STEPS.every((s) => build[s.key] === preset.parts[s.key])
    );
    return match ? match.id : null;
  }, [build]);

  const stepItems = useMemo(() => {
    const list = COMPONENTS[activeStep] || [];
    const q = searchQuery.trim().toLowerCase();

    return list
      .map((item) => {
        const check = checkCandidateCompatibility(build, activeStep, item);
        return { item, check };
      })
      .filter(({ item, check }) => {
        if (onlyCompatible && !check.compatible && build[activeStep] !== item.id) {
          return false;
        }
        if (!q) return true;
        const haystack = `${item.name} ${item.brand} ${item.specs.join(' ')} ${item.note}`.toLowerCase();
        return haystack.includes(q);
      });
  }, [activeStep, build, onlyCompatible, searchQuery]);

  const hiddenIncompatibleCount = useMemo(() => {
    if (!onlyCompatible) return 0;
    const list = COMPONENTS[activeStep] || [];
    return list.filter(
      (item) =>
        build[activeStep] !== item.id &&
        !checkCandidateCompatibility(build, activeStep, item).compatible
    ).length;
  }, [activeStep, build, onlyCompatible]);

  const handleStepChange = (stepKey) => {
    setActiveStep(stepKey);
    setSearchQuery('');
  };

  return (
    <div className="configurator-page page-transition">
      <div className="container">
        {/* Top Bar: Title + Quick Presets */}
        <div className="config-header">
          <div>
            <h1 className="config-title">Конфигуратор ПК</h1>
          </div>

          <div className="config-presets" aria-label="Быстрые пресеты">
            {CONFIGURATOR_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                id={`preset-${preset.id}`}
                className={`preset-pill ${activePresetId === preset.id ? 'is-active' : ''}`}
                onClick={() => applyPreset(preset.parts, preset.label)}
              >
                {preset.label}
              </button>
            ))}
            <button
              type="button"
              id="preset-reset"
              className="preset-pill preset-pill--reset"
              onClick={resetBuild}
              title="Очистить все слоты"
            >
              <RotateCcw size={13} />
              Сброс
            </button>
          </div>
        </div>

        {/* Main 2-Column Engineering Workspace */}
        <div className="config-layout">
          <div className="config-main">
            {/* 8-Step Horizontal Stepper */}
            <nav className="steps-rail" aria-label="Категории комплектующих">
              {CATEGORY_STEPS.map((step) => {
                const isActive = activeStep === step.key;
                const isSelected = Boolean(build[step.key]);
                const hasError = errorCategories.has(step.key);

                return (
                  <button
                    key={step.key}
                    type="button"
                    id={`step-${step.key}`}
                    className={`step-tab ${isActive ? 'is-active' : ''} ${
                      hasError ? 'has-error' : ''
                    }`}
                    onClick={() => handleStepChange(step.key)}
                  >
                    <div className="step-tab-top">
                      <span className="step-num mono">{step.index}</span>
                      {hasError ? (
                        <span className="step-dot step-dot--error" title="Конфликт" />
                      ) : isSelected ? (
                        <span className="step-dot step-dot--ok" title="Выбрано" />
                      ) : null}
                    </div>
                    <span className="step-label">{step.shortLabel}</span>
                  </button>
                );
              })}
            </nav>

            {/* Filter Toggle + Search Bar */}
            <div className="config-toolbar">
              <div className="compat-toggle-wrap">
                <button
                  type="button"
                  id="only-compatible-toggle"
                  role="switch"
                  aria-checked={onlyCompatible}
                  className={`compat-toggle-btn ${onlyCompatible ? 'is-on' : ''}`}
                  onClick={() => setOnlyCompatible((v) => !v)}
                >
                  <span className="toggle-track" aria-hidden="true">
                    <span className="toggle-thumb" />
                  </span>
                  <span>Только совместимые</span>
                </button>
                {hiddenIncompatibleCount > 0 && (
                  <span className="hidden-count mono">
                    скрыто: {hiddenIncompatibleCount}
                  </span>
                )}
              </div>

              <div className="config-search">
                <Search size={15} className="search-icon" />
                <input
                  id="config-search-input"
                  type="search"
                  placeholder={currentStepMeta.searchPlaceholder}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>

            {/* Category Header */}
            <div className="step-heading-row">
              <h2 className="step-heading">
                <span className="mono step-heading-idx">{currentStepMeta.index}</span>{' '}
                {currentStepMeta.label}
              </h2>
              <span className="step-count mono">
                Показано: {stepItems.length} из {(COMPONENTS[activeStep] || []).length}
              </span>
            </div>

            {/* Component Cards */}
            <div className="parts-list" id="config-parts-list">
              {stepItems.length === 0 ? (
                <div className="parts-empty">
                  <p>По вашему запросу подходящих комплектующих не найдено.</p>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => {
                      setSearchQuery('');
                      setOnlyCompatible(false);
                    }}
                  >
                    Показать все позиции
                  </button>
                </div>
              ) : (
                stepItems.map(({ item, check }, idx) => {
                  const isSelected = build[activeStep] === item.id;

                  return (
                    <div
                      key={`${activeStep}-${item.id}`}
                      id={`part-${item.id}`}
                      role="button"
                      tabIndex={0}
                      className={`part-card sheen-card part-card-enter ${isSelected ? 'is-selected' : ''} ${
                        !check.compatible ? 'is-incompatible' : ''
                      }`}
                      style={{ animationDelay: `${Math.min(idx, 7) * 32}ms` }}
                      onClick={() => selectComponent(activeStep, item.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          selectComponent(activeStep, item.id);
                        }
                      }}
                    >
                      <HardwareThumbnail category={activeStep} image={item.image} />

                      <div className="part-info">
                        <div className="part-title-row">
                          <span className="part-name">{item.name}</span>
                          {isSelected && (
                            <span className="badge badge-signal">
                              <Check size={11} strokeWidth={3} />
                              ВЫБРАНО
                            </span>
                          )}
                        </div>

                        <div className="part-specs mono">
                          {item.specs.join(' · ')}
                        </div>

                        <div className="part-note">{item.note}</div>

                        {!check.compatible && check.issues[0] && (
                          <div className="part-conflict-msg">
                            <AlertCircle size={13} />
                            <span>{check.issues[0].message}</span>
                          </div>
                        )}
                      </div>

                      <div className="part-right">
                        <div className="part-price mono">{formatRub(item.price)}</div>
                        {check.compatible ? (
                          check.hasWarning ? (
                            <span className="badge badge-warn">Малый запас</span>
                          ) : (
                            <span className="badge badge-ok">Совместимо</span>
                          )
                        ) : (
                          <span className="badge badge-error">Конфликт</span>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Sticky Right Telemetry Panel */}
          <div className="config-sidebar">
            <BuildSummaryPanel
              build={build}
              compat={compat}
              resolution={resolution}
              onResolutionChange={setResolution}
              onAddToCart={addCustomBuildToCart}
              onSelectStep={handleStepChange}
              onToast={addToast}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
