'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth' // ← Tu hook existente

const CHANNEL_NAME = 'supermarket_session_guard'
const TAB_ID_KEY = 'tab_id_supermarket'

function generateTabId() {
  return 'tab_' + Math.random().toString(36).slice(2, 9) + '_' + Date.now()
}

export function SessionGuard({ children }: { children: React.ReactNode }) {
  const [isAllowed, setIsAllowed] = useState(true)
  const tabId = useRef<string>('')
  const channelRef = useRef<<BroadcastChannel | null>(null)
  const router = useRouter()
  const pathname = usePathname()
  const { logout } = useAuth() // ← Usa tu hook de auth existente

  useEffect(() => {
    // Solo ejecutar en rutas protegidas (dashboard)
    if (!pathname.startsWith('/productos') && !pathname.startsWith('/dashboard')) {
      return
    }

    // Verificar soporte de BroadcastChannel
    if (typeof BroadcastChannel === 'undefined') {
      console.warn('BroadcastChannel no soportado')
      return
    }

    // Generar ID único para esta pestaña
    let currentTabId = sessionStorage.getItem(TAB_ID_KEY)
    if (!currentTabId) {
      currentTabId = generateTabId()
      sessionStorage.setItem(TAB_ID_KEY, currentTabId)
    }
    tabId.current = currentTabId

    // Crear canal
    const channel = new BroadcastChannel(CHANNEL_NAME)
    channelRef.current = channel

    // Anunciar que esta pestaña está activa
    channel.postMessage({
      type: 'TAB_ACTIVE',
      tabId: currentTabId,
      timestamp: Date.now(),
    })

    // Escuchar otras pestañas
    channel.onmessage = (event) => {
      const { type, tabId: otherTabId } = event.data

      if (type === 'TAB_ACTIVE' && otherTabId !== currentTabId) {
        // 🚨 Otra pestaña se abrió con sesión activa
        setIsAllowed(false)
        
        // Limpiar auth con tu hook
        logout()
        
        // Limpiar storage
        sessionStorage.clear()
        
        // Redirigir al login
        router.push('/login')
      }
    }

    return () => {
      channel.close()
    }
  }, [pathname, router, logout])

  if (!isAllowed) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-100">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-red-600 mb-2">
            Sesión cerrada
          </h2>
          <p className="text-gray-600">
            Se detectó otra pestaña activa. Redirigiendo...
          </p>
        </div>
      </div>
    )
  }

  return <>{children}</>
}