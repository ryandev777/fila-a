import { Armchair } from './Armchair'
import styles from './SeatKey.module.css'

const meanings = [
  { state: 'free', label: 'Livre' },
  { state: 'chosen', label: 'Escolhido' },
  { state: 'taken', label: 'Ocupado' },
] as const

export const SeatKey = () => (
  <div className={styles.key}>
    {meanings.map(({ state, label }) => (
      <span key={state} className={styles.meaning}>
        <Armchair state={state} />
        {label}
      </span>
    ))}
  </div>
)
