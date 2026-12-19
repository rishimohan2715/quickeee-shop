import { motion, useMotionValue, useSpring } from 'motion/react'
import type { ButtonHTMLAttributes, PointerEvent, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { SPRING_CONFIG } from '../../lib/motion'
import { tick } from '../../lib/sound'

interface Common {
  variant?: 'solid' | 'ghost'
  size?: 'md' | 'lg'
  block?: boolean
  className?: string
  children: ReactNode
  /** How far the button leans toward the pointer, as a fraction of the offset. */
  pull?: number
}

type AsButton = Common &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className' | 'children'> & { to?: undefined }
type AsLink = Common & { to: string; disabled?: boolean }

type Props = AsButton | AsLink

/** Button that leans toward the cursor on a spring and presses in on tap. */
export function MagneticButton(props: Props) {
  const { variant = 'solid', size = 'md', block, className, children, pull = 0.22 } = props
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const sx = useSpring(x, SPRING_CONFIG)
  const sy = useSpring(y, SPRING_CONFIG)

  const classes = ['btn', `btn--${variant}`, size === 'lg' ? 'btn--lg' : '', block ? 'btn--block' : '', className]
    .filter(Boolean)
    .join(' ')

  const move = (e: PointerEvent<HTMLSpanElement>) => {
    if (e.pointerType !== 'mouse') return
    const r = e.currentTarget.getBoundingClientRect()
    x.set((e.clientX - (r.left + r.width / 2)) * pull)
    y.set((e.clientY - (r.top + r.height / 2)) * pull)
  }
  const leave = () => {
    x.set(0)
    y.set(0)
  }

  let control: ReactNode
  if (props.to !== undefined) {
    control = (
      <Link to={props.to} className={classes} onClick={() => tick('tap')}>
        {children}
      </Link>
    )
  } else {
    const {
      variant: _v, size: _s, block: _b, className: _c, children: _ch, pull: _p, to: _t, onClick, ...rest
    } = props
    control = (
      <button
        {...rest}
        className={classes}
        onClick={(e) => {
          tick('tap')
          onClick?.(e)
        }}
      >
        {children}
      </button>
    )
  }

  const disabled = props.to === undefined && props.disabled
  return (
    <motion.span
      className={`magnetic${block ? ' magnetic--block' : ''}`}
      style={disabled ? undefined : { x: sx, y: sy }}
      whileTap={disabled ? undefined : { scale: 0.97 }}
      transition={{ type: 'spring', stiffness: 320, damping: 32, mass: 0.8 }}
      onPointerMove={disabled ? undefined : move}
      onPointerLeave={leave}
    >
      {control}
    </motion.span>
  )
}
