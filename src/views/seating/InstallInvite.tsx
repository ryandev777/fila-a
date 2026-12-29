import { TextButton } from '../shared/TextButton'

export type InstallOffer = { isOffered: boolean; accept: () => void; dismiss: () => void }

export const InstallInvite = ({ accept, dismiss }: InstallOffer) => (
  <section className="px-5 text-paper xl:order-first xl:p-0" aria-label="Instalar a loja">
    <p className="text-sm">Leve a Fila A para a tela inicial. Ela abre até sem internet.</p>
    <div className="flex gap-5">
      <TextButton onClick={accept}>Instalar</TextButton>
      <TextButton onClick={dismiss}>Agora não</TextButton>
    </div>
  </section>
)
