/**
 * Motion of one wheel of the time picker. It owns the position of the wheel, so
 * dragging, scrolling and changes of the value can't move it against each other.
 * Positions are counted in items. A wheel that loops can turn forever.
 */

export const WHEEL_ITEM_HEIGHT = 32
export const WHEEL_HEIGHT = 160
/** Items above and below the center, further ones are behind the cylinder */
const VISIBLE_ITEMS = 4
/** Elements needed to show a wheel, they are reused while it turns */
export const WHEEL_FACES = VISIBLE_ITEMS * 2 + 1

// Angle between two items, and the radius that makes them touch at the center
const ITEM_ANGLE = Math.PI / 8
const RADIUS = WHEEL_ITEM_HEIGHT / ITEM_ANGLE

// Strength of the spring that pulls the wheel to its target, per second
const SPRING = 16
const REST_DISTANCE = 0.002
const REST_SPEED = 0.02
const MAX_FRAME = 0.064

const modulo = (n: number, length: number) => ((n % length) + length) % length

const prefersReducedMotion = () =>
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

export class WheelMotion {
  position = 0
  private target = 0
  private speed = 0
  private frame: number | null = null
  private lastTime: number | null = null
  private faces: HTMLElement[] = []
  private labels: string[] = []
  private loop = false

  /** Set the elements and options. Returns true when the options are new. */
  setup(faces: HTMLElement[], labels: string[], loop: boolean): boolean {
    const isSame =
      this.faces[0] === faces[0] &&
      this.loop === loop &&
      this.labels.length === labels.length &&
      this.labels.every((label, i) => label === labels[i])
    this.faces = faces
    this.labels = labels
    this.loop = loop
    return !isSame
  }

  get isMoving() {
    return this.frame !== null
  }

  /** Item the wheel is at or going to, which can be outside of the options */
  get targetIndex() {
    return this.limit(Math.round(this.target))
  }

  /** Index in the options of an item */
  toOption(index: number) {
    return modulo(index, this.labels.length)
  }

  /** Keep an item inside a wheel that doesn't loop */
  limit(position: number) {
    return this.loop
      ? position
      : Math.min(this.labels.length - 1, Math.max(0, position))
  }

  /** Item of an option that is the closest to where the wheel is going */
  closest(option: number) {
    if (!this.loop) return option
    const count = this.labels.length
    let distance = modulo(option - this.targetIndex, count)
    if (distance > count / 2) distance -= count
    return this.targetIndex + distance
  }

  /** Items between the center and a point, in pixels from the center */
  itemsTo(y: number) {
    const angle = Math.asin(Math.min(1, Math.max(-1, y / RADIUS)))
    return Math.round(angle / ITEM_ANGLE)
  }

  /** Move without an animation */
  jumpTo(position: number) {
    this.stop()
    this.position = position
    this.target = position
    this.paint()
  }

  /** Turn to a position, going on with the current speed or a new one */
  turnTo(target: number, speed = this.speed) {
    if (prefersReducedMotion()) {
      this.jumpTo(target)
      return
    }
    this.target = target
    // Any faster, or away from the target, and the wheel would pass the target
    // and come back
    const limit = SPRING * (target - this.position)
    this.speed =
      limit > 0
        ? Math.min(limit, Math.max(0, speed))
        : Math.max(limit, Math.min(0, speed))
    if (this.frame === null) {
      this.lastTime = null
      this.frame = requestAnimationFrame(this.step)
    }
  }

  stop() {
    if (this.frame !== null) cancelAnimationFrame(this.frame)
    this.frame = null
    this.speed = 0
  }

  private step = (time: number) => {
    const elapsed =
      this.lastTime === null
        ? 1 / 60
        : Math.min(MAX_FRAME, Math.max(0, (time - this.lastTime) / 1000))
    this.lastTime = time

    // Critically damped spring: the fastest way there that never overshoots
    // when it starts at rest
    const distance = this.position - this.target
    const c = this.speed + SPRING * distance
    const decay = Math.exp(-SPRING * elapsed)
    this.position = this.target + (distance + c * elapsed) * decay
    this.speed = (this.speed - SPRING * c * elapsed) * decay

    if (
      Math.abs(this.position - this.target) < REST_DISTANCE &&
      Math.abs(this.speed) < REST_SPEED
    ) {
      this.jumpTo(this.target)
      return
    }
    this.paint()
    this.frame = requestAnimationFrame(this.step)
  }

  /** Bend the items around the cylinder */
  private paint() {
    const center = Math.round(this.position)
    for (let i = center - VISIBLE_ITEMS; i <= center + VISIBLE_ITEMS; i++) {
      // An item keeps its element while it is visible
      const face = this.faces[modulo(i, WHEEL_FACES)]
      if (!face) continue
      const isItem = this.loop || (i >= 0 && i < this.labels.length)
      const label = isItem ? this.labels[this.toOption(i)] : ''
      if (face.textContent !== label) face.textContent = label

      const distance = i - this.position
      face.classList.toggle('time-wheel-face-selected', i === center)
      const angle = distance * ITEM_ANGLE
      const y = RADIUS * Math.sin(angle)
      const dimmed = 1 - 0.5 * Math.min(1, Math.abs(distance))
      face.style.transform = `perspective(400px) translateY(${y.toFixed(2)}px) rotateX(${(-angle).toFixed(4)}rad)`
      face.style.opacity = (Math.max(0, Math.cos(angle)) * dimmed).toFixed(3)
    }
  }
}
