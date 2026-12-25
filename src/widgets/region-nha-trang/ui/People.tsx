import { Talkers } from '@/features/locals'
import { LAYER } from '@/shared/config/scene'
import { PEOPLE } from '../lib/people'
import { Crowd } from './Crowd'
import { Traffic } from './Traffic'

/** The locals. */
export const People = () => <group name={LAYER.people}><Talkers people={PEOPLE} /><Crowd /><Traffic /></group>
