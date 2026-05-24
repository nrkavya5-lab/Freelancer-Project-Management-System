import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { AuthProvider } from '../context/AuthContext'
import { ThemeProvider } from '../context/ThemeContext'
import Login from '../pages/Login'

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

describe('Login Page', () => {
  it('renders login heading', () => {
    renderWithProviders(<Login />)
    expect(screen.getAllByText(/Welcome|Login|Sign/i).length).toBeGreaterThan(0)
  })

  it('shows email and password fields', () => {
    renderWithProviders(<Login />)
    expect(screen.getByPlaceholderText(/email/i)).toBeInTheDocument()
    expect(screen.getByPlaceholderText(/password/i)).toBeInTheDocument()
  })

  it('renders submit button', () => {
    renderWithProviders(<Login />)
    const btns = screen.getAllByRole('button')
    expect(btns.length).toBeGreaterThan(0)
  })
})
