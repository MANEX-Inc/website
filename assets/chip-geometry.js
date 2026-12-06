                                                  
                                                                      
                                                                               

export const PACKAGE = { w: 2.6, h: 2.6, t: 0.3, radius: 0.07 };
export const GRID = 4;
export const TILE = { size: 0.44, gap: 0.08 };
export const PINS_PER_SIDE = 12;
export const PIN = { length: 0.34, width: 0.085, height: 0.07, span: 1.9 };

export function buildChip() {
  const tiles = [];
  const span = GRID * TILE.size + (GRID - 1) * TILE.gap;
  const start = -span / 2 + TILE.size / 2;
  for (let r = 0; r < GRID; r++) {
    for (let c = 0; c < GRID; c++) {
      tiles.push({
        x: start + c * (TILE.size + TILE.gap),
        y: start + r * (TILE.size + TILE.gap),
        z: PACKAGE.t / 2 + 0.04,
        s: TILE.size
      });
    }
  }

  const pins = [];
  const hw = PACKAGE.w / 2, hh = PACKAGE.h / 2;
  const step = PIN.span / (PINS_PER_SIDE - 1);
  for (let i = 0; i < PINS_PER_SIDE; i++) {
    const a = -PIN.span / 2 + i * step;

    pins.push({ x: -(hw + PIN.length / 2), y: a, z: 0, sx: PIN.length, sy: PIN.width, sz: PIN.height, side: 'left' });
    pins.push({ x:  (hw + PIN.length / 2), y: a, z: 0, sx: PIN.length, sy: PIN.width, sz: PIN.height, side: 'right' });

    pins.push({ x: a, y: -(hh + PIN.length / 2), z: 0, sx: PIN.width, sy: PIN.length, sz: PIN.height, side: 'bottom' });
    pins.push({ x: a, y:  (hh + PIN.length / 2), z: 0, sx: PIN.width, sy: PIN.length, sz: PIN.height, side: 'top' });
  }
  return { package: PACKAGE, tiles, pins, coreSize: span + 0.16 };
}