/**
 * Formats integer price in Russian Rubles with non-breaking thin spaces.
 */
export function formatRub(amount) {
  const num = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `${num.toLocaleString('ru-RU')} ₽`;
}

/**
 * Generates a plain-text specification summary for clipboard export.
 */
export function buildSpecClipboardText(parts, compat, fpsData) {
  const lines = [
    'MONOLITH — КОНФИГУРАЦИЯ ПК',
    '──────────────────────────────',
    `CPU: ${parts.cpu?.name || 'Не выбран'}`,
    `Плата: ${parts.motherboard?.name || 'Не выбрана'}`,
    `GPU: ${parts.gpu?.name || 'Не выбрана'}`,
    `RAM: ${parts.ram?.name || 'Не выбрана'}`,
    `SSD: ${parts.ssd?.name || 'Не выбран'}`,
    `Охлаждение: ${parts.cooler?.name || 'Не выбрано'}`,
    `БП: ${parts.psu?.name || 'Не выбран'}`,
    `Корпус: ${parts.case?.name || 'Не выбран'}`,
    '──────────────────────────────',
    `Нагрузка БП: ${compat.estimatedWattage} / ${compat.psuWattage || '—'} Вт`,
    `Совместимость: ${compat.isCompatible ? 'Подтверждена' : 'Есть конфликты'}`,
  ];

  if (fpsData?.ready) {
    lines.push(
      `FPS (${fpsData.resolution}): ${fpsData.games
        .map((g) => `${g.name} — ${g.fps}`)
        .join(', ')}`
    );
  }

  lines.push(`Итого: ${formatRub(compat.totalPrice)}`);
  return lines.join('\n');
}
