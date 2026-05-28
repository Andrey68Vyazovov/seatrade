import { Link } from 'react-router'

import { routes } from '@/application/core'

function Page404() {
  return (
    <div className='min-h-screen flex flex-col items-center justify-center gap-4'>
      <h1 className='text-4xl font-bold'>404</h1>
      <p className='text-muted-foreground'>Страница не найдена</p>
      <Link to={routes.main.root} className='text-primary underline'>
        На главную
      </Link>
    </div>
  )
}

export { Page404 }
