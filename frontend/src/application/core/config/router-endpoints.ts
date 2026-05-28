const routes = {
  main: {
    root: '/',
    path: '/',
    label: 'Главная',
  },
  auth: {
    root: '/auth',
    path: '/auth',
    label: 'Авторизация',
  },
  register: {
    root: '/register',
    path: '/register',
    label: 'Регистрация',
  },
  not_found: {
    root: '/not-found',
    path: '/not-found',
    label: 'Не найдено',
  },
} as const

export { routes }
