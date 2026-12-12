import { useCallback, useMemo } from 'react'
import { Select } from '../Select'
import { DEFAULT_MAX_YEAR, DEFAULT_MIN_YEAR, getMonths, getYears } from '../__utils/utils'
import { Icon } from '../Icon'
import { faChevronRight, faChevronLeft } from '@companix/icons-solid'
import { setMonth, setYear } from '../__libs/calendar'
import type { Option } from '..'

export interface CalendarHeaderProps {
  /**
   * Отображаемая дата.
   */
  viewDate: Date
  /**
   * Отключает селекторы выбора месяца/года.
   */
  disablePickers?: boolean
  /**
   * Функция для проверки блокировки месяца.
   */
  isMonthDisabled?: (monthNumber: number, year?: number) => boolean
  /**
   * Функция для проверки блокировки года.
   */
  isYearDisabled?: (yearNumber: number) => boolean
  /**
   * Обработчик изменения отображаемой даты.
   */
  onChange: (viewDate: Date) => void
  /**
   * Нажатие на кнопку переключения на следующий месяц.
   */
  onNextMonth?: () => void
  /**
   * Нажатие на кнопку переключения на предыдущий месяц.
   */
  onPrevMonth?: () => void
}

export const CalendarHeader = ({
  viewDate,
  onChange,
  disablePickers,
  isMonthDisabled,
  isYearDisabled,
  onNextMonth,
  onPrevMonth
}: CalendarHeaderProps) => {
  const currentYear = viewDate.getFullYear()
  const currentMonth = viewDate.getMonth()
  const locale = 'ru'

  // handlers

  const onMonthsChange = useCallback(
    (newValue: number) => {
      onChange(setMonth(viewDate, newValue))
    },
    [onChange, viewDate]
  )

  const onYearChange = useCallback(
    (newValue: number) => {
      onChange(setYear(viewDate, newValue))
    },
    [onChange, viewDate]
  )

  // options

  // год месяцев — тот, что показывает шапка: у календаря с внешним `viewDate` он может расходиться с годом
  // внутреннего состояния календаря
  const months = useMemo((): Option<number>[] => {
    return getMonths(locale).map((option) => ({
      ...option,
      className: 'capitalize',
      disabled: isMonthDisabled && isMonthDisabled(option.value, currentYear)
    }))
  }, [locale, isMonthDisabled, currentYear])

  const years = useMemo((): Option<number>[] => {
    return getYears(currentYear, 100).map((option) => ({
      ...option,
      disabled: isYearDisabled && isYearDisabled(option.value)
    }))
  }, [currentYear, isYearDisabled])

  // disable

  let nextMonthHidden = currentMonth === 11 && currentYear === DEFAULT_MAX_YEAR

  if (isMonthDisabled && !nextMonthHidden) {
    nextMonthHidden = isMonthDisabled(
      currentMonth === 11 ? 0 : currentMonth + 1,
      currentMonth === 11 ? Math.min(currentYear + 1, DEFAULT_MAX_YEAR) : currentYear
    )
  }

  let prevMonthHidden = currentMonth === 0 && currentYear === DEFAULT_MIN_YEAR

  if (isMonthDisabled && !prevMonthHidden) {
    prevMonthHidden = isMonthDisabled(
      currentMonth === 0 ? 11 : currentMonth - 1,
      currentMonth === 0 ? Math.max(currentYear - 1, DEFAULT_MIN_YEAR) : currentYear
    )
  }

  return (
    <div className="calendar-header">
      {!prevMonthHidden && (
        <button
          type="button"
          className="calendar-navigation"
          data-side="left"
          aria-label="Предыдущий месяц"
          onClick={onPrevMonth}
        >
          <Icon icon={faChevronLeft} />
        </button>
      )}
      {disablePickers && (
        <div className="calendar-title">
          <span className="calendar-title-month">
            {new Intl.DateTimeFormat(locale, { month: 'long' }).format(viewDate)}
          </span>{' '}
          {currentYear}
        </div>
      )}
      {!disablePickers && (
        <div className="calendar-pickers">
          <Select
            fill
            options={years}
            size="sm"
            value={currentYear}
            minimalOptions
            matchTarget="min-width"
            onChange={(value) => onYearChange(value)}
          />
          <Select
            fill
            options={months}
            size="sm"
            className="capitalize"
            value={currentMonth}
            minimalOptions
            matchTarget="min-width"
            onChange={(value) => onMonthsChange(value)}
          />
        </div>
      )}
      {!nextMonthHidden && (
        <button
          type="button"
          className="calendar-navigation"
          data-side="right"
          aria-label="Следующий месяц"
          onClick={onNextMonth}
        >
          <Icon icon={faChevronRight} />
        </button>
      )}
    </div>
  )
}
