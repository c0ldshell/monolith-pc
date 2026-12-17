import { useState } from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  AlertOctagon,
  ArrowRight,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { CATEGORY_STEPS } from '../data/components.js';
import { STUDIO_IMAGES } from '../assets/images/index.js';
import { estimateFps } from '../engine/fpsEstimator.js';
import { FpsTelemetry } from './FpsTelemetry.jsx';
import { AnimatedNumber } from './AnimatedNumber.jsx';
import { formatRub, buildSpecClipboardText } from '../utils/format.js';

const PSU_SEGMENTS = 30;

export function BuildSummaryPanel({
  build,
  compat,
  resolution,
  onResolutionChange,
  onAddToCart,
  onSelectStep,
  onToast,
}) {
  const [copied, setCopied] = useState(false);
  const [showSpecList, setShowSpecList] = useState(false);

  const selectedCount = CATEGORY_STEPS.length - compat.missingCategories.length;
  const caseImage = compat.parts.case?.image || STUDIO_IMAGES.heroStealth;
  const caseName = compat.parts.case?.name || 'Корпус не выбран';

  const filledSegments =
    compat.psuWattage > 0
      ? Math.min(
          PSU_SEGMENTS,
          Math.max(1, Math.round((compat.estimatedWattage / compat.psuWattage) * PSU_SEGMENTS))
        )
      : 0;

  const psuCaption = (() => {
    if (!compat.parts.psu) return 'Выберите блок питания';
    if (compat.psuStatus === 'error')
      return `Недостаточно мощности · нужно от ${compat.recommendedPsu} Вт`;
    if (compat.psuStatus === 'warning')
      return `Малый запас (${compat.psuLoadPercent}%) · рек. от ${compat.recommendedPsu} Вт`;
    return `Оптимальный запас (${compat.psuLoadPercent}% нагрузки)`;
  })();

  const handleCopySpec = async () => {
    const fpsData = estimateFps(build, resolution);
    const text = buildSpecClipboardText(compat.parts, compat, fpsData);
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopied(true);
    onToast('Спецификация скопирована в буфер обмена', 'ok');
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <aside className="summary-panel" id="build-summary-panel">
      {/* Studio Preview */}
      <div className="summary-preview">
        <img key={caseImage} src={caseImage} alt={caseName} className="page-transition" />
        <div className="summary-preview-label mono">{caseName}</div>
      </div>

      <div className="summary-body">
        {/* Compatibility Status Banner */}
        {compat.status === 'error' && (
          <div
            key={`err-${compat.issues.length}`}
            className="compat-banner compat-banner--error compat-shake"
            id="compat-status-banner"
          >
            <div className="compat-banner-head">
              <AlertOctagon size={16} />
              <span>КОНФЛИКТ СОВМЕСТИМОСТИ ({compat.issues.length})</span>
            </div>
            <ul className="compat-issues-list">
              {compat.issues.map((issue) => (
                <li key={issue.code}>
                  <strong>{issue.title}:</strong> {issue.message}
                </li>
              ))}
            </ul>
          </div>
        )}

        {compat.status === 'warning' && (
          <div className="compat-banner compat-banner--warn" id="compat-status-banner">
            <div className="compat-banner-head">
              <AlertTriangle size={16} />
              <span>СОВМЕСТИМО С ЗАМЕЧАНИЕМ</span>
            </div>
            <ul className="compat-issues-list">
              {compat.warnings.map((warn) => (
                <li key={warn.code}>{warn.message}</li>
              ))}
            </ul>
          </div>
        )}

        {compat.status === 'ok' && (
          <div className="compat-banner compat-banner--ok" id="compat-status-banner">
            <div className="compat-banner-head">
              <CheckCircle2 size={16} />
              <span>ВСЕ КОМПОНЕНТЫ СОВМЕСТИМЫ</span>
            </div>
          </div>
        )}

        {compat.status === 'incomplete' && (
          <div className="compat-banner compat-banner--idle" id="compat-status-banner">
            <div className="compat-banner-head">
              <span>
                ВЫБРАНО {selectedCount} ИЗ {CATEGORY_STEPS.length} КОМПОНЕНТОВ
              </span>
            </div>
          </div>
        )}

        {/* PSU Segmented Power Meter */}
        <div className="psu-meter-block">
          <div className="psu-meter-head mono">
            <span>
              БП: <AnimatedNumber value={compat.estimatedWattage} duration={320} /> /{' '}
              {compat.psuWattage || '—'} ВТ
            </span>
          </div>
          <div
            className={`psu-segments psu-segments--${compat.psuStatus}`}
            role="meter"
            aria-label="Нагрузка на блок питания"
            aria-valuemin={0}
            aria-valuemax={compat.psuWattage || 1000}
            aria-valuenow={compat.estimatedWattage}
          >
            {Array.from({ length: PSU_SEGMENTS }).map((_, idx) => (
              <span
                key={idx}
                className={`psu-seg ${idx < filledSegments ? 'is-filled' : ''}`}
                style={{ transitionDelay: `${idx * 10}ms` }}
              />
            ))}
          </div>
          <div className={`psu-meter-caption psu-meter-caption--${compat.psuStatus}`}>
            {psuCaption}
          </div>
        </div>

        {/* Live FPS Telemetry */}
        <div className="summary-fps-wrap">
          <FpsTelemetry
            build={build}
            resolution={resolution}
            onResolutionChange={onResolutionChange}
            compact
          />
        </div>

        {/* Collapsible 8-slot spec overview */}
        <div className="summary-spec-drawer">
          <button
            type="button"
            className="summary-spec-toggle"
            onClick={() => setShowSpecList((v) => !v)}
          >
            <span>Состав сборки ({selectedCount}/8)</span>
            {showSpecList ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
          </button>
          {showSpecList && (
            <ul className="summary-spec-list">
              {CATEGORY_STEPS.map((step) => {
                const part = compat.parts[step.key];
                return (
                  <li key={step.key}>
                    <button
                      type="button"
                      className="summary-spec-row"
                      onClick={() => onSelectStep(step.key)}
                    >
                      <span className="summary-spec-cat mono">{step.shortLabel}</span>
                      <span className={`summary-spec-name ${!part ? 'is-empty' : ''}`}>
                        {part ? part.name : 'Не выбрано'}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Price & Primary CTA */}
        <div className="summary-total-row">
          <span className="summary-total-label mono">ИТОГО:</span>
          <AnimatedNumber
            id="configurator-total-price"
            className="summary-total-price mono"
            value={compat.totalPrice}
            duration={360}
            formatter={formatRub}
          />
        </div>

        <button
          type="button"
          id="configurator-add-cart-btn"
          className="btn btn-primary btn-lg btn-full"
          disabled={!compat.isComplete || !compat.isCompatible}
          onClick={onAddToCart}
        >
          ДОБАВИТЬ СБОРКУ В КОРЗИНУ
          <ArrowRight size={17} className="arrow-shift" />
        </button>

        <button
          type="button"
          id="configurator-copy-spec-btn"
          className="btn btn-ghost btn-sm btn-full"
          onClick={handleCopySpec}
        >
          {copied ? <Check size={14} /> : <Copy size={14} />}
          {copied ? 'Спецификация скопирована' : 'Скопировать конфиг'}
        </button>
      </div>
    </aside>
  );
}
