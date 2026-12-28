import { mockGateway } from './mockGateway'
import { stagingGateway } from './stagingGateway'

export type GatewayMode = 'mock' | 'staging'

export const gatewayMode: GatewayMode =
  import.meta.env.VITE_GATEWAY_MODE === 'staging' ? 'staging' : 'mock'

export const gateway = gatewayMode === 'staging' ? stagingGateway : mockGateway
