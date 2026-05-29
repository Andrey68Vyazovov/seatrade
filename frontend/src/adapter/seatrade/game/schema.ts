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
}
