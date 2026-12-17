import { resolveBuildParts } from './compatibility.js';

export const RESOLUTIONS = ['1080p', '1440p', '4K'];

const GAMES = [
  {
    id: 'cyberpunk',
    name: 'Cyberpunk 2077',
    preset: 'Ultra + RT',
    baseFps: { '1080p': 176, '1440p': 142, '4K': 92 },
    cpuWeight: { '1080p': 0.28, '1440p': 0.18, '4K': 0.08 },
    maxScale: { '1080p': 240, '1440p': 200, '4K': 160 },
  },
  {
    id: 'cs2',
    name: 'CS2',
    preset: 'Высокие · 1% Low',
    baseFps: { '1080p': 510, '1440p': 415, '4K': 275 },
    cpuWeight: { '1080p': 0.58, '1440p': 0.42, '4K': 0.22 },
    maxScale: { '1080p': 640, '1440p': 540, '4K': 400 },
  },
  {
    id: 'alanwake2',
    name: 'Alan Wake 2',
    preset: 'Высокие + RT',
    baseFps: { '1080p': 144, '1440p': 112, '4K': 72 },
    cpuWeight: { '1080p': 0.2, '1440p': 0.12, '4K': 0.06 },
    maxScale: { '1080p': 200, '1440p': 170, '4K': 130 },
  },
  {
    id: 'bg3',
    name: "Baldur's Gate 3",
    preset: 'Ультра',
    baseFps: { '1080p': 205, '1440p': 168, '4K': 116 },
    cpuWeight: { '1080p': 0.44, '1440p': 0.32, '4K': 0.16 },
    maxScale: { '1080p': 260, '1440p': 220, '4K': 180 },
  },
];

/**
 * Estimates real-world FPS across 4 flagship titles for 1080p, 1440p, or 4K.
 */
export function estimateFps(rawBuild, resolution = '1440p') {
  const safeRes = RESOLUTIONS.includes(resolution) ? resolution : '1440p';
  const { cpu, gpu, ram } = resolveBuildParts(rawBuild);

  if (!gpu || !cpu) {
    return {
      ready: false,
      resolution: safeRes,
      averageFps: 0,
      games: GAMES.map((g) => ({
        id: g.id,
        name: g.name,
        preset: g.preset,
        fps: 0,
        barPercent: 0,
      })),
    };
  }

  const gpuFactor = gpu.gpuScore / 100;
  const cpuFactor = cpu.gamingScore / 100;

  let ramBonus = 1.0;
  if (ram) {
    if (ram.speedMhz >= 6400) ramBonus += 0.025;
    if (ram.capacityGb >= 64) ramBonus += 0.015;
  }

  const games = GAMES.map((game) => {
    const cw = game.cpuWeight[safeRes];
    const gw = 1 - cw;
    // Weighted harmonic-leaning blend so severe CPU or GPU mismatch behaves realistically
    const combined = (gpuFactor * gw + cpuFactor * cw) * ramBonus;
    const bottleneckCap = Math.min(gpuFactor * 1.25, cpuFactor * 1.35);
    const effectiveMultiplier = Math.min(combined, bottleneckCap);

    const fps = Math.max(24, Math.round(game.baseFps[safeRes] * effectiveMultiplier));
    const barPercent = Math.min(100, Math.round((fps / game.maxScale[safeRes]) * 100));

    return {
      id: game.id,
      name: game.name,
      preset: game.preset,
      fps,
      barPercent,
    };
  });

  const averageFps = Math.round(
    games.reduce((sum, g) => sum + g.fps, 0) / games.length
  );

  return {
    ready: true,
    resolution: safeRes,
    averageFps,
    games,
  };
}
