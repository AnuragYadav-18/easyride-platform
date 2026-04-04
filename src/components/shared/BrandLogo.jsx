import { useState } from 'react'
import logoImg from '../../assets/logo.png'

const SIZE_CLASSES = {
  sm: 'h-8 max-w-[112px]',
  md: 'h-10 max-w-[136px]',
  lg: 'h-12 max-w-[164px]',
  xl: 'h-14 max-w-[188px]',
  hero: 'h-24 max-w-[280px]',
}

const FALLBACK_TEXT_CLASSES = {
  sm: 'text-lg',
  md: 'text-xl',
  lg: 'text-2xl',
  xl: 'text-2xl',
  hero: 'text-3xl',
}

export default function BrandLogo({
  alt = 'EasyRide',
  size = 'md',
  tone = 'default',
  framed = false,
  className = '',
  imageClassName = '',
  frameClassName = '',
}) {
  const [failed, setFailed] = useState(false)

  const sizeClass = SIZE_CLASSES[size] || SIZE_CLASSES.md
  const fallbackClass = FALLBACK_TEXT_CLASSES[size] || FALLBACK_TEXT_CLASSES.md

  const toneStyle =
    tone === 'inverse'
      ? { filter: 'brightness(0) invert(1)' }
      : tone === 'muted-inverse'
        ? { filter: 'brightness(0) invert(1)', opacity: 0.92 }
        : tone === 'blend'
          ? { mixBlendMode: 'multiply' }
          : undefined

  const frameClasses = framed
    ? `rounded-2xl border border-slate-200/70 bg-white/92 px-4 py-3 shadow-[0_16px_38px_-24px_rgba(15,23,42,0.5)] backdrop-blur-sm dark:border-slate-700/70 dark:bg-slate-900/88 ${frameClassName}`
    : frameClassName

  const fallbackTone = tone === 'inverse' || tone === 'muted-inverse' ? 'text-white' : 'text-accent'

  if (failed) {
    return (
      <span className={`inline-flex items-center justify-center ${frameClasses} ${className}`.trim()}>
        <span className={`font-heading font-black tracking-tight ${fallbackClass} ${fallbackTone}`.trim()}>
          EasyRide
        </span>
      </span>
    )
  }

  return (
    <span className={`inline-flex items-center justify-center ${frameClasses} ${className}`.trim()}>
      <img
        src={logoImg}
        alt={alt}
        className={`${sizeClass} w-auto object-contain select-none ${imageClassName}`.trim()}
        style={toneStyle}
        onError={() => setFailed(true)}
      />
    </span>
  )
}
