import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { concert } from '../models/concert'
import { createTicketPdf } from '../models/ticketPdf'
import { describePurchase } from '../models/visitors'
import { useTicketFile } from './useTicketFile'

vi.mock('../models/ticketPdf')

const ticket = describePurchase({
  id: 'payments_44747429c16a4829',
  concert,
  seatIds: ['C4'],
  holder: 'Rita Prado',
})
const article = document.createElement('article')
const pdf = new File(['pdf'], 'ingresso-C16A4829.pdf', { type: 'application/pdf' })
const share = vi.fn<(data: ShareData) => Promise<void>>()

const allowSharing = (isAllowed: boolean) =>
  vi.stubGlobal('navigator', {
    canShare: ({ files }: ShareData) => isAllowed && files?.[0]?.type === 'application/pdf',
    share,
  })

beforeEach(() => {
  vi.mocked(createTicketPdf).mockResolvedValue(pdf)
  share.mockResolvedValue(undefined)
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.resetAllMocks()
  vi.restoreAllMocks()
})

it('baixa o PDF com o código do ingresso no nome', async () => {
  let downloaded = ''
  vi.stubGlobal('URL', { createObjectURL: () => 'blob:ingresso', revokeObjectURL: vi.fn() })
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
    downloaded = `${this.download} de ${this.href}`
  })
  const { result } = renderHook(useTicketFile)
  await act(() => result.current.onDownload(ticket, article))
  expect(createTicketPdf).toHaveBeenCalledWith(ticket, article)
  expect(downloaded).toBe('ingresso-C16A4829.pdf de blob:ingresso')
  expect(result.current.failedId).toBeUndefined()
})

it('só oferece compartilhar quando o aparelho aceita PDF', () => {
  allowSharing(false)
  expect(renderHook(useTicketFile).result.current.canShare).toBe(false)
  allowSharing(true)
  expect(renderHook(useTicketFile).result.current.canShare).toBe(true)
  vi.stubGlobal('navigator', {})
  expect(renderHook(useTicketFile).result.current.canShare).toBe(false)
})

it('compartilha o PDF e aceita a desistência sem acusar erro', async () => {
  allowSharing(true)
  const { result } = renderHook(useTicketFile)
  await act(() => result.current.onShare(ticket, article))
  expect(share.mock.calls[0]?.[0]).toEqual({ files: [pdf], title: 'Ingresso para Quarteto Meia-Luz' })

  share.mockRejectedValueOnce(new DOMException('desistiu', 'AbortError'))
  await act(() => result.current.onShare(ticket, article))
  expect(result.current.failedId).toBeUndefined()
})

it('avisa em qual ingresso o PDF falhou e esquece ao tentar de novo', async () => {
  allowSharing(true)
  const { result } = renderHook(useTicketFile)
  vi.mocked(createTicketPdf).mockRejectedValueOnce(new Error('sem memória'))
  await act(() => result.current.onShare(ticket, article))
  expect(result.current.failedId).toBe(ticket.id)

  await act(() => result.current.onShare(ticket, article))
  expect(result.current.failedId).toBeUndefined()
})
