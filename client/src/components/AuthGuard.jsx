import { Outlet } from 'react-router-dom'

export default function AuthGuard({ children }) {
  return children || <Outlet />
}
