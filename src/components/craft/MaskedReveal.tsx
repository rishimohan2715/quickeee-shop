import { motion } from 'motion/react'
import type { ReactNode } from 'react'
import { SPRING } from '../../lib/motion'

interface Props {
  /** One entry per visual line. Each line rises out from behind its own mask. */
  lines: ReactNode[]
  /** Plain-text version for assistive tech, since the visible lines are split up. */
  label?: string
  as?: 'h1' | 'h2' | 'p'
  className?: string
  delay?: number
}

/** Line-by-line reveal: every line sits in an overflow-hidden box and slides up into view. */
export function MaskedReveal({ lines, label, as: Tag = 'h1', className, delay = 0 }: Props) {
  const text = label ?? lines.filter((l): l is string => typeof l === 'string').join(' ')
  return (
    <Tag className={className} aria-label={text}>
      {lines.map((line, i) => (
        <span className="mask" key={i} aria-hidden="true">
          <motion.span
            className="mask__line"
            initial={{ y: '105%' }}
            animate={{ y: 0 }}
            transition={{ ...SPRING, delay: delay + i * 0.07 }}
          >
            {line}
          </motion.span>
        </span>
      ))}
    </Tag>
  )
}
