import { useEffect, useState } from 'react'
import { observer } from 'mobx-react-lite'
import { Pencil, Trash2 } from 'lucide-react'

import { G, btn, btnPrimary, panel } from '@/application/modules/game/theme'
import { goodsStore } from './store'
import type { UIGoodFormValues, UIGoodRow } from './view'

// ─── Icon Picker ─────────────────────────────────────────────────────────────

function IconPicker({ value, icons, onChange }: {
  value:    string
  icons:    { emoji: string; label: string }[]
  onChange: (emoji: string) => void
}) {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
      {icons.map(({ emoji, label }) => (
        <button
          key={emoji}
          type="button"
          title={label}
          onClick={() => onChange(emoji)}
          style={{
            width: 36, height: 36, fontSize: 18,
            background:     value === emoji ? 'rgba(255,255,255,0.12)' : G.surface,
            border:         `1px solid ${value === emoji ? G.gold : G.surfaceLine}`,
            borderRadius:   4,
            cursor:         'pointer',
            display:        'flex',
            alignItems:     'center',
            justifyContent: 'center',
            transition:     'all .1s',
          }}
        >
          {emoji}
        </button>
      ))}
    </div>
  )
}

// ─── Good Form ────────────────────────────────────────────────────────────────

const inputStyle: React.CSSProperties = {
  background:   'rgba(255,255,255,0.05)',
  border:       `1px solid ${G.panelLine}`,
  borderRadius: 3,
  color:        G.ink,
  fontFamily:   'inherit',
  fontSize:     13,
  padding:      '8px 10px',
  outline:      'none',
  width:        '100%',
  boxSizing:    'border-box',
}

const labelStyle: React.CSSProperties = {
  fontSize:      10,
  letterSpacing: '0.14em',
  textTransform: 'uppercase',
  color:         G.inkDim,
  display:       'block',
  marginBottom:  5,
}

function GoodForm({ title, initial, icons, onSave, error }: {
  title:   string
  initial: UIGoodFormValues
  icons:   { emoji: string; label: string }[]
  onSave:  (values: UIGoodFormValues) => void
  error:   string | null
}) {
  const [values, setValues] = useState<UIGoodFormValues>(initial)
  const set = (field: keyof UIGoodFormValues) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setValues(v => ({ ...v, [field]: e.target.value }))

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const min = parseInt(values.minPrice)
    const max = parseInt(values.maxPrice)
    if (!values.name.trim() || !values.icon) return
    if (isNaN(min) || min <= 0 || isNaN(max) || max < min) return
    onSave(values)
  }

  return (
    <form id="good-form" onSubmit={handleSubmit} style={{ ...panel, marginBottom: 2, display: 'flex', flexDirection: 'column', gap: 14 }}>
      <p style={{ margin: 0, fontSize: 11, letterSpacing: '0.14em', textTransform: 'uppercase', color: G.gold }}>
        {title}
      </p>
      <div>
        <label style={labelStyle}>Название</label>
        <input style={inputStyle} value={values.name} onChange={set('name')} autoFocus />
      </div>
      <div>
        <label style={labelStyle}>
          Иконка {values.icon && <span style={{ marginLeft: 6, fontSize: 18 }}>{values.icon}</span>}
        </label>
        <IconPicker value={values.icon} icons={icons} onChange={emoji => setValues(v => ({ ...v, icon: emoji }))} />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        <div>
          <label style={labelStyle}>Мин. цена</label>
          <input style={inputStyle} type="number" min={1} value={values.minPrice} onChange={set('minPrice')} />
        </div>
        <div>
          <label style={labelStyle}>Макс. цена</label>
          <input style={inputStyle} type="number" min={1} value={values.maxPrice} onChange={set('maxPrice')} />
        </div>
      </div>
      {error && <p style={{ margin: 0, fontSize: 11, color: G.danger }}>{error}</p>}
    </form>
  )
}

// ─── Goods Table ──────────────────────────────────────────────────────────────

