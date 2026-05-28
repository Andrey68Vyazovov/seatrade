import { Link, Outlet, ScrollRestoration } from 'react-router'
import { Home } from 'lucide-react'

import { routes } from '@/application/core'

import { Header } from './header'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
} from '@/library/ui/sidebar.tsx'

const sidebar = [
  {
    title: 'Главная',
    url: routes.main.root,
    icon: Home,
  },
]

export function AppLayout() {
  return (
    <SidebarProvider>
      <div className='flex w-full flex-row'>
        <Sidebar collapsible='icon'>
          <SidebarHeader>
            <span className='text-sm font-bold px-2'>ST</span>
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupContent>
                <SidebarMenu>
                  {sidebar.map((item) => (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton asChild>
                        <Link to={item.url}>
                          <item.icon />
                          <span>{item.title}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
          <SidebarFooter />
        </Sidebar>

        <div className='relative flex w-full flex-1 flex-col items-center gap-3'>
          <Header />
          <div className='flex w-full flex-1 flex-col items-center gap-6 p-6'>
            <div className='flex w-full max-w-7xl flex-1 flex-col gap-6'>
              <Outlet />
            </div>
          </div>
        </div>

        <ScrollRestoration getKey={(loc) => loc.pathname} />
      </div>
    </SidebarProvider>
  )
}
