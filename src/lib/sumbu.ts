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

/** Selisih (°C) antara suhu tertinggi dan batas, di bawah ini batas ikut digambar di grafik. */
export const LIMIT_NEAR_C = 10

/** Skala grafik suhu. Batas hanya ikut sumbu bila datanya sudah mendekati, supaya garis suhu tidak menempel datar di dasar. */
export function tempScale(values: number[], limit: number): { lo: number; hi: number; ticks: number[]; showLimit: boolean } {
  const maxValue = Math.max(...values)
  const showLimit = maxValue >= limit - LIMIT_NEAR_C
  const axis = tempAxis(Math.min(...values) - 1, Math.max(maxValue, showLimit ? limit : -Infinity) + 1)
  return { ...axis, showLimit }
}
