import { describe, it, expect } from 'vitest';
import {
  evaluateCompatibility,
  checkCandidateCompatibility,
} from '../compatibility.js';
import { estimateFps } from '../fpsEstimator.js';
import {
  COMPONENTS,
  CONFIGURATOR_PRESETS,
  getComponentById,
} from '../../data/components.js';
import { PREBUILT_SYSTEMS } from '../../data/prebuilts.js';

const BASE_VALID_BUILD = {
  cpu: 'cpu-9800x3d',
  motherboard: 'mb-x870-tomahawk',
  gpu: 'gpu-5080',
  ram: 'ram-32-6000',
  ssd: 'ssd-2tb-gen4',
  cooler: 'cool-aio-360',
  psu: 'psu-1000',
  case: 'case-apex-duo',
};

describe('MONOLITH Compatibility Engine', () => {
  it('provides an expanded catalog of 70+ components and budget prebuilt options', () => {
    const totalParts = Object.values(COMPONENTS).reduce((sum, arr) => sum + arr.length, 0);
    expect(totalParts).toBeGreaterThanOrEqual(70);
    expect(PREBUILT_SYSTEMS.length).toBeGreaterThanOrEqual(9);
    expect(PREBUILT_SYSTEMS.some((s) => s.price < 100000)).toBe(true);
    expect(PREBUILT_SYSTEMS.some((s) => s.price >= 100000 && s.price <= 150000)).toBe(true);
  });

  it('validates all configurator presets and prebuilt systems with zero conflicts', () => {
    for (const preset of CONFIGURATOR_PRESETS) {
      const res = evaluateCompatibility(preset.parts);
      expect(res.isComplete, `Preset ${preset.id} should be complete`).toBe(true);
      expect(res.isCompatible, `Preset ${preset.id} should be compatible`).toBe(true);
      expect(res.issues).toHaveLength(0);
    }

    for (const system of PREBUILT_SYSTEMS) {
      const res = evaluateCompatibility(system.parts);
      expect(res.isComplete, `Prebuilt ${system.id} should be complete`).toBe(true);
      expect(res.isCompatible, `Prebuilt ${system.id} should be compatible`).toBe(true);
      expect(res.issues).toHaveLength(0);
    }
  });

  it('detects CPU / Motherboard socket mismatch (AM5 vs LGA1851)', () => {
    const res = evaluateCompatibility({
      ...BASE_VALID_BUILD,
      cpu: 'cpu-285k', // LGA1851
      motherboard: 'mb-x870-tomahawk', // AM5
    });
    expect(res.isCompatible).toBe(false);
    expect(res.status).toBe('error');
    expect(res.issues.some((i) => i.code === 'SOCKET_MISMATCH')).toBe(true);
  });

  it('detects ATX motherboard inside compact mATX case', () => {
    const res = evaluateCompatibility({
      ...BASE_VALID_BUILD,
      motherboard: 'mb-x870-tomahawk', // ATX
      case: 'case-core-micro', // mATX / ITX only
    });
    expect(res.isCompatible).toBe(false);
    expect(res.issues.some((i) => i.code === 'FORM_FACTOR_MISMATCH')).toBe(true);
  });

  it('detects GPU exceeding case max length clearance', () => {
    const res = evaluateCompatibility({
      ...BASE_VALID_BUILD,
      motherboard: 'mb-b850m-stealth',
      cooler: 'cool-aio-240',
      gpu: 'gpu-5090', // 356 mm
      case: 'case-core-micro', // max 330 mm
      psu: 'psu-1200',
    });
    expect(res.isCompatible).toBe(false);
    expect(res.issues.some((i) => i.code === 'GPU_LENGTH_EXCEEDED')).toBe(true);
  });

  it('detects 360mm AIO incompatibility with compact case', () => {
    const res = evaluateCompatibility({
      ...BASE_VALID_BUILD,
      motherboard: 'mb-b850m-stealth',
      cooler: 'cool-aio-360',
      case: 'case-core-micro',
    });
    expect(res.isCompatible).toBe(false);
    expect(res.issues.some((i) => i.code === 'AIO_360_UNSUPPORTED')).toBe(true);
  });

  it('detects air cooler height exceeding case limit', () => {
    const res = evaluateCompatibility({
      ...BASE_VALID_BUILD,
      motherboard: 'mb-b850m-stealth',
      cooler: 'cool-d15-g2', // 168 mm
      case: 'case-core-micro', // max 162 mm
    });
    expect(res.isCompatible).toBe(false);
    expect(res.issues.some((i) => i.code === 'COOLER_HEIGHT_EXCEEDED')).toBe(true);
  });

  it('detects insufficient cooler TDP for flagship CPU', () => {
    const res = evaluateCompatibility({
      ...BASE_VALID_BUILD,
      cpu: 'cpu-9950x3d', // 170W TDP
      cooler: 'cool-noctua-u12a', // 165W max TDP
    });
    expect(res.isCompatible).toBe(false);
    expect(res.issues.some((i) => i.code === 'COOLER_TDP_INSUFFICIENT')).toBe(true);
  });

  it('detects PSU overload and low headroom warning', () => {
    // 9950X3D (170W) + RTX 5090 (520W) + 85W overhead = 775W -> 750W PSU is insufficient
    const overload = evaluateCompatibility({
      ...BASE_VALID_BUILD,
      cpu: 'cpu-9950x3d',
      gpu: 'gpu-5090',
      psu: 'psu-750',
    });
    expect(overload.isCompatible).toBe(false);
    expect(overload.psuStatus).toBe('error');
    expect(overload.issues.some((i) => i.code === 'PSU_INSUFFICIENT')).toBe(true);

    // 775W on 850W PSU -> 91% load -> warning
    const tight = evaluateCompatibility({
      ...BASE_VALID_BUILD,
      cpu: 'cpu-9950x3d',
      gpu: 'gpu-5090',
      psu: 'psu-850',
    });
    expect(tight.isCompatible).toBe(true);
    expect(tight.psuStatus).toBe('warning');
    expect(tight.warnings.some((w) => w.code === 'PSU_LOW_HEADROOM')).toBe(true);
  });

  it('checkCandidateCompatibility filters incompatible parts accurately', () => {
    const lgaBoard = getComponentById('motherboard', 'mb-z890-proart');
    const am5Board = getComponentById('motherboard', 'mb-x870-tomahawk');
    expect(
      checkCandidateCompatibility(BASE_VALID_BUILD, 'motherboard', lgaBoard).compatible
    ).toBe(false);
    expect(
      checkCandidateCompatibility(BASE_VALID_BUILD, 'motherboard', am5Board).compatible
    ).toBe(true);
  });
});

