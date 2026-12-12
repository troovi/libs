import { faXmark } from '@companix/icons-solid'
import { attr } from '@companix/utils-browser'
import { Icon } from '../Icon'

export interface RangeBarProps {
  /**
   * Дата начала: начало выбранного диапазона или первый день начатого выбора; `null` — не выбрана.
   */
  start: Date | null
  /**
   * Дата завершения; `null` — не выбрана.
   */
  end: Date | null
  /**
   * Сброс даты начала — отменяет весь выбор.
   */
  onStartClear: () => void
  /**
   * Сброс даты завершения — начало остаётся, следующий клик выбирает новый конец.
   */
  onEndClear: () => void
}

/**
 * Состояние выбора диапазона над сеткой дней: плашки даты начала и даты завершения. Обведена плашка той даты,
 * которую выберет следующий клик; когда выбраны обе, следующий клик начинает новый диапазон.
 */
export const RangeBar = ({ start, end, onStartClear, onEndClear }: RangeBarProps) => {
  return (
    <div className="range-bar">
      <RangeBarLabel title="Дата начала" date={start} active={!start} onClear={onStartClear} />
      <RangeBarLabel
        title="Дата завершения"
        date={end}
        active={Boolean(start) && !end}
        onClear={onEndClear}
      />
    </div>
  )
}

interface RangeBarLabelProps {
  title: string
  date: Date | null
  /** Эту дату выберет следующий клик. */
  active: boolean
  onClear: () => void
}

const RangeBarLabel = ({ title, date, active, onClear }: RangeBarLabelProps) => {
  return (
    <div className="range-bar-label" data-active={attr(active)} data-empty={attr(!date)}>
      <span className="range-bar-label-title">{title}</span>
      <div className="range-bar-label-row">
        <span className="range-bar-label-value">
          {date ? date.toLocaleDateString('ru-RU') : 'Выберите'}
        </span>
        {date && (
          <button
            type="button"
            className="range-bar-label-clear"
            aria-label={`Сбросить: ${title.toLowerCase()}`}
            onClick={onClear}
          >
            <Icon icon={faXmark} size="xxxs" />
          </button>
        )}
      </div>
    </div>
  )
}
