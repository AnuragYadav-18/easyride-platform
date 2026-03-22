import { useState, useCallback } from 'react';

// ── Validators ─────────────────────────────────────────────────────────────

export const VALIDATORS = {
  name: (v) => {
    if (!v.trim()) return 'Full name is required.';
    if (v.trim().length < 2) return 'Name must be at least 2 characters.';
    if (!/^[a-zA-Z\s'-]+$/.test(v.trim())) return 'Name can only contain letters, spaces, hyphens and apostrophes.';
    return '';
  },

  phone: (v) => {
    const digits = v.replace(/\D/g, '');
    if (!v.trim()) return 'Mobile number is required.';
    if (digits.length !== 10) return 'Enter a valid 10-digit Indian mobile number.';
    if (!/^[6-9]/.test(digits)) return 'Indian mobile numbers must start with 6, 7, 8 or 9.';
    return '';
  },

  email: (v) => {
    if (!v.trim()) return 'Email address is required.';
    // RFC 5322 simplified – catches all common invalid patterns
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())) return 'Enter a valid email address (e.g. name@example.com).';
    if (/\.\./.test(v)) return 'Email address cannot contain consecutive dots.';
    return '';
  },

  subject: (v) => {
    if (!v || v === 'Select topic…') return 'Please select a subject.';
    return '';
  },

  message: (v) => {
    if (!v.trim()) return 'Message is required.';
    if (v.trim().length < 10) return 'Message must be at least 10 characters.';
    if (v.trim().length > 1000) return 'Message must be under 1000 characters.';
    return '';
  },
};

// ── Phone formatter ─────────────────────────────────────────────────────────
// Formats as: 98765 43210 while typing (Indian style)
export const formatPhone = (raw) => {
  const digits = raw.replace(/\D/g, '').slice(0, 10);
  if (digits.length <= 5) return digits;
  return `${digits.slice(0, 5)} ${digits.slice(5)}`;
};

// ── useField hook ───────────────────────────────────────────────────────────
// Tracks value, touched state, and validation per field.
// Validates on blur (first touch), then live on every change after that.
export function useField(validatorKey, initialValue = '') {
  const [value, setValue]   = useState(initialValue);
  const [touched, setTouched] = useState(false);
  const [error, setError]   = useState('');

  const validator = VALIDATORS[validatorKey];

  const onChange = useCallback((e) => {
    let val = e.target.value;

    // Auto-format phone numbers
    if (validatorKey === 'phone') {
      val = formatPhone(val);
    }

    setValue(val);

    // Validate live once the field has been touched
    if (touched && validator) {
      setError(validator(val));
    }
  }, [touched, validator, validatorKey]);

  const onBlur = useCallback(() => {
    setTouched(true);
    if (validator) setError(validator(value));
  }, [validator, value]);

  // Imperative validate — used when form submits to force-show all errors
  const validate = useCallback(() => {
    setTouched(true);
    const err = validator ? validator(value) : '';
    setError(err);
    return err === '';
  }, [validator, value]);

  const reset = useCallback(() => {
    setValue(initialValue);
    setTouched(false);
    setError('');
  }, [initialValue]);

  const isValid  = touched && error === '' && value.trim() !== '';
  const isInvalid = touched && error !== '';

  return { value, error, onChange, onBlur, validate, reset, isValid, isInvalid };
}
