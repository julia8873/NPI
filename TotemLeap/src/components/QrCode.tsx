/**
 * Genera una matriz QR determinista en SVG sin dependencias externas.
 * Reutilizada en el banner de noticias y en el código QR de ruta del mapa.
 */
export function QrPatternSvg({
  seed,
  className = "qr-svg",
}: {
  seed: string;
  className?: string;
}) {
  const size = 21;
  const cells: Array<{ x: number; y: number }> = [];

  const isFinder = (r: number, c: number) => {
    const inTopLeft = r < 7 && c < 7;
    const inTopRight = r < 7 && c >= size - 7;
    const inBottomLeft = r >= size - 7 && c < 7;
    return inTopLeft || inTopRight || inBottomLeft;
  };

  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (isFinder(r, c)) {
        const lr = r >= size - 7 ? r - (size - 7) : r;
        const lc = c >= size - 7 ? c - (size - 7) : c;
        const border = lr === 0 || lr === 6 || lc === 0 || lc === 6;
        const core = lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4;
        if (border || core) cells.push({ x: c, y: r });
      } else {
        const bit = ((hash >>> ((r * 7 + c) % 24)) ^ (r * 13 + c * 7)) & 1;
        if (bit === 1 && (r + c) % 3 !== 0) {
          cells.push({ x: c, y: r });
        }
      }
    }
  }

  return (
    <svg viewBox={`0 0 ${size} ${size}`} className={className} aria-hidden="true">
      {cells.map((cell) => (
        <rect
          key={`${cell.x}-${cell.y}`}
          x={cell.x}
          y={cell.y}
          width="0.92"
          height="0.92"
          rx="0.14"
          fill="#111827"
        />
      ))}
    </svg>
  );
}
