import React from 'react'
import { tv, VariantProps } from 'tailwind-variants'
import { twMerge } from 'tailwind-variants'

const typography = tv({
  base: '',
  variants: {
    variant: {
      h1: 'font-display text-4xl font-bold tracking-tight',
      h2: 'font-display text-3xl font-semibold tracking-tight',
      h3: 'font-display text-2xl font-semibold',
      h4: 'font-display text-xl font-medium',
      p: 'text-base',
      span: 'text-sm',
    },
    bold: {
      true: 'font-bold',
      false: 'font-normal',
    },
    textColor: {
      default: 'text-gray-800 dark:text-gray-300',
      primary: 'text-blue-600',
      secondary: 'text-purple-600',
      success: 'text-green-600',
      error: 'text-red-600',
      white: 'text-white',
      black: 'text-black',
    },
  },
  compoundVariants: [
    {
      // Headings stand out from body text, also in dark mode.
      variant: ['h1', 'h2', 'h3', 'h4'],
      textColor: 'default',
      class: 'text-gray-900 dark:text-gray-100',
    },
  ],
  defaultVariants: {
    variant: 'p',
    bold: false,
    textColor: 'default',
  },
})

type TypographyVariants = VariantProps<typeof typography>

interface TypographyProps
  extends Omit<TypographyVariants, 'color'>, React.HTMLAttributes<HTMLElement> {
  as?: React.ElementType
  children: React.ReactNode
  textColor?: TypographyVariants['textColor']
}

const Typography: React.FC<TypographyProps> = ({
  as,
  variant,
  bold,
  textColor,
  className,
  children,
  ...props
}) => {
  const Component = as || (variant as React.ElementType) || 'p'

  return (
    <Component
      className={twMerge(typography({ variant, bold, textColor }), className)}
      {...props}
    >
      {children}
    </Component>
  )
}

export default Typography
