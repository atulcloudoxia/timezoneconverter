import { useState, useEffect, useRef, useCallback } from 'react'
import {
  TIMEZONE_LIST,
  getHourCategory,
  getOffsetLabel,
  formatTime,
  getDayLabel,
  getHourInTimezone
} from './timezones'

const DEFAULT_ZONES = [
  { city: 'America/New_York',    timezone: 'America/New_York',    label: 'Eastern' },
  { city: 'America/Chicago',     timezone: 'America/Chicago',     label: 'Central' },
  { city: 'America/Denver',      timezone: 'America/Denver',      label: 'Mountain' },
  { city: 'America/Los_Angeles', timezone: 'America/Los_Angeles', label: 'Pacific' },
  { city: 'Asia/Kolkata',        timezone: 'Asia/Kolkata',        label: 'India' },
]

const DEFAULT_CATEGORIES = [
  { key: 'business', label: 'Business', color: '#4ade80' },
  { key: 'overtime', label: 'Overtime', color: '#facc15' },
  { key: 'personal', label: 'Personal', color: '#f87171' },
  { key: 'sleeping', label: 'Sleeping', color: '#94a3b8' },
]

const isElectron = typeof window.electronAPI !== 'undefined'

async function loadStore(key, def) {
  if (isElectron) return window.electronAPI.storeGet(key, def)
  const v = localStorage.getItem(key)
  return v !== null ? JSON.parse(v) : def
}

async function saveStore(key, value) {
  if (isElectron) return window.electronAPI.storeSet(key, value)
  localStorage.setItem(key, JSON.stringify(value))
}

