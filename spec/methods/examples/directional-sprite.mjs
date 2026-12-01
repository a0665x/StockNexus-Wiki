// Educational math only: equal-angle views and an untrimmed, unrotated grid atlas.
// Y-up world; heading and camera azimuth both use atan2(dx, dz).
const TAU = 2 * Math.PI;
const wrap = angle => ((angle % TAU) + TAU) % TAU;
function positiveInteger(value, label) {
  if (!Number.isInteger(value) || value < 1) throw new RangeError(`Invalid ${label}`);
}

export function directionIndex(heading, cameraAzimuth, views = 8) {
  if (![heading, cameraAzimuth].every(Number.isFinite)) {
    throw new TypeError('Angles must be finite');
  }
  positiveInteger(views, 'views');
  return Math.round(wrap(heading - cameraAzimuth) / (TAU / views)) % views;
}

// Image cells are numbered from top-left; returned UV origin is bottom-left.
// Configure the loader to match this convention; do not invert V a second time.
// Padding is per side INSIDE each cell. Mipmap bleed still requires asset handling.
export function atlasFrame({ column, row, columns, rows, width, height, paddingPx = 0 }) {
  for (const [label, value] of Object.entries({ columns, rows, width, height })) {
    positiveInteger(value, label);
  }
  if (width % columns || height % rows) throw new RangeError('Cells need whole pixels');
  if (!Number.isInteger(column) || column < 0 || column >= columns ||
      !Number.isInteger(row) || row < 0 || row >= rows) {
    throw new RangeError('Cell outside atlas');
  }
  const cellWidth = width / columns, cellHeight = height / rows;
  if (!Number.isFinite(paddingPx) || paddingPx < 0 ||
      paddingPx * 2 >= Math.min(cellWidth, cellHeight)) {
    throw new RangeError('Invalid padding');
  }
  return {
    offset: [column / columns + paddingPx / width,
      1 - (row + 1) / rows + paddingPx / height],
    repeat: [(cellWidth - 2 * paddingPx) / width,
      (cellHeight - 2 * paddingPx) / height],
  };
}

export function sampleFrame(elapsedSeconds, durationSeconds, frameCount, loop = true) {
  positiveInteger(frameCount, 'frameCount');
  if (!Number.isFinite(elapsedSeconds) || !Number.isFinite(durationSeconds) || durationSeconds <= 0) {
    throw new RangeError('Invalid animation time');
  }
  const elapsed = Math.max(0, elapsedSeconds);
  const time = loop ? elapsed % durationSeconds : Math.min(elapsed, durationSeconds);
  return Math.min(frameCount - 1, Math.floor(time / durationSeconds * frameCount));
}

export function stepHeading(current, target, dtSeconds, responsePerSecond = 12) {
  if (![current, target, dtSeconds, responsePerSecond].every(Number.isFinite) ||
      dtSeconds < 0 || responsePerSecond <= 0) throw new RangeError('Invalid turning input');
  const delta = Math.atan2(Math.sin(target - current), Math.cos(target - current));
  return current + delta * (1 - Math.exp(-responsePerSecond * dtSeconds));
}
