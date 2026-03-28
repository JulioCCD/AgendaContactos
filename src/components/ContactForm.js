import { useState } from 'react'
import { supabase } from '../lib/supabase'

export default function ContactForm({ contact, onClose, onSaved }) {
  const [name, setName] = useState(contact?.name || '')
  const [email, setEmail] = useState(contact?.email || '')
  const [phone, setPhone] = useState(contact?.phone || '')
  const [avatar, setAvatar] = useState(contact?.avatar_url || null)
  const [avatarFile, setAvatarFile] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleFileChange = (e) => {
    const file = e.target.files[0]
    if (!file) return
    setAvatarFile(file)
    setAvatar(URL.createObjectURL(file))
  }

  const handleSave = async () => {
    if (!name.trim()) return setError('El nombre es obligatorio')
    setLoading(true)
    setError(null)
    try {
      let avatar_url = avatar

      if (avatarFile) {
        const ext = avatarFile.name.split('.').pop()
        const fileName = `${Date.now()}.${ext}`
        const { error: uploadError } = await supabase.storage
          .from('avatars')
          .upload(fileName, avatarFile)
        if (uploadError) throw uploadError
        const { data } = supabase.storage.from('avatars').getPublicUrl(fileName)
        // eslint-disable-next-line no-unused-vars
        avatar_url = data.publicUrl
      }
      if (contact) {
        const { error } = await supabase.from('contacts')
          .update({ name, email, phone, avatar_url })
          .eq('id', contact.id)
        if (error) throw error
      } else {
        const { data: { user } } = await supabase.auth.getUser()
        const { error } = await supabase.from('contacts')
          .insert({ name, email, phone, user_id: user.id })
        if (error) throw error
      }
      onSaved()
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const s = {
    overlay: {
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100
    },
    modal: {
      background: '#111', border: '1px solid #222', borderRadius: '16px',
      padding: '24px', width: '100%', maxWidth: '400px', margin: '0 16px'
    },
    title: { fontSize: '18px', fontWeight: '700', color: '#fff', marginBottom: '20px' },
    label: { display: 'block', fontSize: '12px', color: '#777', marginBottom: '5px' },
    input: {
      width: '100%', padding: '10px 12px', background: '#1a1a1a',
      border: '1px solid #2a2a2a', borderRadius: '8px', color: '#fff',
      fontSize: '14px', outline: 'none', marginBottom: '14px', boxSizing: 'border-box'
    },
    avatarWrap: {
      display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '20px'
    },
    avatarImg: {
      width: '80px', height: '80px', borderRadius: '50%', objectFit: 'cover',
      border: '2px solid #333', marginBottom: '10px'
    },
    avatarPlaceholder: {
      width: '80px', height: '80px', borderRadius: '50%',
      background: '#4f46e5', display: 'flex', alignItems: 'center',
      justifyContent: 'center', fontSize: '28px', marginBottom: '10px'
    },
    uploadBtn: {
      padding: '6px 14px', background: '#1a1a1a', border: '1px solid #333',
      borderRadius: '6px', color: '#aaa', cursor: 'pointer', fontSize: '12px'
    },
    row: { display: 'flex', gap: '10px', marginTop: '6px' },
    cancelBtn: {
      flex: 1, padding: '10px', background: '#1a1a1a', border: '1px solid #2a2a2a',
      borderRadius: '8px', color: '#aaa', cursor: 'pointer', fontSize: '14px'
    },
    saveBtn: {
      flex: 1, padding: '10px', background: '#4f46e5', border: 'none',
      borderRadius: '8px', color: '#fff', cursor: 'pointer', fontSize: '14px', fontWeight: '600'
    },
    error: { color: '#f87171', fontSize: '13px', marginBottom: '10px' }
  }

  return (
    <div style={s.overlay} onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={s.modal}>
        <div style={s.title}>{contact ? 'Editar Contacto' : 'Nuevo Contacto'}</div>
        {error && <div style={s.error}>{error}</div>}

         <div style={s.avatarWrap}>
          {avatar
            ? <img src={avatar} alt="avatar" style={s.avatarImg} />
            : <div style={s.avatarPlaceholder}>👤</div>
          }
          <label style={s.uploadBtn}>
            📷 Subir foto
            <input
              type="file" accept="image/*"
              onChange={handleFileChange}
              style={{ display: 'none' }}
            />
          </label>
        </div>

        <label style={s.label}>Nombre *</label>
        <input style={s.input} placeholder="Nombre completo" value={name} onChange={e => setName(e.target.value)} />

        <label style={s.label}>Correo electrónico</label>
        <input style={s.input} type="email" placeholder="correo@ejemplo.com" value={email} onChange={e => setEmail(e.target.value)} />

        <label style={s.label}>Teléfono</label>
        <input style={s.input} placeholder="+51 999 999 999" value={phone} onChange={e => setPhone(e.target.value)} />

        <div style={s.row}>
          <button style={s.cancelBtn} onClick={onClose}>Cancelar</button>
          <button style={s.saveBtn} onClick={handleSave} disabled={loading}>
            {loading ? 'Guardando...' : 'Guardar'}
          </button>
        </div>
      </div>
    </div>
  )
}