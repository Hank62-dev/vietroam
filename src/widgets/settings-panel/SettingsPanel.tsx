import type { ReactNode } from 'react'
import { changeSettings, LOOK_SPEED, TEXT_SIZES, useSettings, type Settings } from '@/entities/settings'
import { t } from '@/shared/i18n'
import { playEffect } from '@/shared/lib/sound'
import { Dialog } from '@/shared/ui/dialog'
import { Slider } from '@/shared/ui/slider'
import { Backup } from './Backup'
import { KeyList } from './KeyList'

const QUALITIES: { value: Settings['quality']; name: string }[] = [{ value: 'auto', name: t('Tự chọn') }, { value: 'high', name: t('Đẹp') }, { value: 'low', name: t('Nhẹ máy') }]
const SIZE_NAMES = [t('Vừa'), t('Lớn'), t('Rất lớn')]
const percent = (value: number) => (value ? `${Math.round(value * 100)}%` : t('Tắt'))

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-t border-ink/20 py-5">
      <h3 className="mb-3 text-lg font-semibold">{title}</h3>
      {children}
    </section>
  )
}

function Choice<T extends string | number>({ label, name, options, value, onChange }: { label: string; name: string; options: { value: T; name: string }[]; value: T; onChange: (value: T) => void }) {
  return (
    <fieldset className="flex flex-wrap items-center gap-2">
      <legend className="float-left mr-3 min-w-24">{label}</legend>
      {options.map((option) => (
        <label key={option.value} className="flex min-h-10 cursor-pointer items-center rounded border border-ink/30 px-3 text-sm font-semibold has-checked:border-ink has-checked:bg-ink has-checked:text-paper has-focus-visible:outline-3 has-focus-visible:outline-seal">
          <input type="radio" name={name} checked={option.value === value} onChange={() => onChange(option.value)} className="sr-only" />{option.name}
        </label>
      ))}
    </fieldset>
  )
}

const Check = ({ label, checked, onChange }: { label: string; checked: boolean; onChange: (checked: boolean) => void }) => (
  <label className="flex min-h-11 w-fit cursor-pointer items-center gap-3"><input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} className="size-5 accent-seal" />{label}</label>
)

interface Props {
  onClose: () => void
  /** During the game: back to the title screen. */
  onLeave?: () => void
  /** On the title screen: another journey has been opened from a file. */
  onLoaded?: () => void
}

export function SettingsPanel({ onClose, onLeave, onLoaded }: Props) {
  const { quality, sound, music, textSize, calm, lookSpeed, invertLook } = useSettings()
  return (
    <Dialog label={onLeave ? t('Tạm dừng') : t('Cài đặt')} onClose={onClose} className="h-dvh max-h-none w-[min(40rem,100vw)] max-w-none overflow-y-auto px-5 pb-2 sm:h-auto sm:max-h-[94dvh] sm:rounded-md sm:px-8">
      <header className="sticky top-0 z-1 flex items-center justify-between bg-paper py-3">
        <h2 className="text-2xl font-semibold">{onLeave ? t('Tạm dừng') : t('Cài đặt')}</h2>
        <div className="flex gap-1">
          {onLeave && <button type="button" onClick={onLeave} className="min-h-11 cursor-pointer rounded-md px-3 font-semibold hover:bg-ink/8">{t('Về màn đầu')}</button>}
          <button type="button" onClick={onClose} className="min-h-11 cursor-pointer rounded-md bg-seal px-4 font-semibold text-paper hover:bg-ink">{onLeave ? t('Chơi tiếp') : t('Xong')}</button>
        </div>
      </header>
      <Section title={t('Âm thanh')}>
        <div className="grid gap-x-8 gap-y-2 sm:grid-cols-2">
          <Slider label={t('Tiếng sóng, bước chân')} value={sound} shown={percent(sound)} min={0} max={1} step={0.05} onChange={(value) => { changeSettings({ sound: value }); playEffect('step-hard') }} />
          <Slider label={t('Nhạc nền')} value={music} shown={percent(music)} min={0} max={1} step={0.05} onChange={(value) => changeSettings({ music: value })} />
        </div>
      </Section>
      <Section title={t('Hình ảnh')}>
        <div className="flex flex-col gap-3">
          <Choice label={t('Đồ họa')} name="quality" options={QUALITIES} value={quality} onChange={(value) => changeSettings({ quality: value })} />
          <Choice label={t('Cỡ chữ')} name="text-size" options={TEXT_SIZES.map((value, i) => ({ value: value as number, name: SIZE_NAMES[i]! }))} value={textSize} onChange={(value) => changeSettings({ textSize: value })} />
          <Check label={t('Bớt chuyển động trên màn hình')} checked={calm} onChange={(checked) => changeSettings({ calm: checked })} />
        </div>
      </Section>
      <Section title={t('Nhìn quanh')}>
        <Slider label={t('Độ nhạy khi rê chuột hoặc vuốt')} value={lookSpeed} shown={`${lookSpeed.toFixed(1)}×`} min={LOOK_SPEED.min} max={LOOK_SPEED.max} step={0.1} onChange={(value) => changeSettings({ lookSpeed: value })} />
        <Check label={t('Đảo chiều lên xuống')} checked={invertLook} onChange={(checked) => changeSettings({ invertLook: checked })} />
      </Section>
      <div className="pointer-coarse:hidden"><Section title={t('Bàn phím')}><KeyList /></Section></div>
      {onLoaded && <Section title={t('Tệp lưu')}><Backup onLoaded={onLoaded} /></Section>}
    </Dialog>
  )
}
