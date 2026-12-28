import styles from './Armchair.module.css'

export type ArmchairState = 'free' | 'chosen' | 'taken' | 'blocked'

type ArmchairProps = { state: ArmchairState; number?: number }

export const Armchair = ({ state, number }: ArmchairProps) => (
  <svg className={styles.chair} data-state={state} viewBox="-22 -22 44 44" aria-hidden="true">
    {state === 'taken' ? (
      <path className={styles.outline} d="M-15-8V10a6 6 0 0 0 6 6H9a6 6 0 0 0 6-6V-8" />
    ) : (
      <>
        <g className={styles.frame}>
          <rect x="-20" y="-10" width="9" height="26" rx="4.5" />
          <rect x="11" y="-10" width="9" height="26" rx="4.5" />
          <rect x="-18" y="7" width="36" height="12" rx="6" />
        </g>
        <rect className={styles.cushion} x="-13" y="-16" width="26" height="26" rx="6" />
        <text className={styles.number} y="2">
          {number}
        </text>
      </>
    )}
  </svg>
)
