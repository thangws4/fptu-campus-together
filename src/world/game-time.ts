export const minutesPerDay = 24 * 60
const dayLengthMs = 24 * 60 * 1000

export function gameMinuteAt(serverTime: number) {
  return (serverTime % dayLengthMs + dayLengthMs) % dayLengthMs * minutesPerDay / dayLengthMs
}

export function fixedGameMinute(search: string) {
  const match = /^(\d{2}):(\d{2})$/.exec(new URLSearchParams(search).get('time') ?? '')
  if (!match) return undefined
  const hour = Number(match[1]), minute = Number(match[2])
  return hour < 24 && minute < 60 ? hour * 60 + minute : undefined
}
