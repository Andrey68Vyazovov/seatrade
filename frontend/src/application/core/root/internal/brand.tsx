import { NavLink } from 'react-router'

import { routes } from '@/application/core'
import clsx from 'clsx'

function Brand({ className }: { className?: string }) {
  return (
    <p className={clsx('mb-5', className)}>
      <span className='text-xl font-bold'>Seatrade</span>
    </p>
  )
}

function BrandLink() {
  return (
    <NavLink className='mb-5' to={routes.main.root}>
      <span className='text-xl font-bold'>Seatrade</span>
    </NavLink>
  )
}
Brand.Link = BrandLink

export { Brand }
