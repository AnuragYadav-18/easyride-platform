import { CheckCircle, AlertCircle } from 'lucide-react';

/**
 * ValidatedInput
 * A wrapper around <input> / <textarea> / <select> that shows:
 *  - A green check icon when the field is valid
 *  - A red X icon + error message when invalid (after blur or submit attempt)
 *  - A character counter for textarea fields
 *
 * Props:
 *  label       – field label string
 *  field       – the field object returned by useField()
 *  type        – input type (text | tel | email | select | textarea)
 *  placeholder – placeholder string
 *  children    – for select, pass <option> elements as children
 *  maxLength   – optional, shows char counter on textarea
 *  helpText    – optional small hint shown below label
 *  className   – extra classes for the wrapper
 */
export default function ValidatedInput({
  label,
  field,
  type = 'text',
  placeholder,
  children,
  maxLength,
  helpText,
  className = '',
}) {
  const { value, error, onChange, onBlur, isValid, isInvalid } = field;

  const borderClass = isInvalid
    ? 'border-red-500 focus:border-red-500 focus:ring-red-500/10'
    : isValid
    ? 'border-green-500 focus:border-green-500 focus:ring-green-500/10'
    : '';

  const baseClass = `input-field pr-10 ${borderClass}`;

  return (
    <div className={`space-y-1 ${className}`}>
      {/* Label row */}
      <div className="flex items-center justify-between">
        <label className="block text-xs font-medium text-secondary">{label}</label>
        {helpText && <span className="text-xs text-muted">{helpText}</span>}
      </div>

      {/* Input wrapper */}
      <div className="relative">
        {type === 'textarea' ? (
          <textarea
            value={value}
            onChange={onChange}
            onBlur={onBlur}
            placeholder={placeholder}
            maxLength={maxLength}
            rows={4}
            className={`${baseClass} resize-none pr-3`}
          />
        ) : type === 'select' ? (
          <select
            value={value}
            onChange={onChange}
            onBlur={onBlur}
            className={baseClass}
          >
            {children}
          </select>
        ) : (
          <input
            type={type}
            value={value}
            onChange={onChange}
            onBlur={onBlur}
            placeholder={placeholder}
            maxLength={type === 'tel' ? 11 : undefined} /* 10 digits + 1 space */
            className={baseClass}
            inputMode={type === 'tel' ? 'numeric' : undefined}
          />
        )}

        {/* Status icon — not shown for select or textarea */}
        {type !== 'select' && type !== 'textarea' && (isValid || isInvalid) && (
          <span className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none">
            {isValid
              ? <CheckCircle size={14} className="text-green-500" />
              : <AlertCircle size={14} className="text-red-400" />
            }
          </span>
        )}
      </div>

      {/* Error message */}
      {isInvalid && (
        <p className="flex items-center gap-1 text-xs text-red-500 leading-snug">
          <AlertCircle size={11} className="shrink-0 mt-px" />
          {error}
        </p>
      )}

      {/* Char counter for textarea */}
      {type === 'textarea' && maxLength && (
        <p className={`text-xs text-right ${value.length > maxLength * 0.9 ? 'text-orange-500' : 'text-muted'}`}>
          {value.length}/{maxLength}
        </p>
      )}
    </div>
  );
}
