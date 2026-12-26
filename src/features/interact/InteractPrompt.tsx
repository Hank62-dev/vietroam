import { useTarget, type Action } from '@/entities/interactable'
import { KeyButton } from '@/entities/settings'
import { useShortcut } from '@/shared/lib/use-shortcut'
import { Dock } from '@/shared/ui/dock'

export function InteractPrompt({ onAct }: { onAct: (action: Action) => void }) {
  const target = useTarget((state) => state.target)
  useShortcut('act', () => { if (target) onAct(target.action) }, target !== null)
  if (!target) return null
  return <Dock high><KeyButton onPress={() => onAct(target.action)}>{target.prompt}</KeyButton></Dock>
}
