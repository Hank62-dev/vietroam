import type { Food } from '@/entities/food'
import { useProgress } from '@/entities/progress'
import { t } from '@/shared/i18n'
import { Leaves } from './Leaves'

export function FoodPages({ foods, onTurn }: { foods: readonly Food[]; onTurn: (back: boolean) => void }) {
  const tasted = useProgress((state) => state.save.tastedFoodIds), known = foods.filter(({ id }) => tasted.includes(id)), missing = foods.length - known.length
  return (
    <>
      {missing > 0 && <p className="notebook-line mb-5">{known.length === 0 ? t('Trang này còn thiếu mùi thơm. Ghé một quầy hàng, gọi món, rồi hương vị sẽ tự nằm vào sổ.') : t('Còn {0} món đang đợi bạn nếm. Có quầy chỉ thắp đèn buổi tối.', missing)}</p>}
      <Leaves items={known} perPage={2} className="flex flex-col gap-7" onTurn={onTurn} draw={({ name, description }) => (
        <article>
          <h3 className="font-hand text-xl/[1.9]">{name}</h3>
          <p className="text-pretty">{description}</p>
        </article>
      )} />
    </>
  )
}
