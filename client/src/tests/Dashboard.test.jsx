import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { AuthProvider } from '../context/AuthContext'
import { ThemeProvider } from '../context/ThemeContext'
import Dashboard from '../pages/Dashboard'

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

describe('Dashboard Page', () => {
  it('renders without crashing', () => {
    const { container } = renderWithProviders(<Dashboard />)
    expect(container.querySelector('div')).toBeTruthy()
  })
})
