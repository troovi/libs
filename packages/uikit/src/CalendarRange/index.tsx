import { useLayoutEffect, useRef, useState } from 'react'
import { CalendarHeader } from '../Calendar/CalendarHeader'
import { CalendarDays } from '../Calendar/CalendarDays'
import { RangeBar } from './RangeBar'
import { useCalendar } from '../__hooks/useCalendar'
import { isSameDate, rangeBetween, DayDisableOptions } from '../__libs/calendar'
import type { CalendarProps } from '../Calendar/Calendar'
import type { DateRange } from '../types'

export interface CalendarRangeProps extends DayDisableOptions, Pick<CalendarProps, 'disablePickers'> {
  /**
   * Выбранный диапазон.
   */
  value?: DateRange | null
  /**
   * Выбор диапазона — когда выбраны оба конца, даты в полночь по местному времени; `null` — выбор сброшен
   * крестиком на дате начала или повторным кликом по ней. Первый клик начинает выбор и наружу не уходит:
   * календарь, закрытый на половине выбора, остаётся при прежнем значении.
   */
  onChange?: (value: DateRange | null) => void
  /**
   * Убирает плашки дат начала и завершения над сеткой дней, а с ними и крестики сброса: снять выбор можно
   * повторным кликом по дате начала.
   */
  disableRangeBar?: boolean
}

/**
 * Выбор диапазона дат в одном месяце — в отличие от VKUI, без второго месяца рядом: диапазон через границу месяцев
 * выбирается с перелистыванием, начатый выбор оно не сбрасывает. Первый клик отмечает один конец, второй — другой,
 * в любом порядке; клик по тому же дню выбирает один день, а повторный клик по началу выбранного диапазона снимает
 * выбор. Пока выбран один конец, полоса подсказки показывает диапазон до дня под курсором. Недоступные дни выбрать
 * нельзя, но внутри диапазона они не мешают. Над сеткой — плашки дат начала и завершения (`RangeBar`) с крестиками
 * сброса; `disableRangeBar` их убирает.
 */
export const CalendarRange = (props: CalendarRangeProps) => {
  const { value, onChange, disablePickers, disableRangeBar, ...options } = props

  const {
    viewDate,
    setViewDate,
    setPrevMonth,
    setNextMonth,
    isDayDisabled,
    isMonthDisabled,
    isYearDisabled
  } = useCalendar({ value: value?.start, ...options })

  // первый конец начатого выбора
  const [draft, setDraft] = useState<Date | null>(null)
  const [hovered, setHovered] = useState<Date | null>(null)

  const shownValue = draft ? { start: draft, end: draft } : value
  const hint = draft && hovered ? rangeBetween(draft, hovered) : null

  // ключ диапазона, выбранного кликами
  const pickedKey = useRef('')
  const valueKey = value ? rangeKey(value) : ''

  // значение, сменённое снаружи (набор в поле), отменяет начатый выбор и показывает месяц своего начала. Диапазон,
  // выбранный кликами, вид не двигает: к месяцу конца пользователь уже перелистал сам
  useLayoutEffect(() => {
    setDraft(null)

    if (value && valueKey !== pickedKey.current) {
      setViewDate(value.start)
    }
  }, [valueKey])

  // сброс начала отменяет весь выбор — и начатый, и выбранный диапазон
  const handleStartClear = () => {
    setDraft(null)

    if (value) {
      onChange?.(null)
    }
  }

  // сброс конца возвращает к выбору конца: начало становится черновиком, наружу диапазон уйдёт с новым концом
  const handleEndClear = () => {
    if (value) {
      setDraft(value.start)
    }
  }

  const handleDayChange = (day: Date) => {
    // повторный клик по началу выбранного диапазона снимает выбор — как крестик на дате начала
    if (!draft && value && isSameDate(day, value.start)) {
      handleStartClear()
      return
    }

    if (!draft) {
      setDraft(day)
      return
    }

    const range = rangeBetween(draft, day)

    pickedKey.current = rangeKey(range)
    setDraft(null)
    onChange?.(range)
  }

  return (
    <div className="calendar">
      <CalendarHeader
        viewDate={viewDate}
        onChange={setViewDate}
        onPrevMonth={setPrevMonth}
        onNextMonth={setNextMonth}
        disablePickers={disablePickers}
        isMonthDisabled={isMonthDisabled}
        isYearDisabled={isYearDisabled}
      />
      {!disableRangeBar && (
        <RangeBar
          start={draft ?? value?.start ?? null}
          end={draft ? null : (value?.end ?? null)}
          onStartClear={handleStartClear}
          onEndClear={handleEndClear}
        />
      )}
      <CalendarDays
        viewDate={viewDate}
        value={shownValue}
        hint={hint}
        isDayDisabled={isDayDisabled}
        onDayChange={handleDayChange}
        onDayHover={setHovered}
      />
    </div>
  )
}

/**
 * Диапазон для сравнения по значению: объект `value` родитель может каждый раз создавать заново.
 */
const rangeKey = ({ start, end }: DateRange) => {
  return `${start.getTime()}-${end.getTime()}`
}
