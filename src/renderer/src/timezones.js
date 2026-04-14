// Curated list of major cities/regions with their IANA timezone identifiers
// `label` overrides display name if set
export const TIMEZONE_LIST = [
  { city: 'America/New_York',     timezone: 'America/New_York',    label: 'Eastern' },
  { city: 'America/Chicago',      timezone: 'America/Chicago',     label: 'Central' },
  { city: 'America/Denver',       timezone: 'America/Denver',      label: 'Mountain' },
  { city: 'America/Los_Angeles',  timezone: 'America/Los_Angeles', label: 'Pacific' },
  { city: 'America/Anchorage',    timezone: 'America/Anchorage',   label: 'Alaska' },
  { city: 'Pacific/Honolulu',     timezone: 'Pacific/Honolulu',    label: 'Hawaii' },
  { city: 'New York', timezone: 'America/New_York' },
  { city: 'Los Angeles', timezone: 'America/Los_Angeles' },
  { city: 'Chicago', timezone: 'America/Chicago' },
  { city: 'Denver', timezone: 'America/Denver' },
  { city: 'Toronto', timezone: 'America/Toronto' },
  { city: 'Vancouver', timezone: 'America/Vancouver' },
  { city: 'São Paulo', timezone: 'America/Sao_Paulo' },
  { city: 'Mexico City', timezone: 'America/Mexico_City' },
  { city: 'London', timezone: 'Europe/London' },
  { city: 'Paris', timezone: 'Europe/Paris' },
  { city: 'Berlin', timezone: 'Europe/Berlin' },
  { city: 'Amsterdam', timezone: 'Europe/Amsterdam' },
  { city: 'Rome', timezone: 'Europe/Rome' },
  { city: 'Madrid', timezone: 'Europe/Madrid' },
  { city: 'Stockholm', timezone: 'Europe/Stockholm' },
  { city: 'Warsaw', timezone: 'Europe/Warsaw' },
  { city: 'Istanbul', timezone: 'Europe/Istanbul' },
  { city: 'Moscow', timezone: 'Europe/Moscow' },
  { city: 'Dubai', timezone: 'Asia/Dubai' },
  { city: 'Karachi', timezone: 'Asia/Karachi' },
  { city: 'Mumbai', timezone: 'Asia/Kolkata' },
  { city: 'Kolkata', timezone: 'Asia/Kolkata' },
  { city: 'Chennai', timezone: 'Asia/Kolkata' },
  { city: 'Delhi', timezone: 'Asia/Kolkata' },
  { city: 'Dhaka', timezone: 'Asia/Dhaka' },
  { city: 'Bangkok', timezone: 'Asia/Bangkok' },
  { city: 'Singapore', timezone: 'Asia/Singapore' },
  { city: 'Kuala Lumpur', timezone: 'Asia/Kuala_Lumpur' },
  { city: 'Hong Kong', timezone: 'Asia/Hong_Kong' },
  { city: 'Shanghai', timezone: 'Asia/Shanghai' },
  { city: 'Beijing', timezone: 'Asia/Shanghai' },
  { city: 'Seoul', timezone: 'Asia/Seoul' },
  { city: 'Tokyo', timezone: 'Asia/Tokyo' },
  { city: 'Sydney', timezone: 'Australia/Sydney' },
  { city: 'Melbourne', timezone: 'Australia/Melbourne' },
  { city: 'Auckland', timezone: 'Pacific/Auckland' },
  { city: 'Honolulu', timezone: 'Pacific/Honolulu' },
  { city: 'Anchorage', timezone: 'America/Anchorage' },
  { city: 'San Francisco', timezone: 'America/Los_Angeles' },
  { city: 'Seattle', timezone: 'America/Los_Angeles' },
  { city: 'Calcutta', timezone: 'Asia/Kolkata' },
  { city: 'Cairo', timezone: 'Africa/Cairo' },
  { city: 'Johannesburg', timezone: 'Africa/Johannesburg' },
  { city: 'Lagos', timezone: 'Africa/Lagos' },
  { city: 'Nairobi', timezone: 'Africa/Nairobi' },
  { city: 'Riyadh', timezone: 'Asia/Riyadh' },
  { city: 'Taipei', timezone: 'Asia/Taipei' },
  { city: 'Jakarta', timezone: 'Asia/Jakarta' },
  { city: 'Colombo', timezone: 'Asia/Colombo' },
  { city: 'Kathmandu', timezone: 'Asia/Kathmandu' },
]

// Get the hour color category
export function getHourCategory(hour) {
  if (hour >= 9 && hour < 17) return 'business'       // 9am–5pm
  if (hour >= 17 && hour < 20) return 'overtime'      // 5pm–8pm
  if (hour >= 7 && hour < 9) return 'overtime'        // 7am–9am
  if (hour >= 20 && hour < 23) return 'personal'      // 8pm–11pm
  if (hour >= 6 && hour < 7) return 'personal'        // 6am–7am
  return 'sleeping'                                     // 11pm–6am
}

// Get offset string relative to a reference timezone
export function getOffsetLabel(targetTz, referenceTz) {
  const now = new Date()
  const refOffset = getTimezoneOffset(now, referenceTz)
  const targetOffset = getTimezoneOffset(now, targetTz)
  const diffMinutes = targetOffset - refOffset
  if (diffMinutes === 0) return null

  const sign = diffMinutes > 0 ? '+' : '-'
  const absDiff = Math.abs(diffMinutes)
  const hours = Math.floor(absDiff / 60)
  const mins = absDiff % 60

  if (mins === 0) return `${sign}${hours}h`
  return `${sign}${hours}.${(mins / 60 * 10).toFixed(0)}h`
}

function getTimezoneOffset(date, timezone) {
  const utcDate = new Date(date.toLocaleString('en-US', { timeZone: 'UTC' }))
  const tzDate = new Date(date.toLocaleString('en-US', { timeZone: timezone }))
  return (tzDate - utcDate) / 60000
}

export function formatTime(date, timezone, use24h) {
  const options = {
    timeZone: timezone,
    hour: 'numeric',
    minute: '2-digit',
    hour12: !use24h
  }
  const formatted = date.toLocaleString('en-US', options)
  if (use24h) {
    return { time: formatted, period: null }
  }
  const parts = formatted.split(' ')
  return { time: parts[0], period: parts[1] }
}

export function getDayLabel(date, timezone, referenceTimezone) {
  const refDay = new Date(date.toLocaleString('en-US', { timeZone: referenceTimezone }))
  const tzDay = new Date(date.toLocaleString('en-US', { timeZone: timezone }))

  const refDate = new Date(refDay.getFullYear(), refDay.getMonth(), refDay.getDate())
  const tzDate = new Date(tzDay.getFullYear(), tzDay.getMonth(), tzDay.getDate())
  const diff = (tzDate - refDate) / (1000 * 60 * 60 * 24)

  if (diff === 0) return 'today'
  if (diff === 1) return 'tomorrow'
  if (diff === -1) return 'yesterday'
  return tzDay.toLocaleDateString('en-US', { weekday: 'short', timeZone: timezone })
}

export function getHourInTimezone(date, timezone) {
  return parseInt(date.toLocaleString('en-US', { timeZone: timezone, hour: 'numeric', hour12: false }), 10)
}
