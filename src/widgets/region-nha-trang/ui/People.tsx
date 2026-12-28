import { Flying, Talkers } from '@/features/locals'
import { LAYER } from '@/shared/config/scene'
import { Birds } from '@/shared/nature/Birds'
import { useQuality } from '@/entities/settings'
import { BIRDS, KITES } from '../lib/crowd'
import { PEOPLE } from '../lib/people'
import { Crowd } from './Crowd'
import { Traffic } from './Traffic'

/** The locals. */
export const People = () => <group name={LAYER.people}><Talkers people={PEOPLE} /><Crowd /><Birds flocks={BIRDS} share={useQuality() === 'low' ? 0.6 : 1} /><Flying spots={KITES} /><Traffic /></group>