export default function App() {
  const [zones, setZones] = useState(DEFAULT_ZONES)
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES)
  const [use24h, setUse24h] = useState(false)
  const [theme, setTheme] = useState('light')
  const [offsetMinutes, setOffsetMinutes] = useState(0)
  const [showAddMenu, setShowAddMenu] = useState(false)
  const [search, setSearch] = useState('')
  const [copied, setCopied] = useState(null)
  const [dragState, setDragState] = useState({ dragging: false, fromIndex: null, toIndex: null })
  const [editingCategory, setEditingCategory] = useState(null) // key of category being edited

  const sliderRef = useRef(null)
  const isSliderDragging = useRef(false)
  const sliderStartX = useRef(0)
  const sliderStartOffset = useRef(0)
  const reorderDragging = useRef(false)
  const reorderFromIndex = useRef(null)
  const reorderToIndex = useRef(null)
  const rowRefs = useRef([])
  const popoverRef = useRef(null)

  // Load persisted state
  useEffect(() => {
    ;(async () => {
      const [savedZones, saved24h, savedCats, savedTheme] = await Promise.all([
        loadStore('zones', DEFAULT_ZONES),
        loadStore('use24h', false),
        loadStore('categories', DEFAULT_CATEGORIES),
        isElectron ? window.electronAPI.getTheme() : 'light'
      ])
      setZones(savedZones)
      setUse24h(saved24h)
      setCategories(savedCats)
      setTheme(savedTheme)
    })()

    if (isElectron) window.electronAPI.onThemeChanged((t) => setTheme(t))
    if (!isElectron) {
      const mq = window.matchMedia('(prefers-color-scheme: dark)')
      setTheme(mq.matches ? 'dark' : 'light')
      mq.addEventListener('change', (e) => setTheme(e.matches ? 'dark' : 'light'))
    }
  }, [])

  // Close popover on outside click
  useEffect(() => {
    if (!editingCategory) return
    const handler = (e) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target)) {
        setEditingCategory(null)
      }
    }
    setTimeout(() => window.addEventListener('mousedown', handler), 0)
    return () => window.removeEventListener('mousedown', handler)
  }, [editingCategory])

  // Clock tick
  useEffect(() => {
    const id = setInterval(() => setTheme(t => t), 1000)
    return () => clearInterval(id)
  }, [])

  const displayTime = new Date(Date.now() + offsetMinutes * 60 * 1000)
  const referenceTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone

  // Category helpers
  const categoryMap = Object.fromEntries(categories.map(c => [c.key, c]))
  const getCategoryColor = (key) => categoryMap[key]?.color ?? '#94a3b8'
  const getCategoryLabel = (key) => categoryMap[key]?.label ?? key

  const updateCategory = (key, patch) => {
    const updated = categories.map(c => c.key === key ? { ...c, ...patch } : c)
    setCategories(updated)
    saveStore('categories', updated)
  }

  // ── Slider drag ──────────────────────────────────────────
  const handleSliderMouseDown = useCallback((e) => {
    isSliderDragging.current = true
    sliderStartX.current = e.clientX
    sliderStartOffset.current = offsetMinutes
    e.preventDefault()
  }, [offsetMinutes])

  useEffect(() => {
    const onMove = (e) => {
      if (!isSliderDragging.current) return
      const dx = e.clientX - sliderStartX.current
      // Raw minutes from drag (2 min/px sensitivity)
      const rawMinutes = sliderStartOffset.current + dx * 2
      // Real "now" in whole minutes only (no seconds — avoids off-by-one from fractional minutes)
      const n = new Date()
      const nowAbsolute = n.getHours() * 60 + n.getMinutes()
      // Snap the absolute displayed time to nearest 15-min boundary
      const snapped = Math.round((nowAbsolute + rawMinutes) / 15) * 15
      const newOffset = snapped - nowAbsolute
      setOffsetMinutes(Math.max(-24 * 60, Math.min(24 * 60, newOffset)))
    }
    const onUp = () => { isSliderDragging.current = false }
    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
    return () => { window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseup', onUp) }
  }, [])

  // ── Row reorder drag ─────────────────────────────────────
  useEffect(() => {
    const onMove = (e) => {
      if (!reorderDragging.current) return
      rowRefs.current.forEach((el, i) => {
        if (!el) return
        const rect = el.getBoundingClientRect()
        if (e.clientY >= rect.top && e.clientY <= rect.bottom && reorderToIndex.current !== i) {
          reorderToIndex.current = i
          setDragState(prev => ({ ...prev, toIndex: i }))
        }
      })
    }
    const onUp = () => {
      if (!reorderDragging.current) return
      reorderDragging.current = false
      const from = reorderFromIndex.current, to = reorderToIndex.current
      if (from !== null && to !== null && from !== to) {
        setZones(prev => {
          const next = [...prev]
          const [item] = next.splice(from, 1)
          next.splice(to, 0, item)
          saveStore('zones', next)
          return next
        })
      }
      setDragState({ dragging: false, fromIndex: null, toIndex: null })
    }
    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
    return () => { window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseup', onUp) }
  }, [])

  const copyTime = (zone, time, period) => {
    const text = period ? `${time} ${period}` : time
    navigator.clipboard.writeText(`${zone.label || zone.city}: ${text}`)
    setCopied(zone.city)
    setTimeout(() => setCopied(null), 1500)
  }

  const removeZone = (index) => {
    const updated = zones.filter((_, i) => i !== index)
    setZones(updated)
    saveStore('zones', updated)
  }

  const addZone = (tz) => {
    if (zones.find(z => z.city === tz.city)) return
    const updated = [...zones, tz]
    setZones(updated)
    saveStore('zones', updated)
    setShowAddMenu(false)
    setSearch('')
  }

  const toggle24h = () => {
    const next = !use24h
    setUse24h(next)
    saveStore('use24h', next)
  }

  const isDark = theme === 'dark'
  const filteredTimezones = TIMEZONE_LIST.filter((tz) => {
    const q = search.toLowerCase()
    return (tz.city.toLowerCase().includes(q) || (tz.label || '').toLowerCase().includes(q) || tz.timezone.toLowerCase().includes(q))
      && !zones.find(z => z.city === tz.city)
  })

  const sliderProgress = ((offsetMinutes + 24 * 60) / (48 * 60)) * 100

  const visibleZones = (() => {
    if (!dragState.dragging) return zones.map((z, i) => ({ zone: z, origIndex: i }))
    const arr = zones.map((z, i) => ({ zone: z, origIndex: i }))
    const [item] = arr.splice(dragState.fromIndex, 1)
    arr.splice(dragState.toIndex, 0, item)
    return arr
  })()

  return (
    <div className={`app ${isDark ? 'dark' : 'light'}`} style={{ '--progress': `${sliderProgress}%` }}>

      <div className="drag-handle" />

      {/* Time slider */}
      <div className="slider-container" ref={sliderRef} onMouseDown={handleSliderMouseDown}>
        <div className="ruler">
          {Array.from({ length: 49 }).map((_, i) => (
            <div key={i} className={`tick ${i % 2 === 0 ? 'tick-major' : 'tick-minor'}`} />
          ))}
        </div>
        <div className="slider-indicator" />
      </div>

      {offsetMinutes !== 0 && (
        <div className="offset-badge" onClick={() => {
          // Reset to exact now (offset 0)
          setOffsetMinutes(0)
        }}>
          {offsetMinutes > 0 ? '+' : ''}{Math.abs(offsetMinutes) >= 60
            ? `${(offsetMinutes / 60).toFixed(1).replace(/\.0$/, '')}h`
            : `${offsetMinutes}m`
          } &nbsp;✕
        </div>
      )}

      {/* Timezone rows */}
      <div className="zones-list">
        {visibleZones.map(({ zone, origIndex }, visualIndex) => {
          const { time, period } = formatTime(displayTime, zone.timezone, use24h)
          const dayLabel = getDayLabel(displayTime, zone.timezone, referenceTimezone)
          const hour = getHourInTimezone(displayTime, zone.timezone)
          const catKey = getHourCategory(hour)
          const color = getCategoryColor(catKey)
          const offsetLabel = getOffsetLabel(zone.timezone, referenceTimezone)
          const isCopied = copied === zone.city
          const isDraggingThis = dragState.dragging && dragState.fromIndex === origIndex

          return (
            <div
              key={zone.city}
              ref={el => rowRefs.current[visualIndex] = el}
              className={`zone-row ${isDraggingThis ? 'zone-row-dragging' : ''}`}
            >
              <div
                className="drag-grip"
                onMouseDown={(e) => {
                  reorderDragging.current = true
                  reorderFromIndex.current = visualIndex
                  reorderToIndex.current = visualIndex
                  setDragState({ dragging: true, fromIndex: visualIndex, toIndex: visualIndex })
                  e.preventDefault()
                }}
                title="Drag to reorder"
              >⠿</div>

              <div className="zone-left">
                <div className="zone-city">{zone.label || zone.city}</div>
                {offsetLabel && <div className="zone-offset">{offsetLabel}</div>}
              </div>

              <div className="zone-right" onClick={() => copyTime(zone, time, period)} title="Click to copy">
                <div className="zone-time">
                  {isCopied
                    ? <span className="copied-label">Copied!</span>
                    : <><span className="time-digits">{time}</span>{period && <span className="time-period">{period}</span>}</>
                  }
                </div>
                <div className="zone-day">
                  <span>{dayLabel}</span>
                  <span className="dot" style={{ background: color }} />
                </div>
              </div>

              <button className="remove-btn" onClick={() => removeZone(origIndex)} title="Remove">✕</button>
            </div>
          )
        })}

        <div className="add-zone-row">
          {showAddMenu ? (
            <div className="add-menu">
              <input
                autoFocus
                className="search-input"
                placeholder="Search city..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => e.key === 'Escape' && setShowAddMenu(false)}
              />
              <div className="search-results">
                {filteredTimezones.slice(0, 8).map((tz) => (
                  <div key={tz.city} className="search-result" onClick={() => addZone(tz)}>
                    {tz.label ? <><strong>{tz.label}</strong> <span style={{ opacity: 0.5, fontSize: '12px' }}>{tz.timezone}</span></> : tz.city}
                  </div>
                ))}
                {filteredTimezones.length === 0 && <div className="search-no-results">No results</div>}
              </div>
            </div>
          ) : (
            <button className="add-btn" onClick={() => setShowAddMenu(true)}>+</button>
          )}
        </div>
      </div>

      {/* Bottom bar */}
      <div className="bottom-bar">
        <div className="legend">
          {categories.map((cat) => (
            <span
              key={cat.key}
              className="legend-item legend-item-clickable"
              onClick={() => setEditingCategory(editingCategory === cat.key ? null : cat.key)}
              title="Click to customize"
            >
              <span className="dot" style={{ background: cat.color }} />
              {cat.label}

              {editingCategory === cat.key && (
                <div className="category-popover" ref={popoverRef} onClick={e => e.stopPropagation()}>
                  <div className="popover-row">
                    <label className="popover-label">Name</label>
                    <input
                      className="popover-input"
                      value={cat.label}
                      onChange={(e) => updateCategory(cat.key, { label: e.target.value })}
                      onKeyDown={(e) => e.key === 'Enter' && setEditingCategory(null)}
                      autoFocus
                    />
                  </div>
                  <div className="popover-row">
                    <label className="popover-label">Color</label>
                    <div className="color-picker-row">
                      <input
                        type="color"
                        className="color-picker"
                        value={cat.color}
                        onChange={(e) => updateCategory(cat.key, { color: e.target.value })}
                      />
                      <span className="color-hex">{cat.color}</span>
                    </div>
                  </div>
                  <div className="popover-presets">
                    {['#4ade80','#facc15','#f87171','#94a3b8','#60a5fa','#f97316','#c084fc','#34d399','#fb7185','#a3e635'].map(c => (
                      <span
                        key={c}
                        className="preset-dot"
                        style={{ background: c, outline: cat.color === c ? '2px solid var(--text-primary)' : 'none' }}
                        onClick={() => updateCategory(cat.key, { color: c })}
                      />
                    ))}
                  </div>
                </div>
              )}
            </span>
          ))}
        </div>
        <label className="toggle-24h">
          <input type="checkbox" checked={use24h} onChange={toggle24h} />
          <span>24h</span>
        </label>
      </div>
    </div>
  )
}