function GoodsTable({ goods, onEdit, onToggle, onDelete }: {
  goods:    UIGoodRow[]
  onEdit:   (id: string) => void
  onToggle: (id: string) => void
  onDelete: (id: string) => void
}) {
  const col  = (flex: number): React.CSSProperties => ({ flex, padding: '10px 12px', fontSize: 12, color: G.ink, minWidth: 0 })
  const head = (flex: number): React.CSSProperties => ({ flex, fontSize: 11, letterSpacing: '0.14em', textTransform: 'uppercase', color: G.inkDim, padding: '8px 12px', minWidth: 0 })

  if (goods.length === 0) {
    return <div style={{ textAlign: 'center', padding: '40px 0', color: G.inkDim, fontSize: 13 }}>Товаров нет</div>
  }

  return (
    <div>
      <div style={{ display: 'flex', borderBottom: `1px solid ${G.panelLine}` }}>
        <div style={head(0.5)}>Иконка</div>
        <div style={head(2)}>Название</div>
        <div style={head(1.5)}>Цена</div>
        <div style={head(1.5)}>Статус</div>
        <div style={head(1)}>Действия</div>
      </div>
      {goods.map((g, i) => (
        <div
          key={g.id}
          style={{
            display: 'flex', alignItems: 'center',
            borderBottom: `1px solid ${i < goods.length - 1 ? G.panelLine : 'transparent'}`,
            opacity:    g.isActive ? 1 : 0.5,
            transition: 'opacity .15s',
          }}
        >
          <div style={{ ...col(0.5), fontSize: 22 }}>{g.icon}</div>
          <div style={col(2)}>{g.name}</div>
          <div style={{ ...col(1.5), color: G.inkDim }}>{g.priceRange}</div>
          <div style={col(1.5)}>
            <button
              onClick={() => onToggle(g.id)}
              style={{
                background:    'transparent',
                border:        `1px solid ${g.isActive ? G.ok : G.panelLine}`,
                borderRadius:  3,
                color:         g.isActive ? G.ok : G.inkDim,
                fontSize: 9, letterSpacing: '0.12em', textTransform: 'uppercase',
                padding: '3px 8px', cursor: 'pointer',
              }}
            >
              {g.isActive ? 'Активен' : 'Скрыт'}
            </button>
          </div>
          <div style={{ ...col(1), display: 'flex', gap: 4 }}>
            <button onClick={() => onEdit(g.id)}   style={{ ...btn, padding: '5px 7px', border: 'none', lineHeight: 0 }} title="Редактировать"><Pencil size={13} /></button>
            <button onClick={() => onDelete(g.id)} style={{ ...btn, padding: '5px 7px', border: 'none', color: G.danger, lineHeight: 0 }} title="Удалить"><Trash2 size={13} /></button>
          </div>
        </div>
      ))}
    </div>
  )
}

// ─── Goods Tab ────────────────────────────────────────────────────────────────

const GoodsTab = observer(() => {
  useEffect(() => { goodsStore.init() }, [])

  const {
    loading, goods, icons, mode, formTitle, formValues, error,
    onOpenCreate, onOpenEdit, onClose, onSave, onToggle, onDelete,
  } = goodsStore.view

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <span style={{ fontSize: 11, letterSpacing: '0.16em', textTransform: 'uppercase', color: G.inkDim }}>
          {loading ? '...' : `${goods.length} товаров`}
        </span>
        {mode === 'list' ? (
          <button style={{ ...btnPrimary, padding: '7px 16px', fontSize: 11 }} onClick={onOpenCreate}>
            + Добавить
          </button>
        ) : (
          <div style={{ display: 'flex', gap: 8 }}>
            <button form="good-form" type="submit" style={{ ...btnPrimary, padding: '7px 16px', fontSize: 11 }}>
              Сохранить
            </button>
            <button type="button" style={{ ...btn, padding: '7px 16px', fontSize: 11 }} onClick={onClose}>
              Отмена
            </button>
          </div>
        )}
      </div>

      {mode !== 'list' && (
        <GoodForm
          key={mode}
          title={formTitle}
          initial={formValues}
          icons={icons}
          onSave={onSave}
          error={error}
        />
      )}

      <div style={{ ...panel, padding: 0, overflow: 'hidden' }}>
        {loading && <div style={{ padding: 24, textAlign: 'center', color: G.inkDim, fontSize: 12 }}>Загрузка...</div>}
        {!loading && (
          <GoodsTable
            goods={goods}
            onEdit={onOpenEdit}
            onToggle={onToggle}
            onDelete={onDelete}
          />
        )}
      </div>
    </div>
  )
})

export { GoodsTab }
