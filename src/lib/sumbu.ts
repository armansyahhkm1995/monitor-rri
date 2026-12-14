export const TEMP_AXIS_STEP_C = 5

/** Sumbu suhu: batas bawah/atas dibulatkan ke kelipatan 5 dan tanda ada di tiap kelipatan 5. */
export function tempAxis(min: number, max: number, step = TEMP_AXIS_STEP_C): { lo: number; hi: number; ticks: number[] } {
  const lo = Math.floor(min / step) * step
  let hi = Math.ceil(max / step) * step
  if (hi === lo) hi = lo + step
  const ticks: number[] = []
  for (let v = lo; v <= hi; v += step) ticks.push(v)
  return { lo, hi, ticks }
}
