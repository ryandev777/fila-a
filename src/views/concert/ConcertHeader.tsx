import type { Concert } from '../../models/concert'
import styles from './ConcertHeader.module.css'

export const ConcertHeader = ({ concert }: { concert: Concert }) => (
  <header className={styles.header}>
    <h1 className={styles.name}>{concert.name}</h1>
    <p>{concert.description}</p>
    <p>
      {concert.date}, {concert.venue}
    </p>
  </header>
)
