import type { Food } from '@/entities/food'
import { useProgress } from '@/entities/progress'
import { t } from '@/shared/i18n'

export function FoodPages({ foods }: { foods: readonly Food[] }) {
  const tasted = useProgress((state) => state.save.tastedFoodIds), known = foods.filter(({ id }) => tasted.includes(id)), missing = foods.length - known.length
  return (
    <div className="flex max-w-prose flex-col gap-5">
      {missing > 0 && <p>{known.length === 0 ? t('Trang này còn thiếu mùi thơm. Ghé một quầy hàng, gọi món, rồi hương vị sẽ tự nằm vào sổ.') : t('Còn {0} món đang đợi bạn nếm. Có quầy chỉ thắp đèn buổi tối.', missing)}</p>}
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
