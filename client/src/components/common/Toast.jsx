import { ToastContainer, toast as t } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'

export function ToastProvider() {
  return (
    <ToastContainer
      position="top-right"
      autoClose={3000}
      hideProgressBar
      newestOnTop
      closeOnClick
      pauseOnFocusLoss={false}
      draggable
      pauseOnHover
      style={{ fontSize: 14 }}
      toastStyle={{
        borderRadius: 'var(--border-radius, 8px)',
        boxShadow: 'var(--shadow-lg, 0 10px 15px rgba(0,0,0,0.1))',
        background: 'var(--bg-card, #fff)',
        color: 'var(--text-primary, #111827)'
      }}
    />
  )
}

export const toast = {
  success: (msg, opts) => t.success(msg, { icon: '✅', ...opts }),
  error: (msg, opts) => t.error(msg, { icon: '❌', ...opts }),
  info: (msg, opts) => t.info(msg, { icon: 'ℹ️', ...opts }),
  warning: (msg, opts) => t.warning(msg, { icon: '⚠️', ...opts })
}
