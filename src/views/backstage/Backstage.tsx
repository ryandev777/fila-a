import type { ComponentProps, Ref } from 'react'
import type { GatewayMode } from '../../models/gateway'
import { ScreenTitle } from '../shared/ScreenTitle'
import { AudienceView } from './AudienceView'
import { CallSheet } from './CallSheet'
import { FailureBoard } from './FailureBoard'

const focusTitle = (title: HTMLHeadingElement | null) => title?.focus({ preventScroll: true })

const introductions: Record<GatewayMode, string> = {
  mock: 'A falha escolhida acontece uma vez só.',
  staging: 'Estas chamadas vão de verdade para o ambiente de testes.',
}

type BackstageProps = ComponentProps<typeof AudienceView> &
  ComponentProps<typeof FailureBoard> &
  ComponentProps<typeof CallSheet> & { panelRef: Ref<HTMLElement>; mode: GatewayMode; onClose: () => void }

export const Backstage = ({
  panelRef,
  mode,
  rows,
  selectedIds,
  isPlaying,
  failure,
  onChoose,
  calls,
  maxRequests,
  onClose,
}: BackstageProps) => (
  <section
    ref={panelRef}
    id="bastidores"
    className="fixed top-notice left-0 z-10 flex h-stage w-full flex-col overflow-y-auto overscroll-contain bg-night pl-edge-left text-paper transition-transform duration-camera ease-camera [view-transition-name:backstage] md:w-[calc(22.5rem+var(--spacing-edge-left))] starting:-translate-x-full"
    aria-labelledby="titulo-bastidores"
  >
    <AudienceView rows={rows} selectedIds={selectedIds} isPlaying={isPlaying} />
    <div className="flex grow flex-col gap-5 p-5">
      <div>
        <ScreenTitle ref={focusTitle} id="titulo-bastidores">
          Bastidores
        </ScreenTitle>
        <p className="mt-2">{introductions[mode]}</p>
      </div>
      {mode === 'mock' && <FailureBoard failure={failure} onChoose={onChoose} />}
      <CallSheet calls={calls} maxRequests={maxRequests} />
      <button
        type="button"
        className="sticky bottom-0 -mx-5 mt-auto -mb-5 min-h-14 cursor-pointer border-t border-room-far bg-night pb-edge-bottom font-semibold text-light transition-colors hover:bg-room focus-visible:-outline-offset-3 md:hidden"
        onClick={onClose}
      >
        Voltar à loja
      </button>
    </div>
  </section>
)
