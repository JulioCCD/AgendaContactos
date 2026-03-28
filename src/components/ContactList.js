import { supabase } from '../lib/supabase'

export default function ContactList({ contacts, search, setSearch, viewTitle, onAdd, onEdit, onRefresh, isMobile }) {

  const toggleFavorite = async (contact) => {
    await supabase.from('contacts')
      .update({ is_favorite: !contact.is_favorite })
      .eq('id', contact.id)
    onRefresh()
  }

  const deleteContact = async (id) => {
    
    if (!window.confirm('¿Eliminar este contacto?')) return
    await supabase.from('contacts').delete().eq('id', id)
    onRefresh()
  }

  const initials = (name) => name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)

  const colors = ['#7c3aed','#0891b2','#059669','#d97706','#dc2626','#7c3aed']
  const colorFor = (name) => colors[name.charCodeAt(0) % colors.length]

  const s = {
    panel: {
      flex: 1, display: 'flex', flexDirection: 'column',
      background: '#0f0f0f', width: '100%', overflow: 'hidden'
    },
    header: {
      padding: '12px 16px 12px 56px',
      borderBottom: '1px solid #1a1a1a',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',gap: '8px'
    },
    title: { fontSize: '15px', fontWeight: '700', color: '#fff' },
    count: { fontSize: '12px', color: '#555', marginTop: '2px' },
    addBtn: {
      padding: '6px 10px', background: '#7c3aed', border: 'none',
      borderRadius: '8px', color: '#fff', cursor: 'pointer', 
      fontSize: '12px', fontWeight: '600', flexShrink: 0,
      whiteSpace: 'nowrap'
    },
    searchWrap: { padding: '12px 16px', borderBottom: '1px solid #1a1a1a' },
    search: {
      width: '100%', padding: '9px 14px 9px 36px', background: '#1a1a1a',
      border: '1px solid #252525', borderRadius: '8px', color: '#fff',
      fontSize: '13px', outline: 'none', boxSizing: 'border-box'
    },
    list: { flex: 1, overflowY: 'auto', padding: '8px' },
    item: {
      display: 'flex', alignItems: 'center', gap: '12px',
      padding: '10px 12px', borderRadius: '10px', cursor: 'pointer',
      marginBottom: '2px', transition: 'background .15s'
    },
    avatar: (name) => ({
      width: '40px', height: '40px', borderRadius: '50%', flexShrink: 0,
      background: colorFor(name), display: 'flex', alignItems: 'center',
      justifyContent: 'center', fontSize: '14px', fontWeight: '700', color: '#fff'
    }),
    name: { fontSize: '14px', fontWeight: '500', color: '#e5e5e5' },
    email: { fontSize: '12px', color: '#555' },
    actions: { display: 'flex', gap: '4px', marginLeft: 'auto', opacity: 0 }
  }

  return (
    <div style={s.panel}>
      <div style={s.header}>
        <div style={s.title}>{viewTitle} ({contacts.length})</div>
        <button style={s.addBtn} onClick={onAdd}>+ Añadir Contacto</button>
      </div>

      <div style={s.searchWrap}>
        <div style={{ position: 'relative' }}>
          <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#444', fontSize: '14px' }}>🔍</span>
          <input
            style={s.search} placeholder="Buscar contactos..."
            value={search} onChange={e => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div style={s.list}>
        {contacts.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 20px', color: '#333' }}>
            <div style={{ fontSize: '40px', marginBottom: '12px' }}>👥</div>
            <div style={{ fontSize: '16px', color: '#555', marginBottom: '4px' }}>No hay contactos</div>
            <div style={{ fontSize: '13px', color: '#333' }}>Crea tu primer contacto para comenzar</div>
          </div>
        ) : contacts.map(c => (
          <div
            key={c.id}
            style={s.item}
            onMouseEnter={e => {
              e.currentTarget.style.background = '#1a1a1a'
              e.currentTarget.querySelector('.actions').style.opacity = '1'
            }}
            onMouseLeave={e => {
              e.currentTarget.style.background = 'transparent'
              e.currentTarget.querySelector('.actions').style.opacity = '0'
            }}
          >
            {c.avatar_url
              ? <img src={c.avatar_url} alt={c.name} style={{
              width: '40px', height: '40px', borderRadius: '50%',
              objectFit: 'cover', flexShrink: 0
              }} />
              : <div style={s.avatar(c.name)}>{initials(c.name)}</div>
            }      
            <div style={{ flex: 1, overflow: 'hidden' }}>
              <div style={s.name}>{c.name}</div>
              <div style={s.email}>{c.email || c.phone || ''}</div>
            </div>
            <div className="actions" style={s.actions}>
              <button
                title={c.is_favorite ? 'Quitar favorito' : 'Agregar a favoritos'}
                onClick={() => toggleFavorite(c)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '16px', padding: '4px' }}
              >
                {c.is_favorite ? '⭐' : '☆'}
              </button>
              <button
                title="Editar"
                onClick={() => onEdit(c)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '14px', color: '#888', padding: '4px' }}
              >✏️</button>
              <button
                title="Eliminar"
                onClick={() => deleteContact(c.id)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '14px', color: '#666', padding: '4px' }}
              >🗑️</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}