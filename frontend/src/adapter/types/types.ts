export type ResourceStatus = 'idle' | 'loading' | 'ready' | 'error'

export type ResourceState<T, E = unknown> = {
  data: T | null
  status: ResourceStatus
  error: E | null
}

export type ITokens = {
  access_token: string
  token_type: string
  role: 'user' | 'admin'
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

export const PHASE = {
  Title:       'title',
  Playing:     'playing',
  Paused:      'paused',
  Docked:      'docked',
  PirateEvent: 'pirate-event',
  Win:         'win',
  Lose:        'lose',
} as const
export type GamePhase = typeof PHASE[keyof typeof PHASE]

export const PIRATE_CHOICE = {
  Fight: 'fight',
  Bribe: 'bribe',
  Flee:  'flee',
} as const
export type PirateEventChoice = typeof PIRATE_CHOICE[keyof typeof PIRATE_CHOICE]

export const TOAST_KIND = {
  Default: 'default',
  Gold:    'gold',
  Danger:  'danger',
} as const
export type ToastKind = typeof TOAST_KIND[keyof typeof TOAST_KIND]

export const PIRATE_MODE = {
  Drift: 'drift',
  Chase: 'chase',
} as const
export type PirateMode = typeof PIRATE_MODE[keyof typeof PIRATE_MODE]

export type IGood = {
  id: string
  name: string
  icon: string
  min: number
  max: number
}

export type IGoodItem = {
  id: string
  name: string
  icon: string
  minPrice: number
  maxPrice: number
  isActive: boolean
  createdAt: string
}

export type IGoodInput = {
  name: string
  icon: string
  minPrice: number
  maxPrice: number
}

export type IGoodPatch = Partial<IGoodInput & { isActive: boolean }>

export type IIconOption = {
  emoji: string
  label: string
}

export type DtoGoodItem = {
  id: string
  name: string
  icon: string
  min_price: number
  max_price: number
  is_active: boolean
  created_at: string
}

export type DtoGoodPayload = {
  name: string
  icon: string
  min_price: number
  max_price: number
}

export type DtoGoodPatch = Partial<DtoGoodPayload & { is_active: boolean }>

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
  mode: PirateMode
  speed: number
  cooldown: number
  bounceVx: number
  bounceVy: number
}

export type IToast = {
  id: number
  message: string
  kind: ToastKind
}
