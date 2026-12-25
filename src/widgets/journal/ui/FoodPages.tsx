import type { Food } from '@/entities/food'
import { useProgress } from '@/entities/progress'

export function FoodPages({ foods }: { foods: readonly Food[] }) {
  const tasted = useProgress((state) => state.save.tastedFoodIds), known = foods.filter(({ id }) => tasted.includes(id)), missing = foods.length - known.length
  return (
    <div className="flex max-w-prose flex-col gap-5">
      {missing > 0 && <p>{known.length === 0 ? 'Ghé một quầy hàng và gọi món để ghi vào sổ.' : `Còn ${missing} món chưa thử. Có quầy chỉ mở buổi tối.`}</p>}
      <ul className="flex flex-col gap-5">
        {known.map(({ id, name, description }) => (
          <li key={id} className="border-b border-ink/15 pb-5">
            <h3 className="font-hand text-xl/[1.9]">{name}</h3>
            <p className="text-pretty">{description}</p>
          </li>
        ))}
      </ul>
    </div>
  )
}
