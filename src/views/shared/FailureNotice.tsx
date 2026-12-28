import type { GatewayErrorKind } from '../../models/gateway/errors'

const failures: Record<GatewayErrorKind, { title: string; text: string; pixText: string }> = {
  validation: {
    title: 'O pagamento não aceitou o pedido',
    text: 'Confira os lugares e seus dados e tente de novo.',
    pixText: 'O Pix continua aberto. Espere um pouco e tente de novo.',
  },
  authentication: {
    title: 'A loja está sem acesso ao pagamento',
    text: 'O token de teste falta ou venceu, e só quem cuida da loja pode trocar. Seu pedido continua aqui.',
    pixText:
      'O token de teste falta ou venceu, e só quem cuida da loja pode trocar. O Pix continua aberto.',
  },
  rateLimit: {
    title: 'Muitos pedidos em pouco tempo',
    text: 'O botão volta a funcionar quando a contagem terminar. Seu pedido continua aqui.',
    pixText: 'Os botões voltam a funcionar quando a contagem terminar. O Pix continua aberto.',
  },
  unavailable: {
    title: 'O pagamento está fora do ar',
    text: 'O problema não é com seus dados. Espere um pouco e tente de novo.',
    pixText: 'O Pix continua aberto. Espere um pouco e tente de novo.',
  },
  network: {
    title: 'A conexão caiu',
    text: 'Não dá para saber se o Pix foi criado. Veja sua internet antes de gerar outro.',
    pixText: 'O Pix continua aberto nesta tela. Veja sua internet e tente de novo.',
  },
  timeout: {
    title: 'O pagamento demorou demais',
    text: 'Foram 15 segundos sem resposta. Não dá para saber se o Pix foi criado, mas você pode gerar outro.',
    pixText: 'Foram 15 segundos sem resposta. O Pix continua aberto nesta tela: tente de novo.',
  },
  invalidResponse: {
    title: 'A resposta do pagamento não confere',
    text: 'Ela veio diferente do seu pedido, e por isso não foi usada. Tente de novo.',
    pixText: 'Ela veio diferente do esperado, e por isso não foi usada. O Pix continua aberto.',
  },
}

type FailureNoticeProps = { kind: GatewayErrorKind; isPixOpen?: boolean }

export const FailureNotice = ({ kind, isPixOpen = false }: FailureNoticeProps) => (
  <div role="alert" className="basis-full rounded-md bg-light p-3 text-sm">
    <p className="font-semibold">{failures[kind].title}</p>
    <p>{isPixOpen ? failures[kind].pixText : failures[kind].text}</p>
  </div>
)
