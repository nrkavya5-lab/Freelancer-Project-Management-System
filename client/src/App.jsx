import React from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import { AuthProvider } from './context/AuthContext'
import { ThemeProvider } from './context/ThemeContext'
import Layout from './components/layout/Layout'
import Loader from './components/common/Loader'

const Dashboard = React.lazy(() => import('./pages/Dashboard'))
const Clients = React.lazy(() => import('./pages/Clients'))
const ClientDetail = React.lazy(() => import('./pages/ClientDetail'))
const Projects = React.lazy(() => import('./pages/Projects'))
const ProjectDetail = React.lazy(() => import('./pages/ProjectDetail'))
const Tasks = React.lazy(() => import('./pages/Tasks'))
const Calendar = React.lazy(() => import('./pages/Calendar'))
const Invoices = React.lazy(() => import('./pages/Invoices'))
const InvoiceDetail = React.lazy(() => import('./pages/InvoiceDetail'))
const Files = React.lazy(() => import('./pages/Files'))
const TimeTracking = React.lazy(() => import('./pages/TimeTracking'))
const Reports = React.lazy(() => import('./pages/Reports'))
const Settings = React.lazy(() => import('./pages/Settings'))
const ClientPortal = React.lazy(() => import('./pages/ClientPortal'))

function SuspenseWrapper({ children }) {
  return (
    <React.Suspense fallback={<Loader fullPage />}>
      {children}
    </React.Suspense>
  )
}

export default function App() {
  return (
    <Router>
      <ThemeProvider>
        <AuthProvider>
          <React.Suspense fallback={<Loader fullPage />}>
            <Routes>
              <Route element={<Layout />}>
                <Route path="/dashboard" element={<SuspenseWrapper><Dashboard /></SuspenseWrapper>} />
                <Route path="/clients" element={<SuspenseWrapper><Clients /></SuspenseWrapper>} />
                <Route path="/clients/:id" element={<SuspenseWrapper><ClientDetail /></SuspenseWrapper>} />
                <Route path="/projects" element={<SuspenseWrapper><Projects /></SuspenseWrapper>} />
                <Route path="/projects/:id" element={<SuspenseWrapper><ProjectDetail /></SuspenseWrapper>} />
                <Route path="/tasks" element={<SuspenseWrapper><Tasks /></SuspenseWrapper>} />
                <Route path="/calendar" element={<SuspenseWrapper><Calendar /></SuspenseWrapper>} />
                <Route path="/invoices" element={<SuspenseWrapper><Invoices /></SuspenseWrapper>} />
                <Route path="/invoices/:id" element={<SuspenseWrapper><InvoiceDetail /></SuspenseWrapper>} />
                <Route path="/files" element={<SuspenseWrapper><Files /></SuspenseWrapper>} />
                <Route path="/time-tracking" element={<SuspenseWrapper><TimeTracking /></SuspenseWrapper>} />
                <Route path="/reports" element={<SuspenseWrapper><Reports /></SuspenseWrapper>} />
                <Route path="/settings" element={<SuspenseWrapper><Settings /></SuspenseWrapper>} />
                <Route path="/client-portal" element={<SuspenseWrapper><ClientPortal /></SuspenseWrapper>} />
              </Route>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </React.Suspense>
          <ToastContainer
            position="top-right"
            autoClose={3000}
            hideProgressBar
            newestOnTop
            closeOnClick
            rtl={false}
            pauseOnFocusLoss={false}
            draggable
            pauseOnHover
            theme="colored"
          />
        </AuthProvider>
      </ThemeProvider>
    </Router>
  )
}
