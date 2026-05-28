import { Fragment, useMemo } from 'react'
import { Link, matchPath, useLocation } from 'react-router'

import { routes } from '@/application/core'

import { SidebarTrigger } from '@/library/ui/sidebar.tsx'
import { Separator } from '@/library/ui/separator.tsx'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/library/ui/breadcrumb.tsx'

function Header() {
  const location = useLocation()
  const { pathname, search } = location

  const breadcrumbs = useMemo(() => {
    const segments = pathname.split('/').filter(Boolean)

    if (segments.length === 0) {
      return [{ label: routes.main.label, to: routes.main.root, isCurrent: true }]
    }

    return segments.map((segment, index) => {
      const to = `/${segments.slice(0, index + 1).join('/')}`
      const isCurrent = index === segments.length - 1
      const routeLabel = Object.values(routes).find((r) => r.root === to || r.path === to)?.label ?? null
      let label = routeLabel ?? decodeURIComponent(segment)
      if (label.length > 0) label = label[0].toUpperCase() + label.slice(1)
      return { label, to, isCurrent }
    })
  }, [pathname])

  return (
    <header className='flex items-center justify-between w-full p-4 border-b sticky top-0 left-0 z-20 bg-[var(--background)]'>
      <div className='flex items-center gap-2'>
        <SidebarTrigger />
        <Separator orientation='vertical' />
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link to={{ pathname: routes.main.root, search }}>Seatrade</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>

            {breadcrumbs.map((item) => (
              <Fragment key={`${item.to}-${item.label}`}>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  {item.isCurrent ? (
                    <BreadcrumbPage>{item.label}</BreadcrumbPage>
                  ) : (
                    <BreadcrumbLink asChild>
                      <Link to={item.to}>{item.label}</Link>
                    </BreadcrumbLink>
                  )}
                </BreadcrumbItem>
              </Fragment>
            ))}
          </BreadcrumbList>
        </Breadcrumb>
      </div>
    </header>
  )
}

export { Header }
