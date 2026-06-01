import type { RequestInput } from '@/library/api'

export const gameSchema = {
  start: {
    url: 'game/start',
    method: 'post' as const,
    request: undefined as unknown as RequestInput<never, never, never>,
    response: undefined as unknown as { gold: number },
  },
  sync: {
    url: 'game/sync',
    method: 'post' as const,
    request: undefined as unknown as RequestInput<never, never, { delta: number }>,
    response: undefined as unknown as { gold: number; game_over: boolean },
  },
  listGoods: {
    url: 'goods',
    method: 'get' as const,
    request: undefined as unknown as RequestInput<never, never, never>,
    response: undefined as unknown as Array<{ id: string; name: string; icon: string; min_price: number; max_price: number }>,
  },
}
