import React from 'react'
import { twMerge } from 'tailwind-variants'

type LogoProps = {
  className?: string
}

// The "P" hexagon mark next to the name, in the navbar and in SimpleLayout.
// Decorative: the link around it carries the accessible name.
const Logo: React.FC<LogoProps> = ({ className }) => (
  <img
    src="/logo192.png"
    alt=""
    width={192}
    height={192}
    className={twMerge('w-8 h-8', className)}
  />
)

export default Logo
