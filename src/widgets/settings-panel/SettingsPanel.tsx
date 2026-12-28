import { useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { changeSettings, LOOK_SPEED, TEXT_SIZES, useSettings, type Settings } from '@/entities/settings'
import { t } from '@/shared/i18n'
import { playEffect } from '@/shared/lib/sound'
import { Dialog } from '@/shared/ui/dialog'
import { Icon, type IconName } from '@/shared/ui/icons'
import { Slider } from '@/shared/ui/slider'
import { Backup } from './Backup'
import { KeyList } from './KeyList'

const QUALITIES: { value: Settings['quality']; name: string }[] = [{ value: 'auto', name: t('Tự chọn') }, { value: 'high', name: t('Đẹp') }, { value: 'low', name: t('Nhẹ máy') }]
const SIZE_NAMES = [t('Vừa'), t('Lớn'), t('Rất lớn')]
const percent = (value: number) => (value ? `${Math.round(value * 100)}%` : t('Tắt'))

const Row = ({ children }: { children: ReactNode }) => <div className="border-b border-white/10 py-4 first:pt-0 last:border-0">{children}</div>
const Hint = ({ children }: { children: ReactNode }) => <p className="mt-1 max-w-prose text-sm text-pretty text-[#b9cdc9]">{children}</p>

function Choice<T extends string | number>({ label, name, options, value, onChange }: { label: string; name: string; options: { value: T; name: string }[]; value: T; onChange: (value: T) => void }) {
  return (
    <fieldset className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
      <legend className="float-left font-semibold">{label}</legend>
      <div className="flex gap-1">
        {options.map((option) => <label key={option.value} className="pick"><input type="radio" name={name} checked={option.value === value} onChange={() => onChange(option.value)} className="sr-only" />{option.name}</label>)}
      </div>
    </fieldset>
  )
}

const Switch = ({ label, checked, onChange }: { label: string; checked: boolean; onChange: (checked: boolean) => void }) => (
  <label className="flex min-h-11 cursor-pointer items-center justify-between gap-6 font-semibold">{label}<input type="checkbox" role="switch" checked={checked} onChange={(event) => onChange(event.target.checked)} className="switch" /></label>
)

interface Props {
  onClose: () => void
  /** During the game: back to the title screen. */
  onLeave?: () => void
  /** Takes the player out of wherever they are stuck. */
  onFree?: () => void
  /** On the title screen: another journey has been opened from a file. */
  onLoaded?: () => void
}

export function SettingsPanel({ onClose, onLeave, onFree, onLoaded }: Props) {
  const { quality, sound, music, textSize, calm, living, lookSpeed, invertLook } = useSettings(), list = useRef<HTMLDivElement>(null)
  const pages: { id: string; name: string; icon: IconName; hidden?: string; show: () => ReactNode }[] = [
    {
      id: 'sound', name: t('Âm thanh'), icon: 'sound', show: () => (
        <>
          <Row><Slider label={t('Tiếng sóng, bước chân')} value={sound} shown={percent(sound)} min={0} max={1} step={0.05} onChange={(value) => { changeSettings({ sound: value }); playEffect('step-hard') }} /></Row>
          <Row><Slider label={t('Nhạc nền')} value={music} shown={percent(music)} min={0} max={1} step={0.05} onChange={(value) => changeSettings({ music: value })} /></Row>
        </>
      ),
    },
    {
      id: 'picture', name: t('Hình ảnh'), icon: 'picture', show: () => (
        <>
          <Row><Choice label={t('Đồ họa')} name="quality" options={QUALITIES} value={quality} onChange={(value) => changeSettings({ quality: value })} /><Hint>{t('Tự chọn sẽ xem máy của bạn rồi quyết định. Game giật thì chọn Nhẹ máy.')}</Hint></Row>
          <Row><Choice label={t('Cỡ chữ')} name="text-size" options={TEXT_SIZES.map((value, i) => ({ value: value as number, name: SIZE_NAMES[i]! }))} value={textSize} onChange={(value) => changeSettings({ textSize: value })} /></Row>
          <Row><Switch label={t('Chỗ chưa tới là tranh vẽ')} checked={living} onChange={(checked) => changeSettings({ living: checked })} /><Hint>{t('Đi tới đâu, làm được gì thì màu loang ra tới đó. Tắt đi thì mọi thứ có màu sẵn.')}</Hint></Row>
          <Row><Switch label={t('Bớt chuyển động trên màn hình')} checked={calm} onChange={(checked) => changeSettings({ calm: checked })} /></Row>
        </>
      ),
    },
    {
      id: 'look', name: t('Nhìn quanh'), icon: 'eye', show: () => (
        <>
          <Row><Slider label={t('Độ nhạy khi rê chuột hoặc vuốt')} value={lookSpeed} shown={`${lookSpeed.toFixed(1)}×`} min={LOOK_SPEED.min} max={LOOK_SPEED.max} step={0.1} onChange={(value) => changeSettings({ lookSpeed: value })} /></Row>
          <Row><Switch label={t('Đảo chiều lên xuống')} checked={invertLook} onChange={(checked) => changeSettings({ invertLook: checked })} /></Row>
        </>
      ),
    },
    { id: 'keys', name: t('Bàn phím'), icon: 'keys', hidden: 'pointer-coarse:hidden!', show: () => <KeyList /> },
    ...(onLoaded ? [{ id: 'save', name: t('Tệp lưu'), icon: 'save', show: () => <Backup onLoaded={onLoaded} /> } as const] : []),
  ]
  const [open, setOpen] = useState(pages[0]!.id), page = pages.find(({ id }) => id === open)!
  const turn = (event: KeyboardEvent) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key], tabs = [...list.current!.querySelectorAll<HTMLButtonElement>('[role=tab]')].filter((tab) => tab.offsetParent)
    if (!step) return
    event.preventDefault()
    const next = tabs[(tabs.findIndex(({ dataset }) => dataset.id === open) + step + tabs.length) % tabs.length]!
    setOpen(next.dataset.id!)
    next.focus()
  }
  const title = onLeave ? t('Tạm dừng') : t('Cài đặt')
  return (
    <Dialog label={title} onClose={onClose} className="console h-dvh max-h-none w-screen max-w-none overflow-hidden sm:h-[min(36rem,92dvh)] sm:w-[min(54rem,94vw)] sm:rounded-lg">
      <div className="grid h-full grid-rows-[auto_auto_minmax(0,1fr)_auto] sm:grid-cols-[14rem_minmax(0,1fr)] sm:grid-rows-[auto_minmax(0,1fr)_auto]">
        <h2 className="console-tabs px-5 pt-5 pb-3 text-2xl font-black italic max-sm:pr-16 sm:pb-5 sm:text-[1.75rem]">{title}</h2>
        <div ref={list} role="tablist" aria-label={title} onKeyDown={turn} className="console-tabs flex overflow-x-auto [scrollbar-width:none] sm:row-start-2 sm:flex-col sm:overflow-y-auto">
          {pages.map(({ id, name, icon, hidden = '' }) => <button key={id} type="button" role="tab" id={`tab-${id}`} data-id={id} aria-selected={id === open} aria-controls="settings-page" tabIndex={id === open ? 0 : -1} onClick={() => setOpen(id)} className={`console-tab ${hidden}`}><Icon name={icon} />{name}</button>)}
        </div>
        <section key={open} id="settings-page" role="tabpanel" aria-labelledby={`tab-${open}`} className="overflow-y-auto overscroll-contain p-5 sm:col-start-2 sm:row-span-2 sm:row-start-1 sm:px-8 sm:pt-8">
          <h3 className="mb-6 text-xl font-extrabold max-sm:hidden">{page.name}</h3>
          {page.show()}
        </section>
        <footer className="flex flex-wrap items-center justify-end gap-3 px-5 pt-3 pb-[max(1.1rem,env(safe-area-inset-bottom))] sm:col-start-2 sm:px-8">
          {onLeave && <button type="button" onClick={onLeave} className="plate small mr-auto"><Icon name="back" />{t('Về màn đầu')}</button>}
          {onFree && <button type="button" onClick={onFree} title={t('Đưa bạn về chỗ quen gần nhất')} className="plate small"><Icon name="here" />{t('Gỡ kẹt')}</button>}
          <button type="button" onClick={onClose} className="plate main small"><Icon name={onLeave ? 'play' : 'close'} />{onLeave ? t('Chơi tiếp') : t('Xong')}</button>
        </footer>
        <div className="console-tabs max-sm:hidden sm:col-start-1 sm:row-start-3" />
      </div>
    </Dialog>
  )
}
