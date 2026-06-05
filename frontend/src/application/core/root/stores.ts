import { Model, model, prop } from 'mobx-keystone'

import { env } from '@/application/core/config'
import { GoodsAdminStore } from '@/application/modules/admin/store'

import { installStoreLogging } from './debug'

@model('App')
class AppStore extends Model({
  admin: prop(() => new GoodsAdminStore({})),
}) {}

export const stores = new AppStore({})

if (env.VITE_DEBUG_STORE) installStoreLogging(stores)
