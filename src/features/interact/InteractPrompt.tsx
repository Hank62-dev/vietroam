import { useTarget, type Action } from '@/entities/interactable'
import { useShortcut } from '@/shared/lib/use-shortcut'

export function InteractPrompt({ onAct }: { onAct: (action: Action) => void }) {
  const target = useTarget((state) => state.target)
  useShortcut('KeyE', () => { if (target) onAct(target.action) }, target !== null)
  if (!target) return null
  return (
    <button
      type="button"
      onClick={() => onAct(target.action)}
      className="absolute bottom-[22%] left-1/2 flex min-h-12 -translate-x-1/2 animate-rise cursor-pointer items-center gap-3 rounded-md bg-paper px-5 font-semibold text-ink shadow-lg hover:bg-white"
    >
      <kbd className="rounded border border-ink/40 px-2 py-0.5 text-sm pointer-coarse:hidden">E</kbd>
      {target.prompt}
    </button>
  )
}
