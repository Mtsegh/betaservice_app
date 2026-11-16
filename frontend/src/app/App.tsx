import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import toast, { Toaster } from 'react-hot-toast'

import AppRoutes from '@/app/routes/AppRoutes.tsx'
import ScrollToTop from '@/app/ScrollToTop.tsx'
import { currentUserQueryKey } from '@/features/auth/hooks/useAccountActions'
import { onUnauthorized } from '@/lib/authEvents'

function App() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  useEffect(() => {
    return onUnauthorized(() => {
      const hadSession = queryClient.getQueryData(currentUserQueryKey) != null

      if (!hadSession) return// anonymous visitor: nothing expired
      queryClient.clear()

      toast.error('Your session has expired. Please sign in again.', { id: 'session-expired' })
      const from = window.location.pathname + window.location.search
      navigate('/login', { replace: true, state: { from } })
    })
  }, [navigate, queryClient])

  return (
    <>
      <ScrollToTop />
      <AppRoutes />
      <Toaster />
    </>
  )
}

export default App
