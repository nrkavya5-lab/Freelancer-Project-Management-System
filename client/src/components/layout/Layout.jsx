import { useState, useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Sidebar from './Sidebar'
import Navbar from './Navbar'
import MobileNav from './MobileNav'

const s = {
  layout: {
    display: 'flex',
    minHeight: '100vh',
  },
  mainWrapper: (sidebarCollapsed, isTablet) => ({
    flex: 1,
    marginLeft: isTablet ? 0 : sidebarCollapsed ? 70 : 'var(--sidebar-width)',
    marginTop: 'var(--navbar-height)',
    transition: 'margin-left 0.3s ease',
    display: 'flex',
    flexDirection: 'column',
    minHeight: 'calc(100vh - var(--navbar-height))',
    background: 'var(--bg-primary)',
  }),
  content: {
    flex: 1,
    animation: 'fadeIn 0.3s ease',
    position: 'relative',
  },
}

function useBreakpoints() {
  const [bp, setBp] = useState({
    isMobile: window.innerWidth < 576,
    isTablet: window.innerWidth < 768,
  })
  useEffect(() => {
    function handleResize() {
      setBp({
        isMobile: window.innerWidth < 576,
        isTablet: window.innerWidth < 768,
      })
    }
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])
  return bp
}

export default function Layout() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false)
  const { isMobile, isTablet } = useBreakpoints()
  const location = useLocation()
  const collapsedOrOverlay = isTablet ? false : sidebarCollapsed

  useEffect(() => {
    setMobileSidebarOpen(false)
  }, [location.pathname])

  return (
    <div style={s.layout}>
      <Sidebar
        collapsed={collapsedOrOverlay}
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
        mobileOpen={mobileSidebarOpen}
        onMobileClose={() => setMobileSidebarOpen(false)}
        isMobile={isTablet}
      />

      <div style={s.mainWrapper(collapsedOrOverlay, isTablet)} className="main-wrapper">
        <Navbar
          isMobile={isTablet}
          sidebarCollapsed={sidebarCollapsed}
          onToggleSidebar={() => {
            if (isTablet) {
              setMobileSidebarOpen(true)
            } else {
              setSidebarCollapsed(!sidebarCollapsed)
            }
          }}
        />

        <main style={s.content} className="main-content">
          <Outlet />
        </main>
      </div>

      {isMobile && <MobileNav />}
    </div>
  )
}
