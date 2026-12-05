import { create } from 'zustand'

export type ToastTone = 'default' | 'success' | 'error'

export interface Toast {
  id: string
  message: string
  tone: ToastTone
}

interface ToastState {
  toasts: Toast[]
  push: (message: string, tone?: ToastTone) => void
  dismiss: (id: string) => void
}

let counter = 0

export const useToastStore = create<ToastState>()((set, get) => ({
  toasts: [],

  push: (message, tone = 'default') => {
    counter += 1
    const id = `toast-${counter}`
    set({ toasts: [...get().toasts, { id, message, tone }] })
    setTimeout(() => get().dismiss(id), 3200)
  },

  dismiss: (id) => set({ toasts: get().toasts.filter((t) => t.id !== id) }),
}))
