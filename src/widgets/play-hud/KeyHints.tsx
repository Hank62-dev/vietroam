import { useSettings } from '@/entities/settings'
import { t } from '@/shared/i18n'
import { keyName, type Action } from '@/shared/lib/bindings'

const Cap = ({ children }: { children: string }) => <kbd className="grid min-h-8 min-w-8 place-items-center rounded-md border border-b-[3px] border-ink/35 bg-paper px-2 font-sans text-sm font-semibold text-ink">{children}</kbd>

/** What the hands do at the start: the left one walks, the right one opens things. Goes away by itself. */
export function KeyHints({ shown }: { shown: boolean }) {
  const keys = useSettings((state) => state.keys), name = (action: Action) => keyName(keys[action])
  const row = (cap: string, does: string) => <li key={does} className="flex items-center gap-2.5"><Cap>{cap}</Cap><span>{does}</span></li>
  return (
    <div className={`transition-opacity duration-700 ${shown ? '' : 'opacity-0'}`}>
      <div className="absolute bottom-4 left-4 flex items-end gap-5 rounded-md bg-ink/75 px-4 py-3 pointer-coarse:hidden">
        <div>
          <div className="grid grid-cols-3 gap-1"><span /><Cap>{name('forward')}</Cap><span /><Cap>{name('left')}</Cap><Cap>{name('back')}</Cap><Cap>{name('right')}</Cap></div>
          <p className="mt-1.5 text-center">{t('Di chuyển')}</p>
        </div>
        <ul className="flex flex-col gap-1.5">{row(name('run'), t('Chạy'))}{row(name('jump'), t('Nhảy'))}{row(t('Chuột'), t('Nhìn quanh'))}{row('Esc', t('Thả chuột'))}</ul>
      </div>
      <ul className="absolute right-4 bottom-4 flex flex-col gap-1.5 rounded-md bg-ink/75 px-4 py-3 pointer-coarse:hidden">{row('Tab', t('Sổ Tay Di Sản'))}{row(name('map'), t('Bản đồ giấy'))}{row(name('photo'), t('Chụp ảnh'))}{row(name('bag'), t('Giỏ đồ'))}</ul>
      <p className="absolute right-28 bottom-8 left-6 hidden text-shadow-lg pointer-coarse:block">{t('Kéo bên trái để đi, đẩy hết cỡ để chạy. Kéo bên phải để nhìn quanh.')}</p>
    </div>
  )
}
