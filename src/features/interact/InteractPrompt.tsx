import { useTarget, type Action } from '@/entities/interactable'
import { KeyCap } from '@/entities/settings'
import { useShortcut } from '@/shared/lib/use-shortcut'

export function InteractPrompt({ onAct }: { onAct: (action: Action) => void }) {
  const target = useTarget((state) => state.target)
  useShortcut('act', () => { if (target) onAct(target.action) }, target !== null)
  if (!target) return null
  return (
    <button
      type="button"
      onClick={() => onAct(target.action)}
      className="absolute inset-x-4 bottom-[22%] mx-auto flex min-h-12 w-fit animate-rise cursor-pointer items-center gap-3 rounded-md bg-paper px-5 font-semibold text-ink shadow-lg hover:bg-white"
    >
      <KeyCap action="act" className="py-0.5 text-sm" />
      {target.prompt}
    </button>
  )
}
