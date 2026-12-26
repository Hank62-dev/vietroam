import { t } from '@/shared/i18n'

const find = (selector: string) => document.querySelector<HTMLElement>(`#loader${selector}`)!

interface Waiting {
  label: string
  /** How much is done, 0 to 1. */
  share?: number
}

/** What the number shows now, and where it is going. The picture glides by itself; the number has to be counted. */
let shown = 0, goal = 0, counting = false
function count() {
  shown = goal - shown < 0.004 ? goal : shown + (goal - shown) * 0.09
  find(' i').textContent = `${Math.round(shown * 100)}%`
  counting = shown < goal
  if (counting) requestAnimationFrame(count)
}

/** Never goes back: a place that turns out to need more does not lose the colours it has. */
export function moveLoader(share: number) {
  if (share <= goal) return
  goal = share
  find('').style.setProperty('--left', String(1 - share))
  if (!counting) count()
}

/** Whose page of the journal it is, and what grandfather wrote on it. */
export function nameLoader(name: string, note = '') {
  find(' b').textContent = name
  find(' q').textContent = note
}

/** Shows the page of index.html, or changes what it says. Once the place has been seen, only a few words at the edge. */
export function showLoader({ label, share }: Waiting) {
  const box = find('')
  box.dataset.look = goal < 1 ? 'page' : 'word'
  box.toggleAttribute('data-done', false)
  find(' p').textContent = label
  if (share !== undefined) moveLoader(share)
}

/** The last colours arrive, and the picture gives way to the place itself. */
export function hideLoader() {
  moveLoader(1)
  find('').toggleAttribute('data-done', true)
}

/** A part of the game did not arrive. Says so if somebody is waiting for it. */
export function failLoader() {
  const box = find('')
  if (box.hasAttribute('data-done') || box.querySelector('button')) return
  showLoader({ label: t('Không tải được game. Hãy kiểm tra mạng rồi tải lại trang.') })
  const again = document.createElement('button')
  again.textContent = t('Tải lại trang')
  again.onclick = () => location.reload()
  find(' p').append(again)
}
