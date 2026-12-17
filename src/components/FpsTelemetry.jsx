import { RESOLUTIONS, estimateFps } from '../engine/fpsEstimator.js';
import { AnimatedNumber } from './AnimatedNumber.jsx';
import './FpsTelemetry.css';

export function FpsTelemetry({
  build,
  resolution,
  onResolutionChange,
  compact = false,
}) {
  const telemetry = estimateFps(build, resolution);

  return (
    <div className={`fps-telemetry ${compact ? 'fps-telemetry--compact' : ''}`}>
      <div className="fps-res-tabs" role="tablist" aria-label="Разрешение для расчёта FPS">
        {RESOLUTIONS.map((res) => {
          const isActive = resolution === res;
          return (
            <button
              key={res}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`fps-res-tab mono ${isActive ? 'is-active' : ''}`}
              onClick={() => onResolutionChange(res)}
            >
              {res}
            </button>
          );
        })}
      </div>

      {!telemetry.ready ? (
        <div className="fps-empty">
          Выберите процессор и видеокарту для расчёта FPS в {resolution}.
        </div>
      ) : (
        <div className="fps-games-list">
          {telemetry.games.map((game) => (
            <div key={game.id} className="fps-game-row">
              <div className="fps-game-meta">
                <span className="fps-game-name">{game.name}</span>
                <span className="fps-game-val mono">
                  <AnimatedNumber value={game.fps} duration={340} /> FPS
                </span>
              </div>
              <div className="fps-bar-track" aria-hidden="true">
                <div
                  className="fps-bar-fill"
                  style={{ width: `${game.barPercent}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
