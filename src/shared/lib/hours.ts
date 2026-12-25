import { t } from '@/shared/i18n'
/** A stretch of the day. It may run past midnight, such as [18, 5]. */
export type Hours = [from: number, to: number]

export const wrapHour = (hour: number) => ((hour % 24) + 24) % 24
export const hoursUntil = (from: number, to: number) => wrapHour(to - from)
export const isWithin = (hour: number, [from, to]: Hours) => hoursUntil(from, hour) <= hoursUntil(from, to)

const PARTS: [number, string][] = [[4.5, t('Đêm khuya')], [7, t('Bình minh')], [10.5, t('Buổi sáng')], [13.5, t('Trưa')], [16.5, t('Buổi chiều')], [18.5, t('Hoàng hôn')], [22, t('Buổi tối')]]
export const partOfDay = (hour: number) => PARTS.find(([until]) => hour < until)?.[1] ?? t('Đêm khuya')

export function formatHour(hour: number) {
  const minutes = Math.floor((wrapHour(hour) * 60) / 10) * 10      // ten-minute steps: nobody needs to watch the seconds
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`
}