describe('MONOLITH FPS Estimator', () => {
  it('returns 4 target games and scales FPS downward from 1080p to 1440p to 4K', () => {
    const f1080 = estimateFps(BASE_VALID_BUILD, '1080p');
    const f1440 = estimateFps(BASE_VALID_BUILD, '1440p');
    const f4k = estimateFps(BASE_VALID_BUILD, '4K');

    expect(f1080.ready).toBe(true);
    expect(f1080.games).toHaveLength(4);
    expect(f1080.games.map((g) => g.id)).toEqual([
      'cyberpunk',
      'cs2',
      'alanwake2',
      'bg3',
    ]);

    for (let i = 0; i < 4; i++) {
      expect(f1080.games[i].fps).toBeGreaterThan(f1440.games[i].fps);
      expect(f1440.games[i].fps).toBeGreaterThan(f4k.games[i].fps);
    }
  });

  it('gives higher 4K FPS for RTX 5090 than RTX 5070', () => {
    const mid = estimateFps({ ...BASE_VALID_BUILD, gpu: 'gpu-5070' }, '4K');
    const flagship = estimateFps({ ...BASE_VALID_BUILD, gpu: 'gpu-5090' }, '4K');
    expect(flagship.averageFps).toBeGreaterThan(mid.averageFps);
    expect(flagship.games[0].fps).toBeGreaterThan(mid.games[0].fps);
  });

  it('returns ready=false when CPU or GPU is missing', () => {
    const incomplete = estimateFps({ ...BASE_VALID_BUILD, gpu: null }, '1440p');
    expect(incomplete.ready).toBe(false);
    expect(incomplete.averageFps).toBe(0);
  });
});
