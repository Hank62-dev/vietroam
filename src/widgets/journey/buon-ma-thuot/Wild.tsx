import { Fire } from '@/shared/nature/Fire'
import { Spouts } from '@/shared/nature/Spouts'
import { Elephants } from './Elephants'
import { Falls } from './Falls'
import { FIRE, SPRING_AT } from './layout'

export const Wild = () => <><Falls /><Spouts at={SPRING_AT} /><Elephants /><Fire at={FIRE} /></>
