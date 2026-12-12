import { CalendarRange, CalendarRangeProps } from '@/CalendarRange'
import type { DateRange } from '@/types'
import { getNoun } from '@companix/utils-js'
import { useState } from 'react'

export const CalendarRangeExample = () => {
  return (
    <div className="flex flex-wrap items-start gap-40">
      <RangeSample caption="Диапазон через границу месяцев" initial={nearRange()} />
      <RangeSample caption="disablePast, disablePickers" initial={null} disablePast disablePickers />
      <RangeSample caption="disableRangeBar" initial={nearRange()} disableRangeBar />
    </div>
  )
}

interface RangeSampleProps extends Omit<CalendarRangeProps, 'value' | 'onChange'> {
  caption: string
  initial: DateRange | null
}

const RangeSample = ({ caption, initial, ...props }: RangeSampleProps) => {
  const [value, setValue] = useState(initial)

  return (
    <div className="flex flex-col gap-8">
      <div className="text-sm">
        {caption}: <span className="font-medium">{value ? rangeLabel(value) : 'не выбран'}</span>
      </div>
      <div>
        <div className="calendar-sample">
          <CalendarRange {...props} value={value} onChange={setValue} />
        </div>
      </div>
    </div>
  )
}

const DAY = 24 * 60 * 60 * 1000

/** «12.12.2026 — 19.12.2026 · 8 дней»: дни — концы включительно, округление сглаживает переход на летнее время. */
const rangeLabel = ({ start, end }: DateRange) => {
  const days = Math.round((end.getTime() - start.getTime()) / DAY) + 1
  const dates = `${start.toLocaleDateString('ru-RU')} — ${end.toLocaleDateString('ru-RU')}`

  return `${dates} · ${days} ${getNoun(days, 'день', 'дня', 'дней')}`
}

/** С 26-го числа этого месяца по 4-е следующего: полоса переходит из месяца в месяц. */
const nearRange = () => {
  const now = new Date()

  return {
    start: new Date(now.getFullYear(), now.getMonth(), 26),
    end: new Date(now.getFullYear(), now.getMonth() + 1, 4)
  }
}
