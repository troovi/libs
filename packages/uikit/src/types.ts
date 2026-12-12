export interface Option<T> {
  title: string
  value: T
  icon?: React.ReactNode
  label?: string
  indicator?: React.ReactNode
  disabled?: boolean
  className?: string
}

export interface DateFormat {
  month: number
  year: number
  day: number
}

export interface TimeFormat {
  hours: number
  minutes: number
}

/**
 * Диапазон дат, концы включительно; однодневный диапазон — `start` и `end` в один день.
 */
export interface DateRange {
  start: Date
  end: Date
}
