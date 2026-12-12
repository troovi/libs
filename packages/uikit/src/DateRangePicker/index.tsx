import { useLayoutEffect, useRef, useState } from 'react'
import { hasMouse } from '@companix/utils-browser'
import { Popover } from '../Popover'
import { Input, InputProps } from '../Input/Input'
import { CalendarRange, CalendarRangeProps } from '../CalendarRange'
import { SelectRightElements } from '../Select/SelectRight'
import { dateInput, useDayDisableCheker } from '../__libs/calendar'
import type { DateRange } from '../types'

/**
 * Текст поля — две даты через тире, `дд.мм.гггг — дд.мм.гггг`. Диапазон из текста — обе даты существуют и начало
 * не позже конца; однодневный диапазон — одна дата дважды.
 */
const rangeInput = {
  separator: ' — ',
  toString: (value: DateRange | null) => {
    if (value) {
      return [dateInput.toString(value.start), dateInput.toString(value.end)].join(rangeInput.separator)
    }

    return ''
  },
  toValue: (input: string) => {
    const [start, end] = input.split(rangeInput.separator).map(dateInput.toValue)

    if (start && end && start <= end) {
      return { start, end }
    }

    return null
  }
}

export interface DateRangePickerProps
  extends
    Omit<CalendarRangeProps, 'onChange'>,
    Omit<InputProps, 'value' | 'onChange' | 'rightElement' | 'inputType' | 'mask' | 'min' | 'max'> {
  /**
   * Выбор диапазона — когда в календаре или в поле выбраны обе даты, даты в полночь по местному времени;
   * `null` — поле очищено крестиком.
   */
  onChange?: (value: DateRange | null) => void
  /**
   * Крестик, который очищает поле.
   */
  clearButton?: boolean
  clearButtonIcon?: React.ReactNode
  /**
   * Закрывать календарь, когда выбраны оба конца диапазона.
   */
  closeOnChange?: boolean
  /**
   * Подпись в правой части поля, перед крестиком и стрелкой: например, сколько дней в диапазоне. Функция получает
   * диапазон, который показывает поле, — `null`, пока поле пусто или набранное ещё не стало выбранным диапазоном,
   * так что подпись не расходится с полем. Нажатия подпись не перехватывает: клик по ней открывает календарь.
   */
  aside?: React.ReactNode | ((value: DateRange | null) => React.ReactNode)
}

/**
 * Поле диапазона дат: набор с клавиатуры по маске и календарь диапазона под полем. Наружу уходит только законченный
 * диапазон; недобранный ввод при потере фокуса откатывается к выбранному диапазону. На устройстве без мыши
 * экранная клавиатура не выезжает — диапазон выбирают в календаре.
 */
export const DateRangePicker = (props: DateRangePickerProps) => {
  const {
    clearButton,
    clearButtonIcon,
    aside,
    disabled,
    closeOnChange = true,
    // calendar props
    value,
    onChange,
    disablePickers,
    disableRangeBar,
    disablePast,
    disableFuture,
    shouldDisableDate,
    minDateTime,
    maxDateTime,
    // input props
    ...inputProps
  } = props

  const popoverRef = useRef<HTMLDivElement>(null)

  const valueText = rangeInput.toString(value ?? null)
  const [inputValue, setInputValue] = useState(valueText)

  const isDayDisabled = useDayDisableCheker({
    disableFuture,
    disablePast,
    shouldDisableDate,
    minDateTime,
    maxDateTime
  })

  // подпись — о диапазоне в поле: пока набранное расходится с выбранным диапазоном, она получает `null`
  const shownValue = value && inputValue === valueText ? value : null

  // диапазон, сменённый снаружи (сброс формы, загрузка), попадает в поле; ввод, ещё не ставший диапазоном, не
  // трогается. До отрисовки — иначе кадр поле показывает прежний диапазон, а подпись `aside` гаснет
  useLayoutEffect(() => {
    setInputValue(valueText)
  }, [valueText])

  // набранный диапазон принимается, если доступны обе даты: дни между ними, как и в календаре, не проверяются
  const parseRange = (text: string) => {
    const range = rangeInput.toValue(text)

    return range && !isDayDisabled(range.start) && !isDayDisabled(range.end) ? range : null
  }

  const handleRootClick = (event: React.MouseEvent) => {
    if (disabled) {
      return
    }

    // клик по полю при открытом календаре его не закрывает
    if (popoverRef.current && popoverRef.current.getAttribute('data-state') === 'open') {
      event.preventDefault()
    }
  }

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation()

    setInputValue('')
    onChange?.(null)
  }

  const handleInputChange = (text: string) => {
    setInputValue(text)

    const range = parseRange(text)

    if (range) {
      onChange?.(range)
    }
  }

  const handleInputBlur = () => {
    if (!parseRange(inputValue)) {
      setInputValue(valueText)
    }
  }

  // сброс крестиком в календаре очищает поле, но календарь не закрывает — в нём выбирают новый диапазон
  const handleCalendarChange = (range: DateRange | null, close: () => void) => {
    onChange?.(range)
    setInputValue(rangeInput.toString(range))

    if (range && closeOnChange) {
      close()
    }
  }

  return (
    <Popover
      minimal
      ref={popoverRef}
      align="start"
      sideOffset={0}
      onOpenAutoFocus={(e) => e.preventDefault()}
      onCloseAutoFocus={(e) => e.preventDefault()}
      disabled={disabled}
      fitMaxHeight={false}
      content={({ close }) => (
        <CalendarRange
          value={value}
          onChange={(range) => handleCalendarChange(range, close)}
          disablePickers={disablePickers}
          disableRangeBar={disableRangeBar}
          disablePast={disablePast}
          disableFuture={disableFuture}
          shouldDisableDate={shouldDisableDate}
          minDateTime={minDateTime}
          maxDateTime={maxDateTime}
        />
      )}
    >
      <Input
        // на устройстве без мыши экранная клавиатура закрыла бы календарь, в котором выбирают диапазон
        inputMode={hasMouse ? 'numeric' : 'none'}
        {...inputProps}
        value={inputValue}
        disabled={disabled}
        onClick={handleRootClick}
        onValueChange={handleInputChange}
        onBlur={handleInputBlur}
        mask="99.99.9999 — 99.99.9999"
        rightElement={
          <SelectRightElements
            aside={typeof aside === 'function' ? aside(shownValue) : aside}
            clearButton={clearButton}
            clearButtonIcon={clearButtonIcon}
            disabled={disabled}
            value={/\d/.test(inputValue)}
            onClear={handleClear}
          />
        }
      />
    </Popover>
  )
}
