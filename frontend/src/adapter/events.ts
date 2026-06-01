import Mitt from '@/library/models/mitt'

import type {
  AuthCredentialsInput,
  ITokens,
  IUser,
  UpdatePasswordInput,
  PirateEventChoice,
  IGoodItem,
  IGoodPayload,
  IGoodPatch,
  IIconOption,
} from './types'

export type Events = {
  'auth.register': (input: AuthCredentialsInput) => Promise<ITokens>
  'auth.login':    (input: AuthCredentialsInput) => Promise<ITokens>
  'auth.refresh':  () => Promise<ITokens>
  'auth.logout':   () => Promise<void>

  'user.read':   () => Promise<IUser>
  'user.update': (input: UpdatePasswordInput) => Promise<IUser>
  'user.delete': () => Promise<void>

  'game.start':          () => Promise<void>
  'game.reset':          () => Promise<void>
  'game.toggle-pause':   () => Promise<void>
  'game.dock':           () => Promise<void>
  'game.undock':         () => Promise<void>
  'game.repair':         () => Promise<void>
  'game.trade.buy':      (goodId: string) => Promise<void>
  'game.trade.sell':     (goodId: string) => Promise<void>
  'game.pirate.resolve': (choice: PirateEventChoice) => Promise<void>

  'admin.goods.list':   () => Promise<IGoodItem[]>
  'admin.goods.icons':  () => Promise<IIconOption[]>
  'admin.goods.create': (data: IGoodPayload) => Promise<IGoodItem>
  'admin.goods.update': (data: { id: string } & IGoodPatch) => Promise<IGoodItem>
  'admin.goods.delete': (id: string) => Promise<void>
}

const mitt = new Mitt<Events>()

export { mitt }
