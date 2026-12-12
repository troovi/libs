import { CalendarProps } from '../Calendar/Calendar'
import { useCallback, useMemo } from 'react'
import { formatTime, getNum } from '@companix/utils-js'
import type { DateRange } from '../types'

export const isSameDate = (d1: Date, d2: Date): boolean => {
  return (
    d1.getDate() === d2.getDate() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getFullYear() === d2.getFullYear()
  )
}

export const MONDAY = 1

/**
 * Возвращает дату начала недели
 */
export const startOfWeek = (date: Date, { weekStartsOn = MONDAY }): Date => {
  const result = new Date(date)
  const day = result.getDay()
  const diff = (day < weekStartsOn ? 7 : 0) + day - weekStartsOn

  result.setDate(result.getDate() - diff)
  result.setHours(0, 0, 0, 0)
  return result
}

/**
 * Возвращает дату конца недели
 */
export const endOfWeek = (date: Date, { weekStartsOn = MONDAY }): Date => {
  const result = new Date(date)
  const day = result.getDay()
  const diff = (day < weekStartsOn ? -7 : 0) + 6 - (day - weekStartsOn)

  result.setDate(result.getDate() + diff)
  result.setHours(23, 59, 59, 999)
  return result
}

/**
 * Возвращает дату начала дня
 */
export const startOfDay = (date: Date): Date => {
  const result = new Date(date)
  result.setHours(0, 0, 0, 0)
  return result
}

/**
 * Возвращает дату конца дня
 */
export const endOfDay = (date: Date): Date => {
  const result = new Date(date)
  result.setHours(23, 59, 59, 999)
  return result
}

/**
 * День попадает в диапазон: концы включительно, время дат не учитывается.
 */
export const isDayInRange = (day: Date, range: DateRange) => {
  return startOfDay(range.start) <= day && day <= endOfDay(range.end)
}

/**
 * Текст поля даты `дд-мм-гггг` и обратно: дата — полночь по местному времени, несуществующая дата (`31-02-2026`)
 * и недобранный текст — `null`.
 */
export const dateInput = {
  char: '-',
  toString: (value: Date | null): string => {
    if (value) {
      const day = formatTime(value.getDate())
      const month = formatTime(value.getMonth() + 1)
      const year = value.getFullYear()

      return [day, month, year].join(dateInput.char)
    }

    return ''
  },
  toValue: (input: string): Date | null => {
    const values = input.split(dateInput.char)

    if (values.length === 3) {
      const [day, month, year] = [getNum(values[0]), getNum(values[1]), getNum(values[2])]

      if (day && month && year) {
        const date = new Date(year, month - 1, day)

        if (date.getFullYear() === year && date.getDate() === day && date.getMonth() === month - 1) {
          return date
        }
      }
    }

    return null
  }
}

/**
 * Диапазон между двумя днями в порядке дат: второй выбранный день может быть раньше первого.
 */
export const rangeBetween = (day: Date, otherDay: Date) => {
  return day <= otherDay ? { start: day, end: otherDay } : { start: otherDay, end: day }
}

/**
 * Позволяет определить удовлетворяет ли исходная дата заданным ограничения `min` и/или `max`
 */
export function isDayMinMaxRestricted(
  day: Date,
  options: { min?: Date; max?: Date; withTime?: boolean } = {}
): boolean {
  const { min, max, withTime = false } = options

  if (!withTime && ((min && isSameDate(day, min)) || (max && isSameDate(day, max)))) {
    return false
  }

  return Boolean((min && day < min) || (max && day > max))
}

export const addMonths = (date: Date, amount: number): Date => {
  const result = new Date(date)

  if (!amount) {
    return result
  }

  const dayOfMonth = result.getDate()

  const endOfDesiredMonth = new Date(date)
  endOfDesiredMonth.setMonth(result.getMonth() + amount + 1, 0) // Конец месяца
  const daysInMonth = endOfDesiredMonth.getDate()
  if (dayOfMonth >= daysInMonth) {
    // Если мы уже находимся в конце месяца, то это нужная дата
    return endOfDesiredMonth
  }

  result.setFullYear(endOfDesiredMonth.getFullYear(), endOfDesiredMonth.getMonth(), dayOfMonth)
  return result
}

export const subMonths = (date: Date, amount: number): Date => {
  return addMonths(date, -amount)
}

// set

const getDaysInMonth = (date: Date): number => {
  const result = new Date(date)
  const lastDayOfMonth = new Date(result)
  lastDayOfMonth.setFullYear(result.getFullYear(), result.getMonth() + 1, 0)
  lastDayOfMonth.setHours(0, 0, 0, 0)
  return lastDayOfMonth.getDate()
}

export const setYear = (date: Date, year: number): Date => {
  const result = new Date(date)
  result.setFullYear(year)
  return result
}

export const setMonth = (date: Date, month: number): Date => {
  const result = new Date(date)
  const year = result.getFullYear()
  const day = result.getDate()

  const midMonth = new Date(date)
  midMonth.setFullYear(year, month, 15)
  midMonth.setHours(0, 0, 0, 0)
  const daysInMonth = getDaysInMonth(midMonth)

  result.setMonth(month, Math.min(day, daysInMonth))
  return result
}

// custom

/**
 * Ограничения выбора дня — общие у календарей и полей даты.
 */
export interface DayDisableOptions extends Pick<
  CalendarProps,
  'disableFuture' | 'disablePast' | 'maxDateTime' | 'minDateTime' | 'shouldDisableDate'
> {}

export const createDayDisableChecker = (options: DayDisableOptions) => {
  const { disableFuture, disablePast, maxDateTime, minDateTime, shouldDisableDate } = options

  return (day: Date, withTime?: boolean) => {
    const now = new Date()

    if (shouldDisableDate) {
      return shouldDisableDate(day)
    }

    if (disableFuture) {
      return startOfDay(day) > now
    }

    if (disablePast) {
      return endOfDay(day) < now
    }

    if (minDateTime || maxDateTime) {
      return isDayMinMaxRestricted(day, { min: minDateTime, max: maxDateTime, withTime })
    }

    return false
  }
}

export const useDayDisableCheker = (options: DayDisableOptions) => {
  const isDayDisabled = useMemo(() => {
    return createDayDisableChecker(options)
  }, [
    options.disableFuture,
    options.disablePast,
    options.shouldDisableDate,
    options.minDateTime,
    options.maxDateTime
  ])

  return useCallback(isDayDisabled, [isDayDisabled])
}
