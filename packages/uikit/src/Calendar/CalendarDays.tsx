import { attr } from '@companix/utils-browser'
import { getDayIndex, getMonthMaxDay, weeks } from '../__utils/utils'
import { isDayInRange, isSameDate } from '../__libs/calendar'
import type { DateRange } from '../types'

export interface CalendarDaysProps {
  /**
   * Дата отображаемого месяца.
   */
  viewDate: Date
  /**
   * Выбранные дни: концы диапазона выделены, дни между ними лежат на полосе. Одиночная дата — диапазон из одного дня.
   */
  value?: DateRange | null
  /**
   * Диапазон, который выберет клик по дню под курсором, — полоса подсказки.
   */
  hint?: DateRange | null
  /**
   * Показывать дни соседних месяцев: они дополняют первую и последнюю недели и выбираются, как дни месяца.
   */
  showNeighboringMonth?: boolean
  /**
   * Функция для проверки запрета выбора дня.
   */
  isDayDisabled: (day: Date) => boolean
  /**
   * Выбор доступного дня.
   */
  onDayChange: (day: Date) => void
  /**
   * Курсор мыши над доступным днём; `null` — курсор ушёл с сетки или встал на недоступный день.
   */
  onDayHover?: (day: Date | null) => void
}

/**
 * Сетка месяца: названия дней недели и дни по неделям с понедельника.
 */
export const CalendarDays = (props: CalendarDaysProps) => {
  const { viewDate, value, hint, showNeighboringMonth, isDayDisabled, onDayChange, onDayHover } = props

  const days = getGridDays(viewDate, showNeighboringMonth)
  const now = new Date()

  return (
    <>
      <div className="calendar-names">
        {weeks.map((name, i) => (
          <div className="calendar-name" key={`week-name-${i}`}>
            {name}
          </div>
        ))}
      </div>
      <div className="calendar-days" onPointerLeave={() => onDayHover?.(null)}>
        {days.map((day, i) => {
          if (!day) {
            return <div className="calendar-day" data-void key={`void-${i}`} />
          }

          return (
            <CalendarDay
              key={`day-${day.date.getTime()}`}
              date={day.date}
              outside={day.isOutside}
              column={i % 7}
              value={value}
              hint={hint}
              disabled={isDayDisabled(day.date)}
              today={isSameDate(day.date, now)}
              onSelect={onDayChange}
              onHover={onDayHover}
            />
          )
        })}
      </div>
    </>
  )
}

interface GridDay {
  date: Date
  /** День соседнего месяца. */
  isOutside: boolean
}

/**
 * Ячейки сетки месяца по неделям с понедельника. Дни соседних месяцев дополняют первую и последнюю недели с
 * `showNeighboringMonth`, без него перед первым днём — пустые ячейки (`null`).
 */
const getGridDays = (viewDate: Date, showNeighboringMonth?: boolean): (GridDay | null)[] => {
  const year = viewDate.getFullYear()
  const month = viewDate.getMonth()
  const leading = getDayIndex(new Date(year, month, 1).getDay())
  const count = new Date(year, month + 1, 0).getDate()
  const trailing = showNeighboringMonth ? (7 - ((leading + count) % 7)) % 7 : 0

  return Array.from({ length: leading + count + trailing }, (_, index) => {
    const date = new Date(year, month, index - leading + 1)
    const isOutside = date.getMonth() !== month

    return isOutside && !showNeighboringMonth ? null : { date, isOutside }
  })
}

interface CalendarDayProps {
  date: Date
  /** День соседнего месяца. */
  outside: boolean
  /** Колонка дня в неделе, от 0 — понедельник: на краях строки полоса диапазона скругляется. */
  column: number
  value?: DateRange | null
  hint?: DateRange | null
  disabled: boolean
  today: boolean
  onSelect: (date: Date) => void
  onHover?: (date: Date | null) => void
}

const CalendarDay = (props: CalendarDayProps) => {
  const { date, outside, column, value, hint, disabled, today, onSelect, onHover } = props

  const band = bandOf(date, column, value)
  const hintBand = bandOf(date, column, hint)
  const isSelected = Boolean(value && (isSameDate(date, value.start) || isSameDate(date, value.end)))

  const handleClick = () => {
    if (!disabled) {
      onSelect(date)
    }
  }

  // подсказка следует только за указателем, который наводит: касание не наводит, а эмулированное наведение
  // осталось бы на последнем тронутом дне
  const handlePointerEnter = (e: React.PointerEvent) => {
    if (e.pointerType !== 'touch') {
      onHover?.(disabled ? null : date)
    }
  }

  return (
    <div
      className="calendar-day"
      data-outside={attr(outside)}
      data-disabled={attr(disabled)}
      data-selected={attr(isSelected)}
      data-today={attr(today)}
      data-in-range={attr(Boolean(band))}
      data-range-start={attr(band?.isStart)}
      data-range-end={attr(band?.isEnd)}
      data-hinted={attr(Boolean(hintBand))}
      data-hint-start={attr(hintBand?.isStart)}
      data-hint-end={attr(hintBand?.isEnd)}
      onClick={handleClick}
      onPointerEnter={handlePointerEnter}
    >
      <span className="calendar-day-box">
        <span className="calendar-day-number">{date.getDate()}</span>
      </span>
    </div>
  )
}

/**
 * Место дня на полосе диапазона: `isStart` и `isEnd` — полоса скругляется слева и справа. `null` — день вне
 * диапазона или диапазон из одного дня: его показывает выделенный день, полоса не нужна. Кроме концов диапазона
 * полоса скругляется на краях строки и месяца — там её прерывает перенос недели или пустые ячейки.
 */
const bandOf = (date: Date, column: number, range?: DateRange | null) => {
  if (!range || isSameDate(range.start, range.end) || !isDayInRange(date, range)) {
    return null
  }

  const isLastOfMonth = date.getDate() === getMonthMaxDay(date.getMonth() + 1, date.getFullYear())

  return {
    isStart: column === 0 || date.getDate() === 1 || isSameDate(date, range.start),
    isEnd: column === 6 || isLastOfMonth || isSameDate(date, range.end)
  }
}
