import type { Ref } from 'react'
import type { GatewayErrorKind } from '../../models/gateway/errors'
import { BarButton } from '../shared/BarButton'
import { failureLabels } from './failureLabels'

type DevAreaToggleProps = {
  toggleRef: Ref<HTMLButtonElement>
  isOpen: boolean
  failure: GatewayErrorKind | undefined
  onToggle: () => void
}

export const DevAreaToggle = ({ toggleRef, isOpen, failure, onToggle }: DevAreaToggleProps) => (
  <BarButton
    ref={toggleRef}
    isLit={Boolean(failure)}
    aria-expanded={isOpen}
    aria-controls="area-dev"
    onClick={onToggle}
  >
    Área dev
    {failure && <span className="max-md:sr-only">: {failureLabels[failure].name.toLowerCase()}</span>}
  </BarButton>
)
