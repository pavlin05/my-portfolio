import React from 'react'
import { cn } from 'cn'

type LogoProps = {
  className?: string
}

// The "P" hexagon mark next to the name, in the navbar and in SimpleLayout.
// Decorative: the link around it carries the accessible name.
const Logo: React.FC<LogoProps> = ({ className }) => (
  <img
    src="/images/logo-64.webp"
    alt=""
    width={64}
    height={64}
    className={cn('w-8 h-8', className)}
  />
)

export default Logo
