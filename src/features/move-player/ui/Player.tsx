import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { Euler, PerspectiveCamera, Quaternion, Vector3, type Group } from 'three'
import { BOW_SECONDS, outfitOf, Person, type Holding, type Motion } from '@/entities/character'
import { BY_HAND } from '@/entities/food'
import type { CharacterWorld } from '@/entities/physics'
import { bike, bodies, coracle, haltBike, holdBar, obstacles, playerView, SADDLE, settleBike, sway, takeTravel, usePlayerStore, type Seat, type Travel } from '@/entities/player'
import { useProgress } from '@/entities/progress'
import { speech, useSession } from '@/entities/session'
import { LAYER } from '@/shared/config/scene'
import { controls, listen, readMove, takeScroll } from '@/shared/lib/controls'
import { gameClock } from '@/shared/lib/game-clock'
import { PLAYER } from '@/shared/config/player'
import { clamp, easeShare } from '@/shared/lib/math'
import { playEffect } from '@/shared/lib/sound'
import { merge } from '@/shared/lib/mesh-kit'
import type { Vec3 } from '@/shared/lib/world'
import { BRAKES, SUNNY, wing } from '@/shared/nature/models/glider'
import { BOARD, BOARDS, sled } from '@/shared/nature/models/sled'
import { surfaceMaterial } from '@/shared/nature/shaders/surface'
import { fly, startGlide, type Glide } from '../lib/glider'
import { besideBike, rideBike, squeezePast, stepAside } from '../lib/rider'
import { slide, startSlide, type Slide } from '../lib/sled'
import { createSitting, type Pose, type Sitting } from '../lib/sitting'
import { createWalker } from '../lib/walker'

const EYE = 1.5, SEATED_EYE = 1.06, FADE_MS = 350, PITCH = 0.18
const STILL = { x: 0, y: 0, run: false }
const HANDS = { left: new Vector3(), right: new Vector3() }
/** Seconds in which the body gets from one way of moving to another: into the saddle, onto the plank, back on its feet. */
const CHANGE = 0.5
/** The view in degrees, and how much wider it gets on the bike at full speed. */
const VIEW = { still: 50, fast: 9 }
/** Where the hip of someone in a hammock is, above the ground. */
const CLOTH = 0.57
/** Seconds after which the camera on the bike looks ahead again. */
const LOOK_AROUND = 1.6
/** Height of the hips, around which a swimmer turns. */
const HIP = 0.95
/** Metres down to the ground that a flyer wants to know about. */
const DEEP = 90

// Reused every frame. There is only ever one player.
const eye: Vec3 = [0, 0, 0], back: Vec3 = [0, 0, 0], target = new Vector3(), place = new Vector3(), pair = new Vector3(), aside = new Vector3(), tilt = new Euler(0, 0, 0, 'YXZ'), attitude = new Quaternion(), offset = new Vector3(), reclined = new Quaternion(), level = new Quaternion(), upright = new Vector3(0, 1, 0), along = new Vector3(0, 0, 1)

interface State {
  walker: ReturnType<typeof createWalker>
  /** Wanted distance of the camera: on foot, and in a vehicle, where 0 looks out through one's own eyes. */
  reach: number
  cabinReach: number
  distance: number
  facing: number
  smoothY: number
  /** 0 behind the player, 1 beside the two people who talk. */
  company: number
  aboard: boolean
  /** The yaw of the seat in the last frame. */
  turned: number
  sitting: Sitting | null
  /** Height of the eye above the feet, and the wish to look from where the seat asks for it. */
  eye: number
  /** 1 while a panel at the edge of the screen asks for room. */
  aside: number
  view: Seat['view'] | null
  /** The yaw that the camera was given last, and how long ago the player turned it. */
  yaw: number
  untouched: number
  /** In the water: 0 upright, 1 stretched out; and how steeply down. */
  prone: number
  slant: number
  stroke: number
  lift: number
  /** On the bike in the last frame. */
  mounted: boolean
  /** 0 on the edge of the hammock, 1 stretched out in it, and the seconds since sitting down. */
  lying: number
  rested: number
  /** The flight under the paraglider. */
  glide: Glide | null
  /** The way down a dune. */
  slide: Slide | null
  /** Way of the boat through the water. */
  drift: { x: number; z: number }
  /** How the body moved in the last frame, where it was, and what is left of the way from there: 1 down to 0. */
  way: string
  body: { at: Vector3; turn: Quaternion }
  change: { at: Vector3; turn: Quaternion; left: number }
  zoom: number
}

