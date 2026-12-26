import type { Food } from '@/entities/food'
import { useProgress } from '@/entities/progress'
import { language, t } from '@/shared/i18n'
import { Leaves } from './Leaves'

/** Taken by scripts/photograph-meals.mjs of the dishes as they stand on the tables of the game. */
const PICTURES = Object.fromEntries(Object.entries(import.meta.glob<string>('../assets/meals/*.webp', { eager: true, import: 'default', query: '?url' })).map(([path, url]) => [path.split('/').at(-1)!.slice(0, -5), url]))

function Dish({ food: { id, name, description, parts }, tilt }: { food: Food; tilt: number }) {
  return (
    <article className="flow-root">
      {PICTURES[id] && <div className="notebook-print float-left mt-1 mr-5 mb-2 w-36 sm:w-44" style={{ rotate: `${tilt}deg` }}><img src={PICTURES[id]} alt="" width={384} height={256} loading="lazy" className="aspect-3/2 w-full object-cover" /></div>}
      <h3 className="font-hand text-xl/[1.9]">{name}</h3>
      <p className="text-pretty">{description}</p>
      <p className="notebook-line mt-1 font-hand text-base/[1.9] opacity-80">{parts.map(({ name: part }, i) => (i && language() === 'vi' ? part[0]!.toLowerCase() + part.slice(1) : part)).join(', ')}</p>
    </article>
  )
}

export function FoodPages({ foods, onTurn }: { foods: readonly Food[]; onTurn: (back: boolean) => void }) {
  const tasted = useProgress((state) => state.save.tastedFoodIds), known = foods.filter(({ id }) => tasted.includes(id)), missing = foods.length - known.length
  return (
    <>
      {missing > 0 && <p className="notebook-line mb-5">{known.length === 0 ? t('Trang này còn thiếu mùi thơm. Ghé một quầy hàng, gọi món, rồi hương vị sẽ tự nằm vào sổ.') : t('Còn {0} món đang đợi bạn nếm. Có quầy chỉ thắp đèn buổi tối.', missing)}</p>}
      <Leaves items={known} perPage={2} className="flex flex-col gap-7" onTurn={onTurn} draw={(food) => <Dish key={food.id} food={food} tilt={((food.id.length * 7) % 5) - 2} />} />
    </>
  )
}
