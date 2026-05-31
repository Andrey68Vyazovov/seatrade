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
  admin: {
    root: '/admin',
    path: '/admin',
    label: 'Адмиралтейство',
  },
  not_found: {
    root: '/not-found',
    path: '/not-found',
    label: 'Не найдено',
  },
} as const

export { routes }