interface Props {
  world: CharacterWorld
  spawn: Travel
  /** Feet of the person the player is talking to. */
  partner: Vec3 | null
  /** Out at sea, where someone has to come and help. */
  lost?: (x: number, y: number, z: number) => boolean
  /** Where to bring them when they came from no safe place. */
  refuge?: (x: number, y: number, z: number) => Travel
  /** Height of the waves in the open. */
  swell?: (x: number, z: number, time: number) => number
}

export function Player({ world, spawn, partner, lost, refuge, swell }: Props) {
  const canvas = useThree((state) => state.gl.domElement), short = useThree((state) => state.size.height < 500)
  const game = useRef<State>(null), avatar = useRef<Group>(null), canopy = useRef<Group>(null), sail = useMemo(() => merge(wing(SUNNY)), []), board = useRef<Group>(null), plastic = useMemo(() => merge(sled(BOARDS[0])), []), motion = useRef<Motion>({ speed: 0, grounded: true })

  useEffect(() => {
    controls.yaw = spawn.yaw
    controls.pitch = PITCH
    return listen(canvas)
  }, [canvas, spawn])

  useEffect(() => {
    usePlayerStore.setState({ present: true })
    return () => usePlayerStore.setState({ present: false })
  }, [])

  useFrame(({ camera }, delta) => {
    game.current ??= { walker: createWalker(world, spawn.position), reach: 5, cabinReach: 0, distance: 1, facing: spawn.yaw, smoothY: spawn.position[1], company: 0, aboard: false, turned: 0, sitting: null, eye: EYE, aside: 0, view: null, yaw: spawn.yaw, untouched: 0, prone: 0, slant: 0, stroke: 0, lift: 0, mounted: false, glide: null, slide: null, lying: 0, rested: 0, drift: { x: 0, z: 0 }, way: '', body: { at: new Vector3(), turn: new Quaternion() }, change: { at: new Vector3(), turn: new Quaternion(), left: 0 }, zoom: 0 }
    const state = game.current, { walker } = state, { mode } = useSession.getState()

    const travel = takeTravel()
    if (travel) {
      playerView.carrier = playerView.seat = null
      playerView.riding = playerView.rowing = false
      playerView.deed = playerView.gliding = playerView.sledding = null
      state.sitting = null
      walker.placeAt(travel.position)
      controls.yaw = state.facing = travel.yaw
      controls.pitch = travel.pitch ?? PITCH
      state.smoothY = travel.position[1]
      state.cabinReach = 0
    }
    const { carrier } = playerView
    const perch = carrier ? playerView.perch : null
    if (carrier && !state.aboard) {
      controls.pitch = 0.04                                         // out of the window, not at the floor
      state.cabinReach = perch?.reach ?? 0
      if (perch) { controls.yaw = perch.yaw; state.turned = perch.yaw }
    }
    if (perch) {
      // The view turns along with the seat.
      const turn = perch.yaw - state.turned
      controls.yaw += Math.atan2(Math.sin(turn), Math.cos(turn))
      state.turned = perch.yaw
    }
    state.aboard = carrier !== null

    const rescued = usePlayerStore.getState().rescued
    if (walker.swimming && lost?.(...walker.feet) && !rescued) {
      usePlayerStore.setState({ rescued: true })
      playEffect('step-water')
      setTimeout(() => {
        walker.placeAt(lost(...walker.safe) && refuge ? refuge(...walker.safe).position : walker.safe)
        state.smoothY = walker.safe[1]
        usePlayerStore.setState({ rescued: false })
      }, FADE_MS)
    }

    // In photo mode the clock stands still, and so does the player; talking or reading only takes the hands off the controls.
    const { riding } = playerView, walking = mode === 'walk' && !carrier, move = walking && !playerView.deed ? readMove() : STILL, sin = Math.sin(controls.yaw), cos = Math.cos(controls.yaw)
    const x = move.x * cos - move.y * sin, z = -move.x * sin - move.y * cos

    // Sitting lasts until the player walks off, or has something else to do.
    if (playerView.seat && ((walking && !state.view && (Math.hypot(move.x, move.y) > 0.2 || controls.jump)) || mode === 'talking' || carrier || rescued)) playerView.seat = null
    if (playerView.seat && !state.sitting) {
      state.sitting = createSitting(playerView.seat, walker.feet, state.facing)
      state.view = playerView.seat.view
      motion.current.pack = new Vector3(...playerView.seat.pack)
    }
    const seated = state.sitting
    let pose: Pose | null = null
    if (seated) {
      if (!playerView.seat && state.lying < 0.03) seated.rise()
      pose = seated.step(gameClock.delta)
      if (seated.done) {
        walker.placeAt(seated.entry)
        state.sitting = pose = state.view = null
      }
    }
    motion.current.act = pose?.seated ? (playerView.seat?.mealId ? (mode === 'tasting' ? 'eat' : 'table') : 'look') : null
    // Down on the edge first, then the legs come up and the back goes down; and the other way round.
    state.rested = pose?.seated ? state.rested + gameClock.delta : 0
    state.lying = pose ? clamp(state.lying + ((playerView.seat?.lie && state.rested > 0.9 ? 1 : -1) * gameClock.delta) / 1.3, 0, 1) : 0
    if (state.lying > 0.25) motion.current.act = 'lie'
    sway.angle += ((state.lying > 0 ? 0.075 * Math.sin(gameClock.elapsed * 1.55) * state.lying : 0) - sway.angle) * easeShare(3, gameClock.delta)
    // In a conversation the hands speak too: a bow first, then talking or listening.
    if (mode === 'talking' && !pose && !riding && !carrier) {
      motion.current.beat = gameClock.elapsed - speech.since
      motion.current.act = speech.first && motion.current.beat < BOW_SECONDS ? 'bow' : speech.who === 'me' ? 'tell' : 'listen'
    }
    if (playerView.gliding && (riding || carrier || pose || rescued)) playerView.gliding = null
    if (playerView.sledding && (riding || carrier || pose || rescued)) playerView.sledding = null
    const { gliding, sledding } = playerView
    motion.current.byHand = BY_HAND.has(playerView.seat?.mealId ?? '')
    const { deed } = playerView
    motion.current.holding = playerView.load && !riding && !carrier && !pose && !walker.swimming ? (playerView.load as Holding) : null
    if (deed && (riding || carrier || pose || walker.swimming)) playerView.deed = null
    else if (deed) {
      deed.spent += gameClock.delta
      motion.current.act = deed.act
      motion.current.beat = deed.beat ?? deed.spent
      motion.current.holding = deed.holding as Holding | null
      motion.current.angling = deed.angling
      motion.current.strain = deed.strain
      if (deed.spent >= deed.seconds) { playerView.deed = null; deed.onDone() }
    }
    if (riding) {
      if (!rescued) rideBike(world, bike, { throttle: move.y, steer: move.x, fast: move.run }, obstacles, gameClock.delta)
      for (const i of [0, 1, 2] as const) walker.feet[i] = walker.safe[i] = bike.position[i]
      motion.current.act = 'ride'
      holdBar(bike.steer, HANDS)
      motion.current.hands = HANDS
      motion.current.ride = { lean: bike.lean, steer: bike.steer, push: bike.nod, foot: bike.foot }
      state.mounted = true
    } else {
      motion.current.hands = perch?.hands
      if (perch) motion.current.act = perch.act
      if (state.mounted) {
        // Off the bike, unless the player has just been taken somewhere else.
        state.mounted = false
        if (!travel) walker.placeAt(besideBike(world, bike))
        haltBike()
      }
      settleBike(world.lift(bike.position), gameClock.delta)
      if (gliding) {
        // W dives, S brakes, A and D lean into a turn.
        const flight = (state.glide ??= startGlide(walker.feet, gliding.yaw)), end = fly(world, flight, { steer: move.x, push: move.y }, gameClock.delta), ground = world.floor(walker.feet[0], walker.feet[1], walker.feet[2], DEEP)
        gliding.high = walker.feet[1] - Math.max(ground ?? walker.feet[1] - DEEP, 0)
        gliding.far = flight.far
        motion.current.act = 'ride'
        motion.current.ride = undefined
        HANDS.left.set(-BRAKES.x, BRAKES.y - Math.max(-flight.bank, 0) * 0.55 - Math.max(-move.y, 0) * 0.3, BRAKES.z)
        HANDS.right.set(BRAKES.x, BRAKES.y - Math.max(flight.bank, 0) * 0.55 - Math.max(-move.y, 0) * 0.3, BRAKES.z)
        motion.current.hands = HANDS
        state.facing = flight.yaw
        if (end) {
          playerView.gliding = null
          if (end === 'land') walker.placeAt([...walker.feet])
          else playEffect('step-water')
        }
      } else if (sledding) {
        // Squats on the board and holds on to its string.
        const run = (state.slide ??= startSlide(walker.feet, sledding.yaw)), end = slide(world, run, { steer: move.x, push: move.y }, gameClock.delta)
        sledding.speed = run.speed
        sledding.far = run.far
        motion.current.act = 'crouch'
        motion.current.holding = null
        HANDS.left.set(-0.05, 0.58, -0.33)
        HANDS.right.set(0.05, 0.58, -0.33)
        motion.current.hands = HANDS
        state.facing = run.yaw
        if (end) {
          playerView.sledding = null
          walker.placeAt([...walker.feet])
          if (end === 'water') playEffect('step-water')
        }
      } else if (!rescued && !carrier && !pose) {
        state.glide = state.slide = null
        if (playerView.rowing) {
          // The boat goes where its nose points, comes round slowly, runs with every stroke and glides on after the last one.
          const wish = Math.hypot(x, z), nose = { x: -Math.sin(state.facing), z: -Math.cos(state.facing) }, ahead = wish > 0.05 ? Math.max((x * nose.x + z * nose.z) / wish, 0) * wish : 0, pull = 1.5 * (0.62 + 0.6 * Math.abs(Math.sin(state.stroke * Math.PI * 2)))
          for (const axis of ['x', 'z'] as const) state.drift[axis] += (nose[axis] * ahead * pull - state.drift[axis]) * easeShare(1.5, gameClock.delta)
        } else state.drift.x = state.drift.z = 0
        const push = !walker.swimming && move.run && gameClock.elapsed < playerView.freshUntil ? 1.22 : 1
        walker.step({ x: playerView.rowing ? state.drift.x : x * push, z: playerView.rowing ? state.drift.z : z * push, run: move.run, jump: walking && controls.jump, dive: walking && !playerView.rowing && controls.held.has('dive'), rise: walking && controls.held.has('jump') }, gameClock.delta)
        if (obstacles.length > 0) stepAside(world, walker.feet, obstacles)
        if (bodies.length > 0 && !walker.swimming) squeezePast(world, walker.feet, bodies, gameClock.delta)
        // A step closer or back, until the hands reach what there is to do.
        const work = playerView.deed?.at
        if (work) {
          const dx = work.x - walker.feet[0], dz = work.z - walker.feet[2], away = Math.hypot(dx, dz) || 1, step = clamp(away - work.reach, -1.4 * gameClock.delta, 1.4 * gameClock.delta)
          if (Math.abs(step) > 0.002) world.move(walker.feet, [(dx / away) * step, 0, (dz / away) * step])
        }
      }
    }
    // Whatever moves reports again until the next frame.
    obstacles.length = bodies.length = 0
    const swimming = !carrier && !pose && !riding && !playerView.gliding && !playerView.sledding && walker.swimming, under = swimming && walker.feet[1] < -PLAYER.floatDepth - 0.5
    // Back in shallow water the boat stays behind.
    if (!swimming) playerView.rowing = false
    const { rowing } = playerView
    playerView.swim = swimming && !rowing ? { breath: walker.breath, under } : null
    const known = usePlayerStore.getState(), edge = !carrier && world.atEdge(walker.feet[0], walker.feet[2])
    if (known.edge !== edge) usePlayerStore.setState({ edge })
    const aloft = playerView.gliding !== null, flight = aloft ? state.glide : null, ride = playerView.sledding ? state.slide : null
    if (known.swimming !== (swimming && !rowing) || known.riding !== riding || known.rowing !== rowing || known.gliding !== aloft || known.sledding !== (ride !== null)) usePlayerStore.setState({ swimming: swimming && !rowing, riding, rowing, gliding: aloft, sledding: ride !== null })
    if (rowing) {
      const before = Math.floor(state.stroke), pace = walker.speed
      state.stroke += gameClock.delta * (Math.hypot(x, z) > 0.1 ? 0.62 : 0.05 + pace * 0.16)
      state.prone = state.slant = 0
      motion.current.act = 'row'
      motion.current.holding = 'paddle'
      motion.current.stroke = state.stroke
      if (pace > 0.35 && Math.floor(state.stroke) !== before) playEffect('step-water')
    } else if (swimming) {
      const pace = Math.hypot(walker.speed, walker.climb), moving = pace > 0.35, before = Math.floor(state.stroke)
      state.stroke += gameClock.delta * (moving ? (move.run ? 0.95 : 0.55) : 0.5)
      state.prone += ((moving ? 1 : 0) - state.prone) * easeShare(3, gameClock.delta)
      state.slant += (Math.atan2(walker.climb, Math.max(walker.speed, 0.5)) * (under || walker.climb < -0.4 ? 0.8 : 0) - state.slant) * easeShare(3, gameClock.delta)
      motion.current.act = moving ? 'swim' : 'tread'
      motion.current.stroke = state.stroke
      motion.current.crawl = (motion.current.crawl ?? 0) + ((move.run && !under ? 1 : 0) - (motion.current.crawl ?? 0)) * easeShare(3, gameClock.delta)
      if (moving && !under && Math.floor(state.stroke) !== before) playEffect('step-water')
    } else state.prone = state.slant = 0
    if (mode !== 'photo') controls.jump = false

    const [px, feet, pz] = carrier ? carrier.toArray() : pose ? pose.position : walker.feet
    const py = carrier || pose || swimming || aloft || (!walker.grounded && !riding) ? feet : feet + world.lift([px, feet, pz])
    playerView.position.set(px, py, pz)
    playerView.safe = walker.safe
    motion.current.speed = carrier || riding || swimming || aloft ? 0 : pose ? pose.speed : walker.speed
    motion.current.grounded = carrier !== null || pose !== null || swimming || riding || aloft || walker.grounded
    playerView.grounded = motion.current.grounded && !aloft
    // Steps lift the feet at once; the eye follows a little later so that stairs do not shake the picture.
    state.smoothY = carrier ? py : state.smoothY + (py - state.smoothY) * easeShare(riding ? 11 : walker.grounded ? 14 : 40, delta)

    if (avatar.current) {
      const towards = partner ? [partner[0] - px, partner[2] - pz] : playerView.deed?.at ? [playerView.deed.at.x - px, playerView.deed.at.z - pz] : [x, z]
      if (pose) state.facing = pose.yaw
      else if (perch) state.facing = perch.yaw
      else if (riding) state.facing = bike.yaw
      else if (flight) state.facing = flight.yaw
      else if (ride) state.facing = ride.yaw
      else if (Math.hypot(towards[0]!, towards[1]!) > 0.1) {
        const turn = Math.atan2(-towards[0]!, -towards[1]!) - state.facing
        state.facing += Math.atan2(Math.sin(turn), Math.cos(turn)) * easeShare(rowing ? 1.9 : 12, delta)
      }
      if (riding) {
        attitude.setFromEuler(tilt.set(bike.pitch + bike.nod, bike.yaw, bike.lean))
        avatar.current.position.set(...SADDLE).applyQuaternion(attitude).add(offset.set(px, state.smoothY, pz))
        bike.lift = state.smoothY - feet                                // the bike goes over kerbs as softly as its rider
      } else if (flight) {
        // Swings out under the wing in a turn, and forward or back when it slows down or dives.
        attitude.setFromEuler(tilt.set(clamp((8.6 - flight.speed) * 0.035, -0.2, 0.14), state.facing, -flight.bank))
        avatar.current.position.set(px, state.smoothY, pz)
      } else if (ride) {
        attitude.setFromEuler(tilt.set(ride.slope, state.facing, -ride.bank))
        avatar.current.position.set(px, state.smoothY, pz).add(offset.set(0, BOARD.seat, 0.08).applyQuaternion(attitude))
      } else if (rowing) {
        // Sits on the plank; the boat follows the waves, and its owner the boat.
        const at = (dx: number, dz: number) => swell?.(px + dx, pz + dz, gameClock.elapsed) ?? 0, high = (at(0.8, 0) + at(-0.8, 0) + at(0, 0.8) + at(0, -0.8)) / 4
        coracle.position.set(px, high, pz)
        coracle.yaw = state.facing
        attitude.setFromEuler(tilt.set(Math.atan2(at(-sin * 0.8, -cos * 0.8) - at(sin * 0.8, cos * 0.8), 1.6) * 0.7, state.facing, 0))
        avatar.current.position.set(0, -0.2, 0.1).applyQuaternion(attitude).add(offset.set(px, high, pz))
      } else if (swimming) {
        // Stretched out at the surface, upright on the spot, head down on the way to the bottom.
        attitude.setFromEuler(tilt.set(-0.16 - state.prone * (1.28 - state.slant), state.facing, 0))
        const lift = under ? 0 : (swell?.(px, pz, gameClock.elapsed) ?? 0)
        state.lift += (lift - state.lift) * easeShare(9, gameClock.delta)
        avatar.current.position.set(px, state.smoothY + HIP + state.prone * 0.36 + state.lift, pz).sub(offset.set(0, HIP, 0).applyQuaternion(attitude))
      } else {
        attitude.setFromEuler(tilt.set(0, state.facing, 0))
        avatar.current.position.set(px, state.smoothY, pz)
      }
      if (pose && state.lying > 0) {
        // On the back, along the cloth, and to and fro with it.
        const soft = state.lying * state.lying * (3 - 2 * state.lying), across = state.facing + Math.PI / 2, pivot = pose.position[1] + sway.high
        reclined.setFromEuler(tilt.set(Math.PI / 2, across, 0))
        place.set(0, HIP, 0).applyQuaternion(reclined)
        offset.set(pose.position[0], pose.position[1] + CLOTH, pose.position[2]).sub(place)
        avatar.current.position.lerp(offset, soft)
        attitude.slerp(reclined, soft)
        level.setFromAxisAngle(along.set(Math.cos(state.facing), 0, -Math.sin(state.facing)), sway.angle * soft)
        avatar.current.position.sub(offset.set(pose.position[0], pivot, pose.position[2])).applyQuaternion(level).add(offset)
        attitude.premultiply(level)
        // The backpack stays on the ground.
        const [bx, by, bz] = playerView.seat?.pack ?? [1.1, 0, 0.5]
        reclined.copy(attitude).invert()
        level.setFromAxisAngle(upright, state.facing)
        motion.current.pack!.set(bx, by, bz).applyQuaternion(level).add(offset.set(px, py, pz)).sub(avatar.current.position).applyQuaternion(reclined)
        motion.current.packTurn = reclined.clone().multiply(level)
      } else motion.current.packTurn = undefined
      const way = carrier ? 'carried' : flight ? 'wing' : ride ? 'sled' : riding ? 'bike' : rowing ? 'boat' : 'feet', { body, change } = state
      if (way !== state.way) {
        // Not in one jump: what is still missing melts away.
        change.left = !travel && !carrier && state.way !== '' && state.way !== 'carried' && body.at.distanceTo(avatar.current.position) < 2.5 ? 1 : 0
        change.at.copy(body.at).sub(avatar.current.position)
        change.turn.copy(attitude).invert().premultiply(body.turn)
        state.way = way
      }
      if (change.left > 0) {
        change.left = Math.max(change.left - delta / CHANGE, 0)
        const soft = change.left * change.left * (3 - 2 * change.left)
        avatar.current.position.addScaledVector(change.at, soft)
        avatar.current.position.y += 0.16 * Math.sin(change.left * Math.PI)
        attitude.premultiply(reclined.identity().slerp(change.turn, soft))
      }
      body.at.copy(avatar.current.position)
      body.turn.copy(attitude)
      avatar.current.quaternion.copy(attitude)
      if (board.current) {
        board.current.visible = ride !== null
        if (ride) { board.current.position.set(px, state.smoothY, pz); board.current.quaternion.copy(attitude) }
      }
      if (canopy.current) {
        // The wing fills from the middle outwards.
        canopy.current.visible = flight !== null
        if (flight) { canopy.current.position.copy(avatar.current.position); canopy.current.quaternion.copy(attitude); canopy.current.scale.set(0.25 + 0.75 * flight.open, 0.55 + 0.45 * flight.open, 1) }
      }
    }
    playerView.facing = state.facing
    if (mode === 'photo') return                                    // the photo camera has taken over

    const zoom = takeScroll()
    if (state.view) {
      // The camera swings to a good place once, and then belongs to the player again.
      const turn = state.view.yaw - controls.yaw, off = Math.atan2(Math.sin(turn), Math.cos(turn)), share = easeShare(2.4, delta)
      controls.yaw += off * share
      controls.pitch += (state.view.pitch - controls.pitch) * share
      state.reach += (state.view.reach - state.reach) * share
      if (pose?.seated && Math.abs(off) < 0.03) state.view = null
    }
    if ((riding || flight || ride) && Math.abs(controls.yaw - state.yaw) < 0.0005) state.untouched += delta
    else state.untouched = 0
    if (riding && state.untouched > LOOK_AROUND && Math.abs(bike.speed) > 0.8) {
      // Behind the bike again, faster the faster it goes.
      const turn = bike.yaw - controls.yaw
      controls.yaw += Math.atan2(Math.sin(turn), Math.cos(turn)) * easeShare(1 + Math.abs(bike.speed) * 0.22, delta)
    }
    if ((flight || ride) && state.untouched > LOOK_AROUND * 0.6) {
      const turn = (flight ?? ride)!.yaw - controls.yaw
      controls.yaw += Math.atan2(Math.sin(turn), Math.cos(turn)) * easeShare(1.7, delta)
    }
    state.yaw = controls.yaw
    state.eye += ((perch ? perch.eye : pose?.seated ? SEATED_EYE : rowing ? PLAYER.floatDepth + 1.15 : swimming ? (under ? 1.15 : PLAYER.floatDepth + 0.42) : riding ? 1.42 : ride ? 1.1 : flight ? 2.4 : EYE) - state.eye) * easeShare(4, delta)
    if (carrier) state.cabinReach = zoom > 0 && state.cabinReach < 2.5 ? 6 : state.cabinReach < 5 && zoom < 0 ? 0 : clamp(state.cabinReach * Math.exp(zoom * 0.001), 0, 14)
    else state.reach = clamp(state.reach * Math.exp(zoom * 0.001), 2.2, 10)
    const flat = Math.cos(controls.pitch)
    eye[0] = px; eye[1] = state.smoothY + state.eye; eye[2] = pz
    back[0] = sin * flat; back[1] = Math.sin(controls.pitch); back[2] = cos * flat
    // Someone who sits has the back of a bench right behind the eyes, so the way is measured from above it.
    const clear = perch ? state.cabinReach : world.clearDistance(pose ? [px, state.smoothY + EYE, pz] : eye, back, carrier ? state.cabinReach : riding ? state.reach + 0.6 + Math.abs(bike.speed) * 0.09 : flight ? state.reach + 6 * flight.open : state.reach)
    // In at once when something is in the way, out again gently.
    state.distance = clear < state.distance ? clear : state.distance + (clear - state.distance) * easeShare(5, delta)
    if (avatar.current) avatar.current.visible = state.distance > 1
    place.set(eye[0] + back[0] * state.distance, under ? Math.min(eye[1] + back[1] * state.distance, -0.35) : Math.max(eye[1] + back[1] * state.distance, 0.45), eye[2] + back[2] * state.distance)
    target.set(eye[0] - back[0], eye[1] - back[1], eye[2] - back[2])

    state.aside += ((pose && mode !== 'walk' ? 1 : 0) - state.aside) * easeShare(3, delta)
    if (state.aside > 0.002) {
      // Room for the panel: at the right of a wide screen, at the bottom of a narrow one.
      const wide = camera instanceof PerspectiveCamera && camera.aspect > 1.3, shift = wide ? state.aside * state.distance * 0.34 : 0
      place.x += cos * shift; place.z -= sin * shift
      target.x += cos * shift; target.z -= sin * shift
      if (!wide) target.y -= state.aside * 0.36
    }

    state.company += ((partner ? 1 : 0) - state.company) * easeShare(5, delta)
    if (partner) {
      // Both people from the side, a little behind the player, and high enough in the picture to clear the words below.
      const dx = partner[0] - px, dz = partner[2] - pz, apart = Math.hypot(dx, dz) || 1, far = camera instanceof PerspectiveCamera && camera.aspect < 1 ? 5.4 : 3.3
      const side = back[0] * dz - back[2] * dx > 0 ? 1 : -1
      pair.set((px + partner[0]) / 2, state.smoothY + (short ? 0.45 : 0.95), (pz + partner[2]) / 2)
      aside.set((-dx * 0.62 + side * dz * 0.78) / apart, 0.2, (-dz * 0.62 - side * dx * 0.78) / apart).normalize()
      aside.multiplyScalar(world.clearDistance([pair.x, state.smoothY + EYE, pair.z], aside.toArray(), far)).add(pair)
      aside.y += state.smoothY + EYE - pair.y
    }
    if (state.company > 0.002) {
      place.lerp(aside, state.company)
      target.lerp(pair, state.company)
    }
    camera.position.copy(place)
    camera.lookAt(target)
    // On the bike the picture opens with the speed and leans a little into the turn.
    state.zoom += ((riding ? Math.min(Math.abs(bike.speed) / 17, 1) : flight ? Math.min(flight.speed / 13.5, 1) : ride ? Math.min(ride.speed / 13, 1) : 0) - state.zoom) * easeShare(1.8, delta)
    camera.rotateZ(state.zoom * (flight ? -flight.bank * 0.3 : ride ? -ride.bank * 0.2 : bike.lean * 0.16))
    const view = VIEW.still + VIEW.fast * state.zoom
    if (camera instanceof PerspectiveCamera && Math.abs(camera.fov - view) > 0.02) { camera.fov = view; camera.updateProjectionMatrix() }
  }, -50)

  const outfit = useProgress(({ save }) => save.outfit)
  return (
    <>
      <Person alone ref={avatar} name={LAYER.avatar} look={outfitOf(outfit).look} motion={motion} />
      <group ref={board} visible={false}><mesh geometry={plastic} material={surfaceMaterial} castShadow /></group>
      <group ref={canopy} visible={false}><mesh geometry={sail} material={surfaceMaterial} castShadow /></group>
    </>
  )
}
