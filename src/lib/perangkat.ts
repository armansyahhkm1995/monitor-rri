// Data tambahan Power Core: tegangan, suhu, kipas, kartu I/O, clock, dan port jaringan.
import { isObj, num, str, bool } from './guard'

export interface Perangkat {
  voltages: { label: string; volt: number }[]
  temps: { label: string; tempC: number }[]
  fans: { label: string; rpm: number }[]
  cards: { slot: string; name: string; tempC: number | null; firmware: string }[]
  clock: { rate: string; sources: { name: string; enabled: boolean; detected: boolean; active: boolean }[] } | null
  network: { port: string; address: string; up: boolean; speed: string }[]
}

const VOLTS: [string, string][] = [['utama', 'Tegangan input utama'], ['cadangan', 'Tegangan input cadangan']]
const TEMPS: [string, string][] = [['fpga', 'Suhu chip FPGA'], ['board', 'Suhu board'], ['kipas', 'Suhu kipas'], ['dcdc', 'Suhu DC/DC']]

export function parsePerangkat(json: unknown): Perangkat | null {
  if (!isObj(json)) return null
  const v = isObj(json.tegangan) ? json.tegangan : {}
  const t = isObj(json.suhu) ? json.suhu : {}

  const voltages = VOLTS.flatMap(([k, label]) => (num(v[k]) === null ? [] : [{ label, volt: num(v[k])! }]))
  const temps = TEMPS.flatMap(([k, label]) => (num(t[k]) === null ? [] : [{ label, tempC: num(t[k])! }]))

  const fans: Perangkat['fans'] = []
  if (Array.isArray(json.kipas))
    json.kipas.forEach((rpm, i) => {
      if (num(rpm) !== null) fans.push({ label: `Kipas ${i + 1}`, rpm: num(rpm)! })
    })

  const cards: Perangkat['cards'] = []
  if (Array.isArray(json.kartu))
    for (const c of json.kartu) {
      if (!isObj(c) || !str(c.slot)) continue
      cards.push({ slot: str(c.slot), name: str(c.nama), tempC: num(c.suhu), firmware: str(c.firmware) })
    }

  let clock: Perangkat['clock'] = null
  if (isObj(json.clock) && Array.isArray(json.clock.sumber))
    clock = {
      rate: str(json.clock.frekuensi),
      sources: json.clock.sumber.filter(isObj).map((s) => ({ name: str(s.nama), enabled: bool(s.aktif), detected: bool(s.terdeteksi), active: bool(s.dipakai) })),
    }

  const network: Perangkat['network'] = []
  if (Array.isArray(json.jaringan))
    for (const n of json.jaringan) {
      if (!isObj(n) || !str(n.port)) continue
      network.push({ port: str(n.port), address: str(n.alamat), up: bool(n.tersambung), speed: str(n.kecepatan) })
    }

  return { voltages, temps, fans, cards, clock, network }
}
