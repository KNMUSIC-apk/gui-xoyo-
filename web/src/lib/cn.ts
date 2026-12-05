import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

/** Gộp class Tailwind, bỏ xung đột. Dùng trong mọi component UI. */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs))
}
