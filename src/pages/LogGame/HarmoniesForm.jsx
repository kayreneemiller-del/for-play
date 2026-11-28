import { useState } from 'react'
import PillButton from '../../components/PillButton'
import {
  HARMONIES,
  HARMONIES_LANDSCAPES,
  HARMONIES_ANIMAL_SLOTS,
} from '../../constants/games'
import { KAYRA, MAT } from '../../constants/players'
import { usePlayerLabels } from '../../context/CoupleContext'

const today = () => new Date().toISOString().slice(0, 10)
const sum = (arr) => arr.reduce((s, v) => s + (v ?? 0), 0)

const emptyPlayer = () => ({
  ...Object.fromEntries(HARMONIES_LANDSCAPES.map((l) => [l.key, null])),
  animals: Array(HARMONIES_ANIMAL_SLOTS).fill(null),
})

const habitatTotal = (p) => sum(HARMONIES_LANDSCAPES.map((l) => p[l.key]))
const animalTotal = (p) => sum(p.animals)

// Compact numeric cell, sized to fit two pads side by side on a phone.
function Cell({ value, onChange }) {
  return (
    <input
      type="text"
      inputMode="numeric"
      pattern="[0-9]*"
      value={value ?? ''}
      onChange={(e) => {
        const raw = e.target.value.replace(/[^0-9]/g, '')
        onChange(raw === '' ? null : parseInt(raw, 10))
      }}
      className="bg-surface-2 border border-white/20 rounded-lg text-lg font-mono tabular text-white text-center focus:outline-none focus:border-gold w-full h-10"
    />
  )
}

export default function HarmoniesForm({ onSave }) {
  const playerLabels = usePlayerLabels()
  const [scores, setScores] = useState({ [KAYRA]: emptyPlayer(), [MAT]: emptyPlayer() })
  const [date, setDate] = useState(today())
  const [notes, setNotes] = useState('')

  const setScore = (player, key, val) =>
    setScores((prev) => ({ ...prev, [player]: { ...prev[player], [key]: val } }))

  const setAnimal = (player, i, val) =>
    setScores((prev) => {
      const animals = prev[player].animals.slice()
      animals[i] = val
      return { ...prev, [player]: { ...prev[player], animals } }
    })

  const totals = {}
  for (const p of [KAYRA, MAT]) {
    const habitats = habitatTotal(scores[p])
    const animals = animalTotal(scores[p])
    totals[p] = { habitats, animals, total: habitats + animals }
  }

  const outcome =
    totals[KAYRA].total > totals[MAT].total ? KAYRA
      : totals[MAT].total > totals[KAYRA].total ? MAT
        : 'tie'

  const outcomeLabel = outcome === 'tie' ? "It's a tie!" : `${playerLabels[outcome]} wins!`
  const outcomeColor =
    outcome === KAYRA ? 'text-teal' : outcome === MAT ? 'text-magenta' : 'text-cream/60'

  const handleSubmit = () => {
    const build = (p) => {
      const s = scores[p]
      return {
        ...Object.fromEntries(HARMONIES_LANDSCAPES.map((l) => [l.key, s[l.key]])),
        animals: s.animals,
        animal_cards: totals[p].animals,
        habitats: totals[p].habitats,
        total: totals[p].total,
      }
    }
    onSave({
      gameId: HARMONIES,
      date,
      notes,
      scores: { [KAYRA]: build(KAYRA), [MAT]: build(MAT) },
      outcome,
    })
  }

  const Pad = ({ player, color }) => {
    const t = totals[player]
    return (
      <div className="bg-surface rounded-2xl overflow-hidden border border-white/10 flex flex-col">
        <div className={`px-3 py-2 bg-surface-2 border-b border-white/10 text-center text-xs font-bold uppercase tracking-wider ${color}`}>
          {playerLabels[player]}
        </div>

        {/* Landscapes */}
        <div className="px-3 pt-2 text-[10px] text-cream/50 uppercase tracking-wider">Landscapes</div>
        {HARMONIES_LANDSCAPES.map((cat) => (
          <div key={cat.key} className="flex items-center gap-2 px-3 py-1" style={{ background: cat.bg }}>
            <span className="text-xl w-7 text-center" title={cat.label}>{cat.icon}</span>
            <Cell value={scores[player][cat.key]} onChange={(v) => setScore(player, cat.key, v)} />
          </div>
        ))}

        {/* Animal cards */}
        <div className="px-3 pt-3 text-[10px] text-cream/50 uppercase tracking-wider">Animal cards</div>
        {scores[player].animals.map((val, i) => (
          <div key={i} className="flex items-center gap-2 px-3 py-1">
            <span className="text-xs text-cream/40 w-7 text-center">{i + 1}</span>
            <Cell value={val} onChange={(v) => setAnimal(player, i, v)} />
          </div>
        ))}

        {/* Pad bottom: habitats + animals = total */}
        <div className="mt-2 px-3 py-3 bg-surface-2 border-t border-white/10 text-center">
          <div className="flex items-center justify-center gap-2 text-sm font-mono tabular text-cream/70">
            <span title="Habitats">{t.habitats}</span>
            <span className="text-cream/40">+</span>
            <span title="Animals">{t.animals}</span>
          </div>
          <div className="text-[10px] text-cream/40 uppercase tracking-wider">habitats + animals</div>
          <div className={`text-3xl font-mono font-bold tabular mt-1 ${color}`}>= {t.total}</div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <p className="text-xs text-cream/50">
        Fill in each player's pad top to bottom: one total per landscape, then the score of each animal card
        (the lowest number still showing on its track).
      </p>

      <div className="grid grid-cols-2 gap-2 items-start">
        {Pad({ player: KAYRA, color: 'text-teal' })}
        {Pad({ player: MAT, color: 'text-magenta' })}
      </div>

      <div className={`text-center text-lg font-display ${outcomeColor}`}>{outcomeLabel}</div>

      <div className="flex flex-col gap-1">
        <label className="text-xs text-cream/70 uppercase tracking-wider">Date Played</label>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="bg-surface-2 border border-white/20 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-gold w-full"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-xs text-cream/70 uppercase tracking-wider">Notes (optional)</label>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Any memorable moments?"
          rows={2}
          className="bg-surface-2 border border-white/20 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-gold resize-none"
        />
      </div>

      <PillButton variant="gold" onClick={handleSubmit} className="w-full justify-center">
        Save Round
      </PillButton>
    </div>
  )
}
