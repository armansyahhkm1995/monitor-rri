// Siaran langsung yang bisa didengarkan dari kartu studio. Kunci = id ruangan (slug nama studio).
export const STREAM_URLS: Readonly<Record<string, string>> = {
  'pro-1': 'https://stream-node1.rri.co.id/streaming/25/9025/rrijakartapro1.mp3',
  'pro-2': 'https://stream-node1.rri.co.id/streaming/25/9025/rrijakartapro2.mp3',
  'pro-4': 'https://stream-node1.rri.co.id/streaming/25/9025/rrijakartapro4.mp3',
}

export function streamUrlFor(roomId: string): string | null {
  return Object.hasOwn(STREAM_URLS, roomId) ? STREAM_URLS[roomId] : null
}
