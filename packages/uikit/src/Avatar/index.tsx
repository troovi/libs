import cn from 'classnames'
import { useEffect, useState } from 'react'
import { box } from '@companix/utils-browser'
import { getInitialsFontSize } from './helpers'
import { AvatarSize } from './types'

/**
 * Размер по умолчанию.
 */
const defaultSize = 24

/**
 * Пауза перед повторной загрузкой картинки, мс: сбой бывает коротким — сервер перезапускается (несколько секунд), сеть
 * мигнула.
 */
const retryDelay = 6000

/**
 * Загрузка картинки одного источника.
 */
interface ImageLoad {
  source: string | undefined
  /**
   * Номер попытки — ключ `<img>`: повторная попытка — новый элемент и новый запрос.
   */
  attempt: number
  status: 'pending' | 'loaded' | 'failed'
}

export interface AvatarProps extends React.ImgHTMLAttributes<HTMLElement> {
  /**
   * Задаёт размер картинки.
   *
   * Используйте размеры заданные дизайн-системой `16 | 20 | 24 | 28 | 32 | 36 | 40 | 44 | 48 | 56 | 64 | 72 | 80 | 88 | 96`.
   *
   * > ⚠️ Использование кастомного размера – это пограничный кейс.
   */
  size?: AvatarSize
  /**
   * Отключает обводку.
   */
  noBorder?: boolean
  /**
   * Фолбек на время загрузки картинки и на случай, если она не прогрузилась.
   * Предпочтительней использовать иконки из `@companix/icons`.
   * Может перекрывать `children`.
   */
  fallbackIcon?: React.ReactElement
  /**
   * Инициалы пользователя.
   *
   * > Note: Пока аватарка грузится или если она не прогрузится, пользователь видит инициалы.
   *
   * > ⚠️ Перебивает `fallbackIcon`.
   */
  initials?: string
}

export const Avatar = ({
  alt,
  crossOrigin,
  decoding,
  loading,
  referrerPolicy,
  sizes,
  size = defaultSize,
  src,
  srcSet,
  useMap,
  initials,
  noBorder,
  fallbackIcon: fallbackIconProp,
  className,
  children
}: AvatarProps) => {
  const source = src || srcSet

  // загрузка помнит свой источник: новый `src` начинает с первой попытки без эффекта сброса
  const [load, setLoad] = useState<ImageLoad>({ source, attempt: 0, status: 'pending' })
  const current: ImageLoad = load.source === source ? load : { source, attempt: 0, status: 'pending' }

  // картинка не загрузилась (сеть, 404) — одна повторная попытка через паузу, до неё и после второй неудачи — заглушка
  const isRetryPending = current.status === 'failed' && current.attempt === 0
  const isImageShown = Boolean(source) && current.status !== 'failed'

  useEffect(() => {
    if (!isRetryPending) {
      return
    }

    const timeout = setTimeout(() => {
      setLoad({ source, attempt: 1, status: 'pending' })
    }, retryDelay)

    return () => clearTimeout(timeout)
  }, [isRetryPending, source])

  const _fallbackIcon = initials ? (
    <div className="avatar-initials" style={{ fontSize: getInitialsFontSize(size) }}>
      {initials}
    </div>
  ) : (
    fallbackIconProp
  )

  // заглушка лежит под картинкой, пока та грузится, — вместо пустого круга; загруженная убирает её, чтобы заглушка не
  // просвечивала сквозь прозрачные места
  const fallbackIcon = current.status !== 'loaded' ? _fallbackIcon : null

  return (
    <div className={cn('avatar', className)} style={box(size)}>
      {fallbackIcon && <div className="avatar-icon">{fallbackIcon}</div>}
      {isImageShown && (
        <img
          key={`avatar-image-${current.attempt}`}
          alt={alt}
          className="avatar-image"
          crossOrigin={crossOrigin}
          decoding={decoding}
          loading={loading}
          referrerPolicy={referrerPolicy}
          sizes={sizes}
          src={src}
          srcSet={srcSet}
          useMap={useMap}
          onLoad={() => setLoad({ ...current, status: 'loaded' })}
          onError={() => setLoad({ ...current, status: 'failed' })}
        />
      )}
      {children && <div className="avatar-content">{children}</div>}
      {!noBorder && <div className="avatar-border" />}
    </div>
  )
}
