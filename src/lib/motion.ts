/** One spring for everything that moves. Values from the design brief. */
export const SPRING = { type: 'spring', stiffness: 320, damping: 32, mass: 0.8 } as const

/** Same spring as raw numbers, for useSpring() on motion values. */
export const SPRING_CONFIG = { stiffness: 320, damping: 32, mass: 0.8 } as const
