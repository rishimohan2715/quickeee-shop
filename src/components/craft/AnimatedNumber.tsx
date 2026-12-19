import { animated, useSpring } from '@react-spring/web'
import { formatINR } from '../../lib/money'

/**
 * Rupee amount that rolls to its new value. react-spring is the right tool here: the number can be
 * retargeted mid-flight (quantity tapped twice quickly) and keeps its velocity.
 */
export function AnimatedNumber({ value, prefix = '' }: { value: number; prefix?: string }) {
  const { n } = useSpring({
    n: value,
    from: { n: value },
    config: { tension: 220, friction: 26 },
  })
  return (
    <span className="num">
      <animated.span aria-hidden="true">{n.to((v) => `${prefix}${formatINR(v)}`)}</animated.span>
      <span className="sr-only">{`${prefix}${formatINR(value)}`}</span>
    </span>
  )
}
