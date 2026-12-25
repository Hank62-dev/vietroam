import { t } from '@/shared/i18n'

const find = (selector: string) => document.querySelector<HTMLElement>(`#loader${selector}`)!

interface Waiting {
  label: string
  /** How much is done, 0 to 1. Without it the compass only searches. */
  share?: number
  /** Over the bay, which stays visible behind it. */
  glass?: boolean
}

/** Shows the compass of index.html, or changes what it says. */
export function showLoader({ label, share, glass = false }: Waiting) {
  const box = find('')
  box.dataset.look = glass ? 'glass' : 'night'
  box.toggleAttribute('data-done', false)
  box.toggleAttribute('data-endless', share === undefined)
  box.style.setProperty('--left', String(1 - (share ?? 0)))
  find(' p span').textContent = label
  find(' i').textContent = share === undefined ? '' : `${Math.round(share * 100)}%`
}

/** The needle finds north and the compass fades away. */
export function hideLoader() {
  const box = find('')
  box.style.setProperty('--left', '0')
  if (!box.hasAttribute('data-endless')) find(' i').textContent = '100%'
  box.toggleAttribute('data-done', true)
}

/** A part of the game did not arrive. Says so if somebody is waiting for it. */
export function failLoader() {
  const box = find('')
  if (box.hasAttribute('data-done') || box.querySelector('button')) return
  showLoader({ label: t('Không tải được game. Hãy kiểm tra mạng rồi tải lại trang.') })
  const again = document.createElement('button')
  again.textContent = t('Tải lại trang')
  again.onclick = () => location.reload()
  box.lastElementChild!.append(again)
}
