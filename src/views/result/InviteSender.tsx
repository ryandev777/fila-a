import type { Invite } from '../../models/invite'
import { InviteStub } from '../shared/InviteStub'
import { TextButton } from '../shared/TextButton'

export type Inviter = {
  sent: { seatId: string; link: string; isCopied: boolean } | undefined
  send: (invite: Invite) => Promise<void>
}

export const InviteSender = ({ invite, sent, send }: Inviter & { invite: Invite }) => (
  <InviteStub seatId={invite.seatId}>
    <div className="flex flex-wrap items-center justify-between gap-x-5">
      <p className="font-semibold">O lugar ao lado está livre</p>
      <TextButton onClick={() => void send(invite)}>
        Chamar alguém<span className="sr-only"> para a {invite.seatId}</span>
      </TextButton>
    </div>
    <p role="status" className="text-sm">
      {sent?.seatId === invite.seatId && sent.isCopied && 'Link copiado. Mande para quem vai com você.'}
      {sent?.seatId === invite.seatId && !sent.isCopied && (
        <>
          Não deu para copiar. O link é este: <span className="wrap-anywhere select-all">{sent.link}</span>
        </>
      )}
    </p>
  </InviteStub>
)
