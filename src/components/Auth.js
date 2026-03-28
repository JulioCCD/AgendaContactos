import { useState } from 'react'
import { supabase } from '../lib/supabase'

export default function Auth() {
  const [mode, setMode] = useState('login') // 'login' | 'register'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleSubmit = async () => {
    setLoading(true)
    setError(null)
    try {
      if (mode === 'login') {
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) throw error
      } else {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { full_name: name } }
        })
        if (error) throw error
        alert('Revisa tu correo para confirmar tu cuenta.')
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const styles = {
    page: {
      minHeight: '100vh', display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center', background: '#0a0a0a', padding: '20px'
    },
    logo: {
      display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px'
    },
    logoIcon: {
      width: '48px', height: '48px', borderRadius: '14px',
      background: 'linear-gradient(135deg, #7c3aed, #4f46e5)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: '22px'
    },
    logoText: { fontSize: '28px', fontWeight: '700', color: '#fff' },
    subtitle: { color: '#666', marginBottom: '40px', fontSize: '14px' },
    card: {
      background: '#111', border: '1px solid #1f1f1f', borderRadius: '16px',
      padding: '28px', width: '100%', maxWidth: '400px'
    },
    tabs: {
      display: 'flex', gap: '8px', marginBottom: '24px',
      background: '#1a1a1a', borderRadius: '10px', padding: '4px'
    },
    tab: {
      flex: 1, padding: '8px', borderRadius: '8px', border: 'none',
      cursor: 'pointer', fontSize: '14px', fontWeight: '500', transition: 'all .15s'
    },
    label: { display: 'block', fontSize: '13px', color: '#999', marginBottom: '6px' },
    input: {
      width: '100%', padding: '10px 14px', background: '#1a1a1a',
      border: '1px solid #2a2a2a', borderRadius: '8px', color: '#fff',
      fontSize: '14px', outline: 'none', marginBottom: '16px', boxSizing: 'border-box'
    },
    btn: {
      width: '100%', padding: '12px', background: '#4f46e5',
      border: 'none', borderRadius: '8px', color: '#fff', fontSize: '14px',
      fontWeight: '600', cursor: 'pointer', marginTop: '4px'
    },
    error: {
      color: '#f87171', fontSize: '13px', marginBottom: '12px',
      padding: '8px 12px', background: '#1f0000', borderRadius: '6px'
    }
  }

  return (
    <div style={styles.page}>
      <div style={styles.logo}>
        <div style={styles.logoIcon}>👥</div>
        <span style={styles.logoText}>ContactHub</span>
      </div>
      <p style={styles.subtitle}>Gestiona tus contactos de manera inteligente</p>

      <div style={styles.card}>
        <div style={styles.tabs}>
          <button
            style={{
              ...styles.tab,
              background: mode === 'login' ? '#4f46e5' : 'transparent',
              color: mode === 'login' ? '#fff' : '#666'
            }}
            onClick={() => setMode('login')}
          >
            → Iniciar Sesión
          </button>
          <button
            style={{
              ...styles.tab,
              background: mode === 'register' ? '#1f1f1f' : 'transparent',
              color: mode === 'register' ? '#fff' : '#666'
            }}
            onClick={() => setMode('register')}
          >
            👤 Registrarse
          </button>
        </div>

        {error && <div style={styles.error}>{error}</div>}

        {mode === 'register' && (
          <>
            <label style={styles.label}>Nombre completo</label>
            <input
              style={styles.input} placeholder="Tu nombre"
              value={name} onChange={e => setName(e.target.value)}
            />
          </>
        )}

        <label style={styles.label}>Correo Electrónico</label>
        <input
          style={styles.input} type="email" placeholder="correo@ejemplo.com"
          value={email} onChange={e => setEmail(e.target.value)}
        />

        <label style={styles.label}>Contraseña</label>
        <input
          style={styles.input} type="password" placeholder="••••••••"
          value={password} onChange={e => setPassword(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleSubmit()}
        />

        <button style={styles.btn} onClick={handleSubmit} disabled={loading}>
          {loading ? 'Cargando...' : mode === 'login' ? 'Iniciar Sesión' : 'Crear Cuenta'}
        </button>
      </div>

      <p style={{ color: '#333', fontSize: '12px', marginTop: '24px', textAlign: 'center' }}>
        Gestiona tus contactos, grupos y favoritos en un solo lugar
      </p>
    </div>
  )
}