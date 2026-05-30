export const gameMessages = {
  repair: {
    alreadyFull:    'Корпус уже цел',
    notEnoughGold:  'Не хватает золота',
    success:        (cost: number) => `Корпус починен · −${cost}зл`,
  },

  trade: {
    bought: (name: string, price: number) => `Куплено: ${name} · −${price}зл`,
    sold:   (name: string, price: number) => `Продано: ${name} · +${price}зл`,
  },

  pirate: {
    fightLost:          (pct: number) => `Бой проигран · потеряно ${pct}% груза`,
    fightWon:           'Отбились! Груз цел',
    notEnoughGoldBribe: 'Не хватает золота на откуп',
    bribed:             (cost: number) => `Откупились · −${cost}зл`,
    fleeLost:           (pct: number) => `Ушли, но потеряли ${pct}% груза`,
    fleeWon:            'Оторвались! Груз цел',
  },

  storm: {
    cargoLost: (name: string) => `Шторм! Потеряно: ${name}`,
    holdEmpty: 'Шторм! Трюм пуст — груз не пострадал',
  },

  find: (reward: number) => `Обломки у борта · +${reward}зл`,

  endgame: {
    treasuryEmpty: 'Казна пуста!',
    wreck:         'Корабль идёт ко дну!',
  },
}
