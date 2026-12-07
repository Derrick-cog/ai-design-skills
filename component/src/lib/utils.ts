import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

/**
 * Merge class names, with later Tailwind utilities winning over earlier ones.
 * Lets consumers override any component class via `className` without `!important`.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
