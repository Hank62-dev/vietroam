import { Matrix4, Vector3 } from 'three'

/** The front of a motorbike turns around a pole that leans back: through the middle of the front wheel and between the grips. */
const WHEEL = new Vector3(0, 0.285, -0.63), POLE = new Vector3(0, 0.715, 0.33).normalize()
const there = new Matrix4().makeTranslation(WHEEL.x, WHEEL.y, WHEEL.z), back = new Matrix4().makeTranslation(-WHEEL.x, -WHEEL.y, -WHEEL.z), turn = new Matrix4()

/** What the fork, the lamp and the grips do when the bar is turned by `angle` to the left, seen from the ground between the wheels. */
export const steering = (angle: number, out: Matrix4) => out.copy(there).multiply(turn.makeRotationAxis(POLE, angle)).multiply(back)
