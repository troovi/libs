import { DateRangePicker, DateRangePickerProps } from '@/DateRangePicker'
import { FormGroup } from '@/FormGroup'
import { Icon } from '@/Icon'
import type { DateRange } from '@/types'
import { faCalendar } from '@companix/icons-solid'
import { getNoun } from '@companix/utils-js'
import { useState } from 'react'

export const DateRangePickerExample = () => {
  return (
    <div className="flex flex-col gap-14">
      <div className="flex flex-wrap items-start gap-40">
        <RangeField
          label="Период отчёта"
          initial={currentWeek()}
          aside={(range) => range && daysOf(range)}
        />
        <RangeField
          label="Бронирование"
          initial={null}
          disablePast
          aside={(range) => range && nightsOf(range)}
        />
        <RangeField label="closeOnChange={false}" initial={null} closeOnChange={false} />
        <RangeField label="disableRangeBar" initial={currentWeek()} disableRangeBar />
      </div>
      <div className="flex flex-wrap items-start gap-40">
        <RangeField label="size sm" size="sm" initial={currentWeek()} />
        <RangeField label="size lg" size="lg" initial={currentWeek()} />
        <RangeField label="disabled" initial={currentWeek()} disabled />
      </div>
    </div>
  )
}

interface RangeFieldProps extends Omit<DateRangePickerProps, 'value' | 'onChange'> {
  label: string
  initial: DateRange | null
}

/** Поле с подписью, которая показывает значение компонента: что ушло наружу через `onChange`. */
const RangeField = ({ label, initial, ...props }: RangeFieldProps) => {
  const [value, setValue] = useState(initial)

  // две даты, подпись, крестик и стрелка: полю с подписью нужно от ~360px
  return (
    <FormGroup label={label} caption={value ? valueLabel(value) : 'значение: null'}>
      <div style={{ width: '380px' }}>
        <DateRangePicker
          fill
          clearButton
          placeholder="Укажите период"
          leftElement={<Icon icon={faCalendar} size="xxs" className="form-space-margin" />}
          {...props}
          value={value}
          onChange={setValue}
        />
      </div>
    </FormGroup>
  )
}

const DAY = 24 * 60 * 60 * 1000

/** Дней в диапазоне, концы включительно: округление сглаживает переход на летнее время. */
const countDays = ({ start, end }: DateRange) => {
  return Math.round((end.getTime() - start.getTime()) / DAY) + 1
}

const daysOf = (range: DateRange) => {
  const days = countDays(range)

  return `${days} ${getNoun(days, 'день', 'дня', 'дней')}`
}

const nightsOf = (range: DateRange) => {
  const nights = countDays(range) - 1

  return `${nights} ${getNoun(nights, 'ночь', 'ночи', 'ночей')}`
}

const valueLabel = ({ start, end }: DateRange) => {
  return `значение: ${start.toLocaleString('ru-RU')} — ${end.toLocaleString('ru-RU')}`
}

/** Текущая неделя, с понедельника по воскресенье. */
const currentWeek = () => {
  const now = new Date()
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7))

  return {
    start: monday,
    end: new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + 6)
  }
}
