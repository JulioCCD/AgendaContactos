import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import Sidebar from './Sidebar'
import ContactList from './ContactList'
import ContactForm from './ContactForm'

export default function Dashboard({ session }) {
  const [contacts, setContacts] = useState([])
  const [groups, setGroups] = useState([])
  const [view, setView] = useState('all')
  const [showForm, setShowForm] = useState(false)
  const [editContact, setEditContact] = useState(null)
  const [search, setSearch] = useState('')
  const [showSidebar, setShowSidebar] = useState(false)
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768)

  useEffect(() => {
    fetchContacts()
    fetchGroups()
  }, [])
  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 768)
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  const fetchContacts = async () => {
    const { data } = await supabase
      .from('contacts')
      .select('*')
      .order('name')
    setContacts(data || [])
  }

  const fetchGroups = async () => {
    const { data } = await supabase
      .from('groups')
      .select('*')
      .order('name')
    setGroups(data || [])
  }

  const handleSignOut = () => supabase.auth.signOut()

  const filteredContacts = contacts.filter(c => {
    const matchSearch = c.name.toLowerCase().includes(search.toLowerCase()) ||
      (c.email || '').toLowerCase().includes(search.toLowerCase())
    if (view === 'all') return matchSearch
    if (view === 'favorites') return matchSearch && c.is_favorite
    return matchSearch
  })
  
  const userName = session.user?.user_metadata?.full_name ||
    session.user?.email?.split('@')[0] || 'Usuario'
  const userAvatar = session.user?.user_metadata?.avatar_url || null

  const viewTitle = view === 'all' ? 'Mis Contactos' :
    view === 'favorites' ? 'Favoritos' :
    groups.find(g => g.id === view)?.name || 'Grupo'

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      
      <button className="menu-btn" onClick={() => setShowSidebar(!showSidebar)}>☰</button>
      
      {showSidebar && (
        <div 
          onClick={() => setShowSidebar(false)}
          style={{
            position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', zIndex: 250
          }}
        />
      )}

      <div style={{
        flexShrink: 0,
        transform: isMobile 
          ? (showSidebar ? 'translateX(0)' : 'translateX(-100%)') 
          : 'none',
        position: isMobile ? 'fixed' : 'relative',
        top: 0, left: 0, height: '100vh',
        zIndex: 260,
        transition: 'transform .25s ease'
      }}>
        <Sidebar
          view={view} setView={(v) => { setView(v); setShowSidebar(false) }}
          groups={groups} onGroupsChange={fetchGroups}
          userName={userName} userEmail={session.user.email}
          userAvatar={userAvatar}
          onSignOut={handleSignOut}
        />
      </div>

      <ContactList
        contacts={filteredContacts}
        search={search} setSearch={setSearch}
        viewTitle={viewTitle}
        onAdd={() => { setEditContact(null); setShowForm(true) }}
        onEdit={c => { setEditContact(c); setShowForm(true) }}
        onRefresh={fetchContacts}
      />

      {showForm && (
        <ContactForm
          contact={editContact}
          onClose={() => setShowForm(false)}
          onSaved={() => { fetchContacts(); setShowForm(false) }}
        />
      )}
    </div>
  )
}