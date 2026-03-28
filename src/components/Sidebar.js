import { useState } from 'react'
import { supabase } from '../lib/supabase'

export default function Sidebar({ view, setView, groups, onGroupsChange, userName, userEmail,userAvatar, onSignOut }) {
  const [newGroupName, setNewGroupName] = useState('')
  const [showGroupInput, setShowGroupInput] = useState(false)
  const [groupsOpen, setGroupsOpen] = useState(true)
  const [showEditProfile, setShowEditProfile] = useState(false)
  const [newName, setNewName] = useState(userName)
  const [savingProfile, setSavingProfile] = useState(false)
  const [profileAvatar, setProfileAvatar] = useState(userAvatar || null)
  const [profileAvatarFile, setProfileAvatarFile] = useState(null)

  const createGroup = async () => {
    if (!newGroupName.trim()) return
    await supabase.from('groups').insert({ name: newGroupName.trim() })
    setNewGroupName('')
    setShowGroupInput(false)
    onGroupsChange()
  }

  const saveProfile = async () => {
    setSavingProfile(true)
    try {
      let avatar_url = profileAvatar

      if (profileAvatarFile) {
        const ext = profileAvatarFile.name.split('.').pop()
        const fileName = `profile_${Date.now()}.${ext}`
        const { error: uploadError } = await supabase.storage
          .from('avatars')
          .upload(fileName, profileAvatarFile)
        if (!uploadError) {
          const { data } = supabase.storage.from('avatars').getPublicUrl(fileName)
          avatar_url = data.publicUrl
        }
      }
    await supabase.auth.updateUser({ data: { full_name: newName, avatar_url } })
    setSavingProfile(false)
    window.location.reload()
    } finally {
    setSavingProfile(false)
    } 
  }

  const initials = userName.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)

  const s = {
    sidebar: {
      width: '220px', minWidth: '220px', background: '#0d0d0d',
      borderRight: '1px solid #1a1a1a', display: 'flex',
      flexDirection: 'column', height: '100vh'
    },
    header: {
      padding: '16px', display: 'flex', alignItems: 'center',
      gap: '10px', borderBottom: '1px solid #1a1a1a'
    },
    logoIcon: {
      width: '32px', height: '32px', borderRadius: '8px',
      background: 'linear-gradient(135deg, #7c3aed, #4f46e5)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px'
    },
    logoText: { fontWeight: '700', fontSize: '16px', color: '#fff' },
    nav: { flex: 1, padding: '8px', overflowY: 'auto' },
    navItem: (active) => ({
      display: 'flex', alignItems: 'center', gap: '8px',
      padding: '8px 10px', borderRadius: '8px', cursor: 'pointer',
      fontSize: '13px', marginBottom: '2px', border: 'none', width: '100%', textAlign: 'left',
      background: active ? '#1a1a2e' : 'transparent',
      color: active ? '#818cf8' : '#888',
      transition: 'all .15s'
    }),
    sectionLabel: {
      fontSize: '11px', color: '#444', padding: '10px 10px 4px',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between'
    },
    footer: { padding: '12px', borderTop: '1px solid #1a1a1a' },
    userCard: {
      display: 'flex', alignItems: 'center', gap: '8px',
      padding: '8px', marginBottom: '4px', cursor: 'pointer',
      borderRadius: '8px', transition: 'background .15s'
    },
    avatar: {
      width: '32px', height: '32px', borderRadius: '50%',
      background: '#4f46e5', display: 'flex', alignItems: 'center',
      justifyContent: 'center', fontSize: '12px', fontWeight: '700', color: '#fff', flexShrink: 0
    },
    signOut: {
      display: 'flex', alignItems: 'center', gap: '8px',
      padding: '7px 10px', borderRadius: '8px', cursor: 'pointer',
      fontSize: '12px', color: '#666', background: 'transparent', border: 'none', width: '100%'
    },
    overlay: {
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200
    },
    modal: {
      background: '#111', border: '1px solid #222', borderRadius: '16px',
      padding: '24px', width: '100%', maxWidth: '340px', margin: '0 16px'
    }
  }

  return (
    <div style={s.sidebar}className="sidebar-container">
      <div style={s.header}>
        <div style={s.logoIcon}>👥</div>
        <span style={s.logoText}>ContactHub</span>
      </div>

      <div style={s.nav}>
        <button style={s.navItem(view === 'all')} onClick={() => setView('all')}>
          👤 Todos los contactos
        </button>
        <button style={s.navItem(view === 'favorites')} onClick={() => setView('favorites')}>
          ⭐ Favoritos
        </button>

        <div style={s.sectionLabel}>
          <span>GRUPOS</span>
          <button
            onClick={() => setGroupsOpen(!groupsOpen)}
            style={{ background: 'none', border: 'none', color: '#444', cursor: 'pointer', fontSize: '14px' }}
          >
            {groupsOpen ? '▾' : '▸'}
          </button>
        </div>

        {groupsOpen && (
          <>
            {groups.map(g => (
              <button key={g.id} style={s.navItem(view === g.id)} onClick={() => setView(g.id)}>
                # {g.name}
              </button>
            ))}
            {showGroupInput ? (
              <div style={{ padding: '4px 6px' }}>
                <input
                  autoFocus
                  value={newGroupName}
                  onChange={e => setNewGroupName(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' ? createGroup() : e.key === 'Escape' && setShowGroupInput(false)}
                  placeholder="Nombre del grupo"
                  style={{
                    width: '100%', padding: '6px 8px', background: '#1a1a1a',
                    border: '1px solid #333', borderRadius: '6px', color: '#fff',
                    fontSize: '12px', outline: 'none', boxSizing: 'border-box'
                  }}
                />
              </div>
            ) : (
              <button style={s.navItem(false)} onClick={() => setShowGroupInput(true)}>
                + Crear Nuevo Grupo
              </button>
            )}
          </>
        )}

        <div style={{ ...s.sectionLabel, marginTop: '8px' }}>
          <button style={s.navItem(false)} onClick={() => {}}>
            ↑ Importar/Exportar
          </button>
        </div>
      </div>

      <div style={s.footer}>
        <div
          style={s.userCard}
          onClick={() => setShowEditProfile(true)}
          onMouseEnter={e => e.currentTarget.style.background = '#1a1a1a'}
          onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
          title="Editar perfil"
        >
          {userAvatar
            ? <img src={userAvatar} alt="perfil" style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }} />
            : <div style={s.avatar}>{initials}</div>
          }
          <div style={{ overflow: 'hidden', flex: 1 }}>
            <div style={{ fontSize: '13px', fontWeight: '500', color: '#ddd', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{userName}</div>
            <div style={{ fontSize: '11px', color: '#555', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{userEmail}</div>
          </div>
          <span style={{ fontSize: '11px', color: '#444' }}>✏️</span>
        </div>

        <button style={s.signOut} onClick={onSignOut}>
          <span style={{ fontSize: '16px' }}>🚪</span> Cerrar Sesión
        </button>
      </div>

      {showEditProfile && (
        <div style={s.overlay} onClick={e => e.target === e.currentTarget && setShowEditProfile(false)}>
          <div style={s.modal}>
            <div style={{ fontSize: '18px', fontWeight: '700', color: '#fff', marginBottom: '20px' }}>
              Editar Perfil
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '20px' }}>
              {profileAvatar
                ? <img src={profileAvatar} alt="perfil" style={{ width: '60px', height: '60px', borderRadius: '50%', objectFit: 'cover', marginBottom: '8px' }} />
                : <div style={{ ...s.avatar, width: '60px', height: '60px', fontSize: '22px', marginBottom: '8px' }}>{initials}</div>
              }
              <label style={{
                padding: '5px 12px', background: '#1a1a1a', border: '1px solid #333',
                borderRadius: '6px', color: '#aaa', cursor: 'pointer', fontSize: '12px'
              }}>
                📷 Cambiar foto
                <input type="file" accept="image/*" onChange={e => {
                  const file = e.target.files[0]
                  if (file) {
                    setProfileAvatarFile(file)
                    setProfileAvatar(URL.createObjectURL(file))
                  }
                }} style={{ display: 'none' }} />
              </label>
            </div>

            <label style={{ display: 'block', fontSize: '12px', color: '#777', marginBottom: '5px' }}>
              Nombre completo
            </label>
            <input
              value={newName}
              onChange={e => setNewName(e.target.value)}
              style={{
                width: '100%', padding: '10px 12px', background: '#1a1a1a',
                border: '1px solid #2a2a2a', borderRadius: '8px', color: '#fff',
                fontSize: '14px', outline: 'none', marginBottom: '8px', boxSizing: 'border-box'
              }}
            />

            <label style={{ display: 'block', fontSize: '12px', color: '#777', marginBottom: '5px' }}>
              Correo electrónico
            </label>
            <input
              value={userEmail}
              disabled
              style={{
                width: '100%', padding: '10px 12px', background: '#111',
                border: '1px solid #1a1a1a', borderRadius: '8px', color: '#555',
                fontSize: '14px', outline: 'none', marginBottom: '20px', boxSizing: 'border-box'
              }}
            />

            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                onClick={() => setShowEditProfile(false)}
                style={{
                  flex: 1, padding: '10px', background: '#1a1a1a', border: '1px solid #2a2a2a',
                  borderRadius: '8px', color: '#aaa', cursor: 'pointer', fontSize: '14px'
                }}
              >
                Cancelar
              </button>
              <button
                onClick={saveProfile}
                disabled={savingProfile}
                style={{
                  flex: 1, padding: '10px', background: '#4f46e5', border: 'none',
                  borderRadius: '8px', color: '#fff', cursor: 'pointer', fontSize: '14px', fontWeight: '600'
                }}
              >
                {savingProfile ? 'Guardando...' : 'Guardar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}