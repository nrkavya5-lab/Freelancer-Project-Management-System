import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { AuthProvider } from '../context/AuthContext'
import { ThemeProvider } from '../context/ThemeContext'
import Sidebar from '../components/layout/Sidebar'
import Navbar from '../components/layout/Navbar'
import MobileNav from '../components/layout/MobileNav'

function renderWithProviders(ui) {
  return render(
    <MemoryRouter>
      <ThemeProvider>
        <AuthProvider>
          {ui}
        </AuthProvider>
      </ThemeProvider>
    </MemoryRouter>
  )
}

describe('Layout Components', () => {
  it('Sidebar renders nav links', () => {
    renderWithProviders(<Sidebar />)
    const links = screen.getAllByRole('link')
    expect(links.length).toBeGreaterThan(0)
  })

  it('Navbar renders with profile area', () => {
    renderWithProviders(<Navbar />)
    expect(screen.getByTitle(/notifications/i)).toBeInTheDocument()
  })

  it('MobileNav renders bottom navigation', () => {
    renderWithProviders(<MobileNav />)
    expect(screen.getByText(/More/i)).toBeInTheDocument()
  })
})
