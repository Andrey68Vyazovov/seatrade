import { onActionMiddleware, onPatches } from 'mobx-keystone'

// Пишет в консоль вызовы @modelAction/@modelFlow и патчи мутаций для всего
// поддерева root. Включается через VITE_DEBUG_STORE — см. config/env.ts.
export function installStoreLogging(root: object): void {
  onActionMiddleware(root, {
    onStart(call) {
      console.group(`▶ ${call.actionName}`, call.args)
    },
    onFinish() {
      console.groupEnd()
    },
  })

  onPatches(root, (patches) => {
    for (const p of patches) {
      console.log(`  patch [${p.op}] ${p.path.join('/')}`, ...('value' in p ? ['→', p.value] : []))
    }
  })
}
