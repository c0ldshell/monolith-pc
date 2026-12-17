import { getComponentById, CATEGORY_STEPS } from '../data/components.js';

const BASE_SYSTEM_OVERHEAD_W = 85;

/**
 * Resolves a build map of { category: idOrObject } into concrete component objects.
 */
export function resolveBuildParts(build) {
  const resolved = {};
  for (const step of CATEGORY_STEPS) {
    const val = build?.[step.key];
    if (!val) {
      resolved[step.key] = null;
    } else if (typeof val === 'string') {
      resolved[step.key] = getComponentById(step.key, val);
    } else {
      resolved[step.key] = val;
    }
  }
  return resolved;
}

/**
 * Evaluates full engineering compatibility and power telemetry for a PC build.
 */
export function evaluateCompatibility(rawBuild) {
  const parts = resolveBuildParts(rawBuild);
  const { cpu, motherboard, gpu, ram, cooler, psu, case: pcCase } = parts;

  const issues = [];
  const warnings = [];
  const missingCategories = CATEGORY_STEPS.filter((s) => !parts[s.key]).map((s) => s.key);

  // 1. CPU & Motherboard socket check
  if (cpu && motherboard && cpu.socket !== motherboard.socket) {
    issues.push({
      code: 'SOCKET_MISMATCH',
      categories: ['cpu', 'motherboard'],
      title: 'Несовместимый сокет процессора и платы',
      message: `${cpu.name} использует сокет ${cpu.socket}, а плата ${motherboard.name} — ${motherboard.socket}.`,
    });
  }

  // 2. RAM & Motherboard memory type check
  if (ram && motherboard && ram.memoryType !== motherboard.memoryType) {
    issues.push({
      code: 'RAM_TYPE_MISMATCH',
      categories: ['ram', 'motherboard'],
      title: 'Несовместимый стандарт памяти',
      message: `Память ${ram.memoryType} не поддерживается платой (${motherboard.memoryType}).`,
    });
  }

  // 3. Motherboard form-factor vs Case support
  if (motherboard && pcCase && !pcCase.supportedFormFactors.includes(motherboard.formFactor)) {
    issues.push({
      code: 'FORM_FACTOR_MISMATCH',
      categories: ['motherboard', 'case'],
      title: 'Плата не помещается в корпус',
      message: `Форм-фактор платы ${motherboard.formFactor} не поддерживается корпусом ${pcCase.name} (поддержка: ${pcCase.supportedFormFactors.join(', ')}).`,
    });
  }

  // 4. GPU length clearance vs Case max GPU length
  if (gpu && pcCase && gpu.lengthMm > pcCase.maxGpuLengthMm) {
    issues.push({
      code: 'GPU_LENGTH_EXCEEDED',
      categories: ['gpu', 'case'],
      title: 'Видеокарта длиннее лимита корпуса',
      message: `Длина ${gpu.name} составляет ${gpu.lengthMm} мм, максимум для ${pcCase.name} — ${pcCase.maxGpuLengthMm} мм.`,
    });
  }

  // 5. 360mm AIO radiator support vs Case
  if (cooler && pcCase && cooler.radiatorMm === 360 && !pcCase.supports360Aio) {
    issues.push({
      code: 'AIO_360_UNSUPPORTED',
      categories: ['cooler', 'case'],
      title: 'Корпус не поддерживает СЖО 360 мм',
      message: `${pcCase.name} не вмещает 360-мм радиатор ${cooler.name}. Выберите СЖО 240 мм, воздушный кулер или полноразмерный корпус.`,
    });
  }

  // 6. Air cooler height clearance vs Case
  if (
    cooler &&
    pcCase &&
    cooler.type === 'air' &&
    cooler.heightMm > pcCase.maxCoolerHeightMm
  ) {
    issues.push({
      code: 'COOLER_HEIGHT_EXCEEDED',
      categories: ['cooler', 'case'],
      title: 'Высота кулера превышает габарит корпуса',
      message: `Высота ${cooler.name} — ${cooler.heightMm} мм, предел корпуса ${pcCase.name} — ${pcCase.maxCoolerHeightMm} мм.`,
    });
  }

  // 7. Cooler TDP vs CPU TDP
  if (cooler && cpu) {
    if (cooler.maxTdp < cpu.tdp) {
      issues.push({
        code: 'COOLER_TDP_INSUFFICIENT',
        categories: ['cooler', 'cpu'],
        title: 'Недостаточный отвод тепла (TDP)',
        message: `${cooler.name} рассчитан до ${cooler.maxTdp} Вт, а тепловыделение ${cpu.name} — ${cpu.tdp} Вт.`,
      });
    } else if (cooler.maxTdp < Math.round(cpu.tdp * 1.15)) {
      warnings.push({
        code: 'COOLER_TDP_TIGHT',
        categories: ['cooler', 'cpu'],
        title: 'Небольшой запас по охлаждению',
        message: `${cooler.name} (${cooler.maxTdp} Вт) работает близко к теплопакету ${cpu.name} (${cpu.tdp} Вт). Для более тихой работы рассмотрите 360-мм СЖО.`,
      });
    }
  }

  // 8. PSU load and wattage headroom
  const estimatedWattage =
    (cpu ? cpu.tdp : 0) +
    (gpu ? gpu.tdp : 0) +
    (cpu || gpu ? BASE_SYSTEM_OVERHEAD_W : 0);

  const recommendedPsu = estimatedWattage
    ? Math.ceil((estimatedWattage * 1.25) / 50) * 50
    : 0;

  let psuStatus = 'idle';
  let psuLoadPercent = 0;

  if (psu && estimatedWattage > 0) {
    psuLoadPercent = Math.round((estimatedWattage / psu.wattage) * 100);
    if (psu.wattage < estimatedWattage) {
      psuStatus = 'error';
      issues.push({
        code: 'PSU_INSUFFICIENT',
        categories: ['psu', 'gpu', 'cpu'],
        title: 'Недостаточная мощность блока питания',
        message: `Расчётное потребление системы — ${estimatedWattage} Вт, а выбранный БП ${psu.name} выдаёт ${psu.wattage} Вт. Рекомендуется от ${recommendedPsu} Вт.`,
      });
    } else if (psuLoadPercent > 82) {
      psuStatus = 'warning';
      warnings.push({
        code: 'PSU_LOW_HEADROOM',
        categories: ['psu'],
        title: 'Малый запас мощности БП',
        message: `Нагрузка БП достигает ${psuLoadPercent}% (${estimatedWattage} / ${psu.wattage} Вт). Для оптимальной тишины рекомендуем от ${recommendedPsu} Вт.`,
      });
    } else {
      psuStatus = 'ok';
    }
  }

  const totalPrice = Object.values(parts).reduce((sum, part) => sum + (part ? part.price : 0), 0);

  let status = 'ok';
  if (issues.length > 0) {
    status = 'error';
  } else if (warnings.length > 0) {
    status = 'warning';
  } else if (missingCategories.length > 0) {
    status = 'incomplete';
  }

  return {
    status,
    isCompatible: issues.length === 0,
    isComplete: missingCategories.length === 0,
    issues,
    warnings,
    missingCategories,
    estimatedWattage,
    psuWattage: psu ? psu.wattage : 0,
    recommendedPsu,
    psuLoadPercent,
    psuStatus,
    totalPrice,
    parts,
  };
}

/**
 * Checks if replacing `category` with `candidate` in `currentBuild` keeps compatibility error-free
 * (ignoring pre-existing errors unrelated to this category).
 */
export function checkCandidateCompatibility(currentBuild, category, candidate) {
  const testBuild = { ...currentBuild, [category]: candidate.id };
  const result = evaluateCompatibility(testBuild);
  const relevantIssues = result.issues.filter((issue) =>
    issue.categories.includes(category)
  );
  const relevantWarnings = result.warnings.filter((warn) =>
    warn.categories.includes(category)
  );

  return {
    compatible: relevantIssues.length === 0,
    hasWarning: relevantWarnings.length > 0,
    issues: relevantIssues,
    warnings: relevantWarnings,
  };
}
