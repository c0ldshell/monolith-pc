/**
 * Precision dark-hardware schematic thumbnails for each component category in the configurator.
 */
export function HardwareThumbnail({ category, image }) {
  if (category === 'case' && image) {
    return (
      <div className="part-thumb part-thumb--photo">
        <img src={image} alt="" loading="lazy" />
      </div>
    );
  }

  return (
    <div className="part-thumb" aria-hidden="true">
      {category === 'cpu' && (
        <svg viewBox="0 0 64 48" fill="none">
          <rect x="18" y="10" width="28" height="28" rx="4" fill="#181B22" stroke="#5A6170" strokeWidth="1.4" />
          <rect x="24" y="16" width="16" height="16" rx="2" fill="#232833" stroke="#949BA4" strokeWidth="1" />
          <path d="M24 6V10M32 6V10M40 6V10M24 38V42M32 38V42M40 38V42M14 16H18M14 24H18M14 32H18M46 16H50M46 24H50M46 32H50" stroke="#636973" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      )}
      {category === 'motherboard' && (
        <svg viewBox="0 0 64 48" fill="none">
          <rect x="12" y="7" width="40" height="34" rx="3" fill="#181B22" stroke="#5A6170" strokeWidth="1.4" />
          <rect x="20" y="13" width="12" height="12" rx="1.5" fill="#232833" stroke="#949BA4" strokeWidth="1" />
          <path d="M38 12V28M42 12V28M46 12V28" stroke="#636973" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M18 32H36M18 36H32" stroke="#8C939F" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      )}
      {category === 'gpu' && (
        <svg viewBox="0 0 64 48" fill="none">
          <rect x="8" y="13" width="48" height="22" rx="4" fill="#181B22" stroke="#5A6170" strokeWidth="1.4" />
          <circle cx="22" cy="24" r="6.5" fill="#111318" stroke="#8C939F" strokeWidth="1.2" />
          <circle cx="42" cy="24" r="6.5" fill="#111318" stroke="#8C939F" strokeWidth="1.2" />
          <circle cx="22" cy="24" r="2" fill="#5A6170" />
          <circle cx="42" cy="24" r="2" fill="#5A6170" />
          <path d="M12 35V38M20 35V38" stroke="#636973" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      )}
      {category === 'ram' && (
        <svg viewBox="0 0 64 48" fill="none">
          <rect x="10" y="14" width="44" height="16" rx="2.5" fill="#181B22" stroke="#5A6170" strokeWidth="1.4" />
          <rect x="16" y="18" width="6" height="8" rx="1" fill="#272C37" />
          <rect x="25" y="18" width="6" height="8" rx="1" fill="#272C37" />
          <rect x="34" y="18" width="6" height="8" rx="1" fill="#272C37" />
          <rect x="43" y="18" width="6" height="8" rx="1" fill="#272C37" />
          <path d="M14 33H29M33 33H50" stroke="#949BA4" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      )}
      {category === 'ssd' && (
        <svg viewBox="0 0 64 48" fill="none">
          <rect x="9" y="16" width="46" height="16" rx="2.5" fill="#181B22" stroke="#5A6170" strokeWidth="1.4" />
          <rect x="15" y="20" width="10" height="8" rx="1" fill="#262B36" stroke="#8C939F" strokeWidth="1" />
          <rect x="29" y="20" width="16" height="8" rx="1" fill="#232833" />
          <circle cx="51" cy="24" r="1.5" fill="#949BA4" />
        </svg>
      )}
      {category === 'cooler' && (
        <svg viewBox="0 0 64 48" fill="none">
          <rect x="10" y="11" width="44" height="14" rx="2.5" fill="#181B22" stroke="#5A6170" strokeWidth="1.4" />
          <circle cx="21" cy="18" r="4" stroke="#8C939F" strokeWidth="1.2" />
          <circle cx="32" cy="18" r="4" stroke="#8C939F" strokeWidth="1.2" />
          <circle cx="43" cy="18" r="4" stroke="#8C939F" strokeWidth="1.2" />
          <rect x="25" y="30" width="14" height="10" rx="2" fill="#232833" stroke="#949BA4" strokeWidth="1.2" />
          <path d="M25 34C18 34 16 30 16 25M39 34C46 34 48 30 48 25" stroke="#636973" strokeWidth="1.4" />
        </svg>
      )}
      {category === 'psu' && (
        <svg viewBox="0 0 64 48" fill="none">
          <rect x="12" y="11" width="40" height="26" rx="3" fill="#181B22" stroke="#5A6170" strokeWidth="1.4" />
          <circle cx="26" cy="24" r="8" fill="#111318" stroke="#8C939F" strokeWidth="1.2" />
          <circle cx="26" cy="24" r="2.5" fill="#5A6170" />
          <path d="M40 17H46M40 22H46M40 27H46M40 32H46" stroke="#636973" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      )}
    </div>
  );
}
