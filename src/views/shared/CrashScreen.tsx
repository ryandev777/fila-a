import { Brand } from './Brand'
import { Button } from './Button'
import { ScreenTitle } from './ScreenTitle'

export const CrashScreen = ({ onReload }: { onReload: () => void }) => (
  <main className="grid min-h-svh place-content-center justify-items-start gap-5 bg-room p-5 text-paper">
    <Brand />
    <div role="alert" className="max-w-96">
      <ScreenTitle level="h1">A loja parou</ScreenTitle>
      <p className="mt-2">
        O erro foi nosso e nada foi cobrado. Recarregue para voltar ao mapa e escolher os lugares de novo.
      </p>
    </div>
    <Button onClick={onReload}>Recarregar a loja</Button>
  </main>
)
