import type { Ref } from 'react'
import type { GatewayErrorKind } from '../../models/gateway/errors'
import { BarButton } from '../shared/BarButton'
import { failureLabels } from './failureLabels'

type BackstageToggleProps = {
  toggleRef: Ref<HTMLButtonElement>
  isOpen: boolean
  failure: GatewayErrorKind | undefined
  onToggle: () => void
}

export const BackstageToggle = ({ toggleRef, isOpen, failure, onToggle }: BackstageToggleProps) => (
  <BarButton
    ref={toggleRef}
    isLit={Boolean(failure)}
    aria-expanded={isOpen}
    aria-controls="bastidores"
    onClick={onToggle}
  >
    Bastidores
    {failure && <span className="max-md:sr-only">: {failureLabels[failure].name.toLowerCase()}</span>}
  </BarButton>
)
