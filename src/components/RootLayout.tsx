import { Outlet } from 'react-router-dom'
import { SidebarProvider } from "./ui/sidebar"
import { ErrorBoundary } from './ErrorBoundary'
import { ThemeProvider } from '@/providers/ThemeProvider'
import { ThemeQueryParamSync } from '@/providers/ThemeQueryParamSync'
import { MembershipHueSync } from '@/providers/MembershipHueSync'
import LavaBackground from './LavaBackground'
import { lazy, Suspense } from 'react'

// sonner is one of the largest pieces of the entry chunk and draws nothing until
// there is a toast, so it loads beside the app instead of in front of it. The
// import starts here, at module evaluation, not on first render: a toast fired
// before the Toaster has mounted is dropped, and this keeps that window to the
// first moments of boot.
const toasterModule = import('./ui/sonner')
const Toaster = lazy(() => toasterModule.then((m) => ({ default: m.Toaster })))

export default function RootLayout() {

  return (
    <ThemeProvider>
    <MembershipHueSync />
    <ThemeQueryParamSync />
    <LavaBackground className="fixed inset-0 -z-10" dull />
    <SidebarProvider>
          <ErrorBoundary>
            <Outlet />
          </ErrorBoundary>
    </SidebarProvider>
    {/* Every toast in the app (toastError included) renders here; without it they were silently dropped. */}
    <Suspense fallback={null}><Toaster richColors closeButton /></Suspense>
    </ThemeProvider>
  )
}


export const ErrorLayout = ({ children }: { children: React.ReactNode }) => {

  return (
    <ThemeProvider>
    <SidebarProvider>
      <ErrorBoundary>
        {children}
      </ErrorBoundary>
    </SidebarProvider>
    <Suspense fallback={null}><Toaster richColors closeButton /></Suspense>
    </ThemeProvider>
  )
}
