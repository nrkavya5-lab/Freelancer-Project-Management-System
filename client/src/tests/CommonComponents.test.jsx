import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { ThemeProvider } from '../context/ThemeContext'
import Loader from '../components/common/Loader'
import EmptyState from '../components/common/EmptyState'
import StatusBadge from '../components/common/StatusBadge'

function renderWithProviders(ui) {
  return render(
    <MemoryRouter>
      <ThemeProvider>
        {ui}
      </ThemeProvider>
    </MemoryRouter>
  )
}

describe('Common Components', () => {
  it('Loader renders without crashing', () => {
    const { container } = renderWithProviders(<Loader />)
    expect(container.querySelector('div')).toBeTruthy()
  })

  it('EmptyState renders title and message', () => {
    renderWithProviders(<EmptyState icon="📁" title="No Data" message="Nothing here yet." />)
    expect(screen.getByText('No Data')).toBeInTheDocument()
    expect(screen.getByText('Nothing here yet.')).toBeInTheDocument()
  })

  it('StatusBadge renders status text', () => {
    renderWithProviders(<StatusBadge status="active" />)
    expect(screen.getByText(/active/i)).toBeInTheDocument()
  })
})
