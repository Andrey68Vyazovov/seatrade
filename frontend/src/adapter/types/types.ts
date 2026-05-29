export type ResourceStatus = 'idle' | 'loading' | 'ready' | 'error'

export type ResourceState<T, E = unknown> = {
  data: T | null
  status: ResourceStatus
  error: E | null
}

export type ITokens = {
  access_token: string
  refresh_token: string
  token_type: string
}

export type IUser = {
  id: string
  username: string
  email?: string
  avatar?: string
  role?: 'user' | 'guest'
  created_at: string
}

export type AuthCredentialsInput = {
  username: string
  password: string
}

export type RefreshTokensInput = {
  refresh_token: string
}

export type UpdatePasswordInput = {
  old_password: string
  new_password: string
}

// ---- Game

export type GamePhase =
  | 'title'
  | 'playing'
  | 'paused'
  | 'docked'
  | 'pirate-event'
  | 'win'
  | 'lose'

export type IGood = {
  id: string
  name: string
  icon: string
  min: number
  max: number
}

export type IPort = {
  id: string
  name: string
  x: number
  y: number
  prices: Record<string, number>
}

export type IPlayer = {
  x: number
  y: number
  vx: number
  vy: number
  heading: number
  hull: number
  gold: number
  hold: string[]
  holdCap: number
  maxSpeed: number
}

export type IPirate = {
  x: number
  y: number
  heading: number
  targetHeading: number
  driftTimer: number
  mode: 'drift' | 'chase'
  speed: number
  cooldown: number
  bounceVx: number
  bounceVy: number
}

export type PirateEventChoice = 'fight' | 'bribe' | 'flee'

export type IToast = {
  id: number
  message: string
  kind: 'default' | 'gold' | 'danger'
}
