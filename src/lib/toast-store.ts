import type { ReactNode } from 'react'

export interface ToastOptions {
  title: ReactNode
  description?: ReactNode
  icon?: ReactNode
  /** Milliseconds before it leaves; Infinity keeps it until dismissed. */
  duration?: number
  action?: { label: ReactNode; altText: string; onClick?: () => void }
}

export interface ToastRecord extends ToastOptions {
  id: string
  open: boolean
}

type Listener = () => void

let records: ToastRecord[] = []
let counter = 0
const listeners = new Set<Listener>()

function emit() {
  for (const listener of listeners) listener()
}

export const toastStore = {
  subscribe(listener: Listener) {
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  },
  getSnapshot() {
    return records
  },
  add(options: ToastOptions) {
    counter += 1
    const id = `lg-toast-${counter}`
    records = [...records, { ...options, id, open: true }]
    emit()
    return id
  },
  dismiss(id?: string) {
    records = records.map((record) =>
      id === undefined || record.id === id ? { ...record, open: false } : record,
    )
    emit()
    // Leave time for the exit animation before the record is dropped.
    setTimeout(() => {
      records = records.filter((record) => record.open)
      emit()
    }, 400)
  },
  clear() {
    records = []
    emit()
  },
}

/** Show a notification banner from anywhere. Render <Toaster /> once near the app root. */
export function toast(options: ToastOptions | string) {
  return toastStore.add(typeof options === 'string' ? { title: options } : options)
}
toast.dismiss = (id?: string) => toastStore.dismiss(id)
