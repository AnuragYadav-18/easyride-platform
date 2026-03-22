import { useState, useRef, useEffect } from 'react'
import { ChevronDown, Search, Check } from 'lucide-react'

/**
 * CustomSelect — fully themed dropdown that works in dark/light mode.
 *
 * Props:
 *  options   – string[]
 *  value     – string
 *  onChange  – (value: string) => void
 *  placeholder – string
 *  disabled  – boolean
 *  searchable – boolean (default true when options > 6)
 *  className – wrapper class
 */
export default function CustomSelect({ options = [], value, onChange, placeholder = 'Select…', disabled = false, searchable, className = '' }) {
  const [open,   setOpen]   = useState(false)
  const [query,  setQuery]  = useState('')
  const rootRef = useRef(null)
  const inputRef = useRef(null)

  const showSearch = searchable ?? options.length > 6

  const filtered = query
    ? options.filter(o => o.toLowerCase().includes(query.toLowerCase()))
    : options

  // Close on outside click
  useEffect(() => {
    const handler = (e) => { if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const select = (opt) => {
    onChange(opt)
    setOpen(false)
    setQuery('')
  }

  const toggle = () => {
    if (disabled) return
    setOpen(v => !v)
    setQuery('')
    // Focus search after open
    setTimeout(() => inputRef.current?.focus(), 50)
  }

  return (
    <div ref={rootRef} className={`relative ${className}`}>
      {/* Trigger */}
      <button
        type="button"
        onClick={toggle}
        disabled={disabled}
        className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border-2 text-sm text-left transition-all
          ${disabled
            ? 'border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800/50 text-slate-400 cursor-not-allowed opacity-60'
            : open
              ? 'border-accent bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-md ring-2 ring-accent/20'
              : value
                ? 'border-accent/50 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium hover:border-accent'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-400 hover:border-slate-300 dark:hover:border-slate-500'
          }`}
      >
        <span className={`truncate ${value ? 'text-slate-900 dark:text-white font-medium' : 'text-slate-400 dark:text-slate-500'}`}>
          {value || placeholder}
        </span>
        <ChevronDown size={15} className={`shrink-0 text-slate-400 transition-transform duration-200 ${open ? 'rotate-180 text-accent' : ''}`}/>
      </button>

      {/* Dropdown panel */}
      {open && (
        <div className="absolute z-[9999] top-full left-0 min-w-full min-w-[180px] sm:min-w-[200px] mt-1.5 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 shadow-2xl overflow-hidden animate-in fade-in slide-in-from-top-1 duration-150">
          {/* Search box */}
          {showSearch && (
            <div className="p-2 border-b border-slate-100 dark:border-slate-700">
              <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-700/50">
                <Search size={13} className="text-slate-400 shrink-0"/>
                <input
                  ref={inputRef}
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  placeholder="Type to search…"
                  className="flex-1 min-w-0 w-full bg-transparent text-xs text-slate-900 dark:text-white placeholder:text-slate-400 outline-none"
                />
              </div>
            </div>
          )}

          {/* Options list */}
          <ul className="max-h-52 overflow-y-auto py-1.5 scrollbar-thin">
            {filtered.length === 0 ? (
              <li className="px-4 py-3 text-xs text-slate-400 dark:text-slate-500 text-center">No results</li>
            ) : filtered.map(opt => (
              <li key={opt}>
                <button
                  type="button"
                  onClick={() => select(opt)}
                  className={`w-full flex items-center justify-between px-3.5 py-2 text-sm text-left transition-colors
                    ${opt === value
                      ? 'bg-accent/10 dark:bg-accent/20 text-accent font-semibold'
                      : 'text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700/60'
                    }`}
                >
                  {opt}
                  {opt === value && <Check size={13} className="text-accent shrink-0"/>}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
