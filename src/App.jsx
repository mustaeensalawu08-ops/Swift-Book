import { useEffect, useState } from 'react'
import './App.css'

const books = [
  { id: 1, title: 'The Swift Mind', author: 'Maya Chen', color: '#b8d8cc', category: 'Philosophy', pages: 286, progress: 68 },
  { id: 2, title: 'Edges of Tomorrow', author: 'Theo Martins', color: '#e6c8a8', category: 'Fiction', pages: 344, progress: 24 },
  { id: 3, title: 'Quiet Systems', author: 'Aisha Bell', color: '#b9c8dc', category: 'Technology', pages: 218, progress: 91 },
  { id: 4, title: 'The Long Way Home', author: 'Noah Reid', color: '#d9b8bd', category: 'Memoir', pages: 312, progress: 12 },
]

const people = [
  { id: 1, name: 'Maya Chen', handle: '@mayareads', initials: 'MC', color: '#9eb5a3', mutual: 8 },
  { id: 2, name: 'Theo Martins', handle: '@theom', initials: 'TM', color: '#c9ad8c', mutual: 3 },
  { id: 3, name: 'Aisha Bell', handle: '@aishab', initials: 'AB', color: '#a8b4c8', mutual: 12 },
]

const channels = [
  { id: 1, name: 'Quiet Readers', category: 'Book club', members: '2.4k', description: 'Thoughtful conversations about slow, reflective reads.', color: '#7e9986' },
  { id: 2, name: 'Future Fiction', category: 'Science fiction', members: '1.8k', description: 'New worlds, bold ideas, and futures worth imagining.', color: '#778da5' },
  { id: 3, name: 'The Daily Chapter', category: 'Community', members: '6.1k', description: 'A shared chapter, a short discussion, every day.', color: '#b59a78' },
]

const OWNER_EMAIL = 'mustaeensalawu08@gmail.com'

function App() {
  const [user, setUser] = useState(() => localStorage.getItem('swift-book-user'))
  const [ownerEmail, setOwnerEmail] = useState(() => localStorage.getItem('swift-book-owner-email') || '')
  const [alphaActive, setAlphaActive] = useState(() => localStorage.getItem('swift-book-alpha-active') === 'true')
  const isOwner = ownerEmail.toLowerCase() === OWNER_EMAIL || alphaActive
  const [showSplash, setShowSplash] = useState(true)
  const [username, setUsername] = useState(() => localStorage.getItem('swift-book-username') || '')
  const [profileData, setProfileData] = useState(() => ({
    name: localStorage.getItem('swift-book-user') || '',
    username: localStorage.getItem('swift-book-username') || '',
    bio: '',
    location: '',
    favoriteGenre: 'Literary fiction',
    ...JSON.parse(localStorage.getItem('swift-book-profile') || '{}'),
  }))
  const [profileDraft, setProfileDraft] = useState(profileData)
  const [editingProfile, setEditingProfile] = useState(false)
  const [profileError, setProfileError] = useState('')
  const [notifications, setNotifications] = useState(() => JSON.parse(localStorage.getItem('swift-book-notifications') || '[]'))
  const [notificationFilter, setNotificationFilter] = useState('All')
  const [mode, setMode] = useState('login')
  const [active, setActive] = useState('Library')
  const [selected, setSelected] = useState(null)
  const [query, setQuery] = useState('')
  const [friends, setFriends] = useState(() => JSON.parse(localStorage.getItem('swift-book-friends') || '[]'))
  const [following, setFollowing] = useState(() => JSON.parse(localStorage.getItem('swift-book-following') || '[]'))
  const [joined, setJoined] = useState(() => JSON.parse(localStorage.getItem('swift-book-channels') || '[]'))
  const [membership, setMembership] = useState(() => localStorage.getItem('swift-book-membership') || 'free')
  const [analyticsConsent, setAnalyticsConsent] = useState(() => localStorage.getItem('swift-book-analytics-consent') === 'true')
  const followers = Number(localStorage.getItem('swift-book-followers') || 2000)
  const [blueTickSubscription, setBlueTickSubscription] = useState(() => localStorage.getItem('swift-book-blue-tick') === 'active')
  const [goldTickSubscription, setGoldTickSubscription] = useState(() => localStorage.getItem('swift-book-gold-tick') === 'active')
  const [adsEnabled, setAdsEnabled] = useState(() => localStorage.getItem('swift-book-ads') === 'enabled')
  const [voiceCall, setVoiceCall] = useState(null)
  const [customSpaces, setCustomSpaces] = useState(() => JSON.parse(localStorage.getItem('swift-book-spaces') || '[]'))
  const [spaceName, setSpaceName] = useState('')
  const [spaceType, setSpaceType] = useState('Community')
  const [sharedMedia, setSharedMedia] = useState([])
  const blueTickEligible = followers >= 2000
  const goldTickEligible = followers > 10000

  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {})
    }
  }, [])

  useEffect(() => {
    const splashTimer = window.setTimeout(() => setShowSplash(false), 1200)
    return () => window.clearTimeout(splashTimer)
  }, [])

  function handleAuth(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const email = String(form.get('email') || '').trim().toLowerCase()
    const name = form.get('name')?.trim() || form.get('email')?.split('@')[0] || 'Reader'
    let handle = String(form.get('username') || '').trim().replace(/^@/, '').toLowerCase()
    if (mode === 'signup') {
      handle = handle.replace(/[^a-z0-9_]/g, '')
      if (!handle) return
      const usernames = JSON.parse(localStorage.getItem('swift-book-usernames') || '[]')
      if (usernames.includes(handle)) {
        event.currentTarget.querySelector('[name="username"]')?.setCustomValidity('This username is already taken.')
        event.currentTarget.querySelector('[name="username"]')?.reportValidity()
        return
      }
      localStorage.setItem('swift-book-usernames', JSON.stringify([...usernames, handle]))
    } else {
      handle = handle || name.toLowerCase().replace(/[^a-z0-9_]/g, '')
    }
    localStorage.setItem('swift-book-username', handle)
    setUsername(handle)
    localStorage.setItem('swift-book-user', name)
    const nextProfile = { ...profileData, name, username: handle }
    localStorage.setItem('swift-book-profile', JSON.stringify(nextProfile))
    setProfileData(nextProfile)
    if (email === OWNER_EMAIL) {
      localStorage.setItem('swift-book-owner-email', OWNER_EMAIL)
      setOwnerEmail(OWNER_EMAIL)
    } else {
      localStorage.removeItem('swift-book-owner-email')
      setOwnerEmail('')
      setAlphaActive(false)
      localStorage.removeItem('swift-book-alpha-active')
    }
    setUser(name)
  }

  function enterAsGuest() {
    const guestName = 'Guest Reader'
    const guestUsername = `guest_${Date.now().toString(36).slice(-6)}`
    localStorage.setItem('swift-book-user', guestName)
    localStorage.setItem('swift-book-username', guestUsername)
    localStorage.removeItem('swift-book-owner-email')
    localStorage.removeItem('swift-book-alpha-active')
    setUsername(guestUsername)
    setOwnerEmail('')
    setAlphaActive(false)
    setUser(guestName)
  }

  function enterAsAlpha() {
    const alphaName = 'Alpha'
    const alphaUsername = 'alpha'
    localStorage.setItem('swift-book-user', alphaName)
    localStorage.setItem('swift-book-username', alphaUsername)
    localStorage.setItem('swift-book-alpha-active', 'true')
    setUsername(alphaUsername)
    setOwnerEmail(OWNER_EMAIL)
    setAlphaActive(true)
    setUser(alphaName)
  }

  function saveProfile(event) {
    event.preventDefault()
    const nextName = profileDraft.name.trim()
    const nextUsername = profileDraft.username.trim().replace(/^@/, '').toLowerCase()
    if (!nextName || !/^[a-z0-9_]{3,20}$/.test(nextUsername)) {
      setProfileError('Enter a name and a username with 3–20 letters, numbers, or underscores.')
      return
    }

    const registeredUsernames = JSON.parse(localStorage.getItem('swift-book-usernames') || '[]')
    if (nextUsername !== profileData.username && registeredUsernames.includes(nextUsername)) {
      setProfileError('That username is already taken.')
      return
    }
    if (nextUsername !== profileData.username) {
      localStorage.setItem('swift-book-usernames', JSON.stringify([
        ...registeredUsernames.filter((registered) => registered !== profileData.username),
        nextUsername,
      ]))
    }

    const nextProfile = { ...profileDraft, name: nextName, username: nextUsername }
    setProfileData(nextProfile)
    setProfileDraft(nextProfile)
    setUser(nextName)
    setUsername(nextUsername)
    localStorage.setItem('swift-book-profile', JSON.stringify(nextProfile))
    localStorage.setItem('swift-book-user', nextName)
    localStorage.setItem('swift-book-username', nextUsername)
    addNotification('Profile updated', 'Your profile details were saved.')
    setProfileError('')
    setEditingProfile(false)
  }

  function cancelProfileEdit() {
    setProfileDraft(profileData)
    setProfileError('')
    setEditingProfile(false)
  }

  function addNotification(title, detail) {
    const next = [{ id: Date.now(), title, detail, createdAt: new Date().toISOString(), read: false }, ...notifications]
    setNotifications(next)
    localStorage.setItem('swift-book-notifications', JSON.stringify(next))
  }

  function markAllNotificationsRead() {
    const next = notifications.map((notification) => ({ ...notification, read: true }))
    setNotifications(next)
    localStorage.setItem('swift-book-notifications', JSON.stringify(next))
  }

  function clearNotifications() {
    setNotifications([])
    localStorage.setItem('swift-book-notifications', '[]')
  }

  function toggleFriend(id) {
    const next = friends.includes(id) ? friends.filter((item) => item !== id) : [...friends, id]
    setFriends(next)
    localStorage.setItem('swift-book-friends', JSON.stringify(next))
    const person = people.find((item) => item.id === id)
    if (person && next.includes(id)) addNotification('Friend added', `You added ${person.name} to your friends.`)
  }

  function toggleFollowing(id) {
    const next = following.includes(id) ? following.filter((item) => item !== id) : [...following, id]
    setFollowing(next)
    localStorage.setItem('swift-book-following', JSON.stringify(next))
    const person = people.find((item) => item.id === id)
    if (person && next.includes(id)) addNotification('Following a reader', `You are now following ${person.name}.`)
  }

  function toggleChannel(id) {
    const next = joined.includes(id) ? joined.filter((item) => item !== id) : [...joined, id]
    setJoined(next)
    localStorage.setItem('swift-book-channels', JSON.stringify(next))
    const channel = channels.find((item) => item.id === id)
    if (channel && next.includes(id)) addNotification('Channel joined', `You joined ${channel.name}.`)
  }

  function chooseMembership(plan) {
    setMembership(plan)
    localStorage.setItem('swift-book-membership', plan)
  }

  function setAnalytics(value) {
    setAnalyticsConsent(value)
    localStorage.setItem('swift-book-analytics-consent', String(value))
  }

  function toggleBlueTickSubscription() {
    if (!blueTickEligible) return
    const next = !blueTickSubscription
    setBlueTickSubscription(next)
    localStorage.setItem('swift-book-blue-tick', next ? 'active' : 'inactive')
  }

  function toggleGoldTickSubscription() {
    if (!goldTickEligible) return
    const next = !goldTickSubscription
    setGoldTickSubscription(next)
    localStorage.setItem('swift-book-gold-tick', next ? 'active' : 'inactive')
  }

  function toggleAds() {
    const next = !adsEnabled
    setAdsEnabled(next)
    localStorage.setItem('swift-book-ads', next ? 'enabled' : 'disabled')
  }

  function createSpace(event) {
    event.preventDefault()
    const name = spaceName.trim()
    if (!name) return
    const next = [...customSpaces, { id: Date.now(), name, type: spaceType, members: 1, joined: true, color: spaceType === 'Group' ? '#b69a78' : '#7e9986' }]
    setCustomSpaces(next)
    localStorage.setItem('swift-book-spaces', JSON.stringify(next))
    setSpaceName('')
  }

  function shareMedia(event) {
    const files = Array.from(event.currentTarget.files || [])
    const media = files.map((file) => ({
      id: `${file.name}-${file.lastModified}`,
      name: file.name,
      type: file.type,
      url: URL.createObjectURL(file),
    }))
    setSharedMedia((current) => [...media, ...current])
  }

  if (!user) {
    return (
      <main className="auth-page">
        {showSplash && <div className="splash-screen" aria-label="Swift Book loading">
          <img src="/swift-book.svg" alt="" />
          <strong>Swift Book</strong>
          <span>Made by Alpha</span>
        </div>}
        <section className="auth-art" aria-label="Swift Book">
          <div className="art-mark"><img src="/swift-book.svg" alt="Swift Book logo" /></div>
          <div className="auth-art-caption">
            <p>Stories move.<br />Your library follows.</p>
            <span className="creator-credit">Created by @mustaeen11</span>
          </div>
        </section>
        <section className="auth-card">
          <button className="brand" onClick={() => setMode('login')} aria-label="Swift Book home">
            <img className="brand-icon" src="/swift-book.svg" alt="" /><span>Swift Book</span>
          </button>
          <div className="auth-copy">
            <p className="eyebrow">{mode === 'login' ? 'Welcome back' : 'Start reading'}</p>
            <h1>{mode === 'login' ? 'Continue your story.' : 'Create your library.'}</h1>
          </div>
          <div className="auth-tabs">
            <button className={mode === 'login' ? 'active' : ''} onClick={() => setMode('login')}>Sign in</button>
            <button className={mode === 'signup' ? 'active' : ''} onClick={() => setMode('signup')}>Create account</button>
          </div>
          <form onSubmit={handleAuth}>
            {mode === 'signup' && <label>Full name<input name="name" placeholder="Alex Morgan" required /></label>}
            {mode === 'signup' && <label>Username<input name="username" placeholder="alex_reads" pattern="[A-Za-z0-9_]{3,20}" title="3–20 letters, numbers, or underscores" required onInput={(event) => event.currentTarget.setCustomValidity('')} /></label>}
            <label>Email address<input name="email" type="email" placeholder="you@example.com" required /></label>
            <label>Password<input name="password" type="password" placeholder="At least 8 characters" minLength="8" required /></label>
            <button className="primary" type="submit">{mode === 'login' ? 'Sign in' : 'Create account'} <span>→</span></button>
          </form>
          <button className="guest-login" type="button" onClick={enterAsGuest}>Continue without an account</button>
          <button className="alpha-login" type="button" onClick={enterAsAlpha}>Alpha account</button>
          <p className="privacy">By continuing, you agree to our Terms and Privacy Policy.</p>
        </section>
      </main>
    )
  }

  const visibleBooks = books.filter((book) => `${book.title} ${book.author} ${book.category}`.toLowerCase().includes(query.toLowerCase()))

  return (
    <main className="app-shell">
      {showSplash && <div className="splash-screen" aria-label="Swift Book loading">
        <img src="/swift-book.svg" alt="" />
        <strong>Swift Book</strong>
        <span>Made by Alpha</span>
      </div>}
      <aside className="sidebar">
        <div className="brand"><img className="brand-icon" src="/swift-book.svg" alt="" /><span>Swift Book<small className="brand-credit">Created by @mustaeen11</small></span></div>
        <nav>
          {['Library', 'Discover', 'Friends', 'Channels', 'Notifications', 'Saved', 'Profile', 'Creator Studio', ...(isOwner ? ['Administration'] : [])].map((item) => (
            <button key={item} className={active === item ? 'active' : ''} onClick={() => setActive(item)} aria-current={active === item ? 'page' : undefined}>
              <span>{item === 'Library' ? '▦' : item === 'Discover' ? '⌕' : item === 'Friends' ? '◎' : item === 'Channels' ? '#' : item === 'Notifications' ? '♢' : item === 'Saved' ? '♡' : item === 'Profile' ? '◉' : item === 'Administration' ? '◆' : '$'}</span>{item}
              {item === 'Notifications' && notifications.some((notification) => !notification.read) && <i className="nav-unread" aria-label="Unread notifications" />}
            </button>
          ))}
        </nav>
        <div className="profile">
          <div className="avatar">{user.charAt(0).toUpperCase()}</div>
          <div>
            <strong>
              {user}
              <span className="verified" title="Verified creator" aria-label="Verified creator">✓</span>
              {goldTickSubscription
                ? <span className="gold-verified" title="Gold verified creator" aria-label="Gold verified creator">✓</span>
                : blueTickSubscription && <span className="blue-verified" title="Blue verified creator" aria-label="Blue verified creator">✓</span>}
            </strong>
            <span>@{username || 'reader'} · App Creator · Founder</span>
          </div>
          <button onClick={() => { localStorage.removeItem('swift-book-user'); localStorage.removeItem('swift-book-username'); localStorage.removeItem('swift-book-owner-email'); localStorage.removeItem('swift-book-alpha-active'); setUsername(''); setOwnerEmail(''); setAlphaActive(false); setUser(null) }} title="Sign out">↗</button>
        </div>
      </aside>

      <section className="library">
        <header>
          <div><p className="eyebrow">Good afternoon</p><h1>{active}</h1></div>
          <label className="search"><span>⌕</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search your library" /></label>
        </header>

        {selected ? (
          <article className="reader">
            <button className="back" onClick={() => setSelected(null)}>← Back to library</button>
            <div className="reader-head">
              <div className="cover large" style={{ background: selected.color }}><span>{selected.title.charAt(0)}</span></div>
              <div><p className="eyebrow">{selected.category}</p><h2>{selected.title}</h2><p>by {selected.author}</p></div>
            </div>
            <div className="chapter">
              <p className="chapter-title">Chapter One</p>
              <p>The morning arrived softly, carrying a pale line of light across the floor. Everything in the room seemed to wait—patient, quiet, and open to what might happen next.</p>
              <p>She had learned that beginnings rarely announced themselves. They appeared in ordinary moments, in a choice made before thought could object, in one small step taken toward somewhere new.</p>
              <p>Outside, the city was waking. Somewhere beyond the windows, lives unfolded in all their beautiful and unfinished forms.</p>
            </div>
          </article>
        ) : active === 'Friends' ? (
          <section className="social-view">
            <div className="social-heading">
              <div><p className="eyebrow">Your community</p><h2>Friends</h2></div>
              <div className="social-stats"><strong>{friends.length}</strong><span>Friends</span><strong>{following.length}</strong><span>Following</span><strong>{followers.toLocaleString()}</strong><span>Followers</span></div>
            </div>
            <div className="people-grid">
              {people.map((person) => (
                <article className="person-card" key={person.id}>
                  <div className="person-avatar" style={{ background: person.color }}>{person.initials}</div>
                  <div className="person-copy"><h3>{person.name}</h3><p>{person.handle}</p><small>{person.mutual} mutual books</small></div>
                  <div className="person-actions">
                    <button className={friends.includes(person.id) ? 'secondary active-action' : 'secondary'} onClick={() => toggleFriend(person.id)}>
                      {friends.includes(person.id) ? 'Friends ✓' : 'Add friend'}
                    </button>
                    <button className={following.includes(person.id) ? 'follow active-action' : 'follow'} onClick={() => toggleFollowing(person.id)}>
                      {following.includes(person.id) ? 'Following' : 'Follow'}
                    </button>
                    <button className="call-button" onClick={() => setVoiceCall({ person, mode: 'voice' })}>Voice</button>
                    <button className="call-button" onClick={() => setVoiceCall({ person, mode: 'video' })}>Video</button>
                  </div>
                </article>
              ))}
            </div>
          </section>
        ) : active === 'Channels' ? (
          <section className="social-view">
            <div className="social-heading">
              <div><p className="eyebrow">Read together</p><h2>Channels</h2></div>
            </div>
            <form className="space-form" onSubmit={createSpace}>
              <input value={spaceName} onChange={(event) => setSpaceName(event.target.value)} placeholder="Create a group or community" required />
              <select value={spaceType} onChange={(event) => setSpaceType(event.target.value)} aria-label="Space type">
                <option>Community</option>
                <option>Group</option>
              </select>
              <button type="submit">Create</button>
            </form>
            {sharedMedia.length > 0 && (
              <div className="media-strip">
                {sharedMedia.map((item) => item.type.startsWith('video/')
                  ? <video key={item.id} src={item.url} controls playsInline />
                  : <img key={item.id} src={item.url} alt={item.name} />)}
              </div>
            )}
            <label className="hd-upload">
              <input type="file" accept="image/*,video/*" multiple onChange={shareMedia} />
              <span>Share photo or video in HD</span>
            </label>
            {customSpaces.length > 0 && (
              <div className="channel-grid custom-spaces">
                {customSpaces.map((space) => (
                  <article className="channel-card" key={space.id}>
                    <div className="channel-cover" style={{ background: space.color }}>{space.type === 'Group' ? 'G' : 'C'}</div>
                    <p className="channel-category">{space.type}</p>
                    <h3>{space.name}</h3>
                    <p>Your new {space.type.toLowerCase()} is ready for members.</p>
                    <div className="channel-footer"><span>{space.members} member</span><button className="primary-small">Joined ✓</button></div>
                  </article>
                ))}
              </div>
            )}
            <div className="channel-grid">
              {channels.map((channel) => (
                <article className="channel-card" key={channel.id}>
                  <div className="channel-cover" style={{ background: channel.color }}>#</div>
                  <p className="channel-category">{channel.category}</p>
                  <h3>{channel.name}</h3>
                  <p>{channel.description}</p>
                  <div className="channel-footer"><span>{channel.members} members</span><button className={joined.includes(channel.id) ? 'secondary active-action' : 'primary-small'} onClick={() => toggleChannel(channel.id)}>{joined.includes(channel.id) ? 'Joined ✓' : 'Join channel'}</button></div>
                </article>
              ))}
            </div>
          </section>
        ) : active === 'Profile' ? (
          <section className="profile-page">
            <div className="profile-page-heading">
              <div><p className="eyebrow">Your reading identity</p><h2>Profile</h2></div>
              {!editingProfile && <button className="secondary profile-edit-trigger" onClick={() => { setProfileDraft(profileData); setEditingProfile(true) }}>Edit profile</button>}
            </div>
            <article className="profile-sheet">
              <div className="profile-banner"><span>SWIFT BOOK · CREATOR PROFILE</span></div>
              <div className="profile-overview">
                <div className="profile-large-avatar">{(profileData.name || user).charAt(0).toUpperCase()}</div>
                <div className="profile-title">
                  <h3>{profileData.name || user}<span className="verified" title="App creator verified">✓</span>{goldTickSubscription ? <span className="gold-verified" title="Gold verified">✓</span> : blueTickSubscription ? <span className="blue-verified" title="Blue verified">✓</span> : null}</h3>
                  <p>@{profileData.username || username || 'reader'} · App creator</p>
                </div>
              </div>
              {editingProfile ? (
                <form className="profile-edit-form" onSubmit={saveProfile}>
                  <div className="profile-form-row">
                    <label>Display name<input name="name" value={profileDraft.name} onChange={(event) => setProfileDraft({ ...profileDraft, name: event.target.value })} required maxLength="60" /></label>
                    <label>Username<input name="username" value={profileDraft.username} onChange={(event) => setProfileDraft({ ...profileDraft, username: event.target.value })} required minLength="3" maxLength="20" pattern="[A-Za-z0-9_]{3,20}" /></label>
                  </div>
                  <label>About you<textarea name="bio" value={profileDraft.bio} onChange={(event) => setProfileDraft({ ...profileDraft, bio: event.target.value })} placeholder="A little about your reading life…" maxLength="160" rows="3" /></label>
                  <div className="profile-form-row">
                    <label>Location<input name="location" value={profileDraft.location} onChange={(event) => setProfileDraft({ ...profileDraft, location: event.target.value })} placeholder="City, country" maxLength="60" /></label>
                    <label>Favorite genre<select name="favoriteGenre" value={profileDraft.favoriteGenre} onChange={(event) => setProfileDraft({ ...profileDraft, favoriteGenre: event.target.value })}>
                      {['Literary fiction', 'Fiction', 'Fantasy', 'Romance', 'Mystery', 'Biography', 'History', 'Science', 'Poetry', 'Nonfiction'].map((genre) => <option key={genre}>{genre}</option>)}
                    </select></label>
                  </div>
                  {profileError && <p className="profile-error" role="alert">{profileError}</p>}
                  <div className="profile-form-actions"><button className="primary" type="submit">Save profile</button><button className="secondary" type="button" onClick={cancelProfileEdit}>Cancel</button></div>
                </form>
              ) : (
                <>
                  <div className="profile-description">
                    <p>{profileData.bio || 'Building a thoughtful reading community, one story at a time.'}</p>
                    <div><span>{profileData.location || 'Location not set'}</span><span>Reads {profileData.favoriteGenre || 'Literary fiction'}</span></div>
                  </div>
                  <div className="profile-stats">
                    <div><strong>{followers.toLocaleString()}</strong><span>Followers</span></div>
                    <div><strong>{following.length}</strong><span>Following</span></div>
                    <div><strong>{friends.length}</strong><span>Friends</span></div>
                    <div><strong>{books.length}</strong><span>In library</span></div>
                  </div>
                  <div className="profile-library">
                    <div className="profile-shelf-heading"><h3>On the shelf</h3><span>{books.filter((book) => book.progress > 0 && book.progress < 100).length} currently reading</span></div>
                    <div className="profile-book-row">
                      {books.map((book) => <button key={book.id} className="profile-book" onClick={() => setSelected(book)} aria-label={`Open ${book.title}`}>
                        <span className="profile-book-cover" style={{ background: book.color }}>{book.title.charAt(0)}</span>
                        <strong>{book.title}</strong><small>{book.progress}% read</small>
                      </button>)}
                    </div>
                  </div>
                </>
              )}
            </article>
          </section>
        ) : active === 'Notifications' ? (
          <section className="notifications-page">
            <div className="profile-page-heading">
              <div><p className="eyebrow">Your activity</p><h2>Notifications</h2></div>
              <div className="notification-actions">
                <button className="secondary" onClick={markAllNotificationsRead} disabled={!notifications.some((notification) => !notification.read)}>Mark all read</button>
                <button className="text-action" onClick={clearNotifications} disabled={!notifications.length}>Clear</button>
              </div>
            </div>
            <div className="notification-filters">
              {['All', 'Unread'].map((filter) => <button key={filter} className={notificationFilter === filter ? 'selected' : ''} onClick={() => setNotificationFilter(filter)}>{filter}{filter === 'Unread' && <span>{notifications.filter((notification) => !notification.read).length}</span>}</button>)}
            </div>
            <div className="notification-list">
              {notifications.filter((notification) => notificationFilter === 'All' || !notification.read).length ? notifications.filter((notification) => notificationFilter === 'All' || !notification.read).map((notification) => (
                <article key={notification.id} className={notification.read ? 'notification-row' : 'notification-row unread'}>
                  <span className="notification-dot" />
                  <div><h3>{notification.title}</h3><p>{notification.detail}</p><time>{new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(notification.createdAt))}</time></div>
                  {!notification.read && <button className="text-action" onClick={() => {
                    const next = notifications.map((item) => item.id === notification.id ? { ...item, read: true } : item)
                    setNotifications(next)
                    localStorage.setItem('swift-book-notifications', JSON.stringify(next))
                  }}>Mark read</button>}
                </article>
              )) : (
                <div className="notifications-empty"><span>♢</span><h3>{notificationFilter === 'Unread' ? 'You’re all caught up' : 'Nothing new yet'}</h3><p>Friend, channel, and profile activity you take in Swift Book will appear here.</p></div>
              )}
            </div>
          </section>
        ) : active === 'Administration' && isOwner ? (
          <section className="admin-page">
            <div className="profile-page-heading">
              <div><p className="eyebrow">Owner access</p><h2>Administration</h2></div>
              <span className="admin-owner-badge">{alphaActive ? 'Owner · Alpha account' : `Owner · ${OWNER_EMAIL}`}</span>
            </div>
            <div className="admin-grid">
              <article><span>Account owner</span><strong>mustaeensalawu08@gmail.com</strong><small>Full administrator access</small></article>
              <article><span>Followers</span><strong>{followers.toLocaleString()}</strong><small>{goldTickEligible ? 'Gold-tier account' : blueTickEligible ? 'Blue-tier account' : 'Standard account'}</small></article>
              <article><span>Verification</span><strong>Creator</strong><small>Green identity badge</small></article>
            </div>
            <div className="admin-tools">
              <article><h3>Community</h3><p>Review users, channels, and reported content.</p><button className="secondary" onClick={() => setActive('Friends')}>Open community</button></article>
              <article><h3>Creator earnings</h3><p>Manage verification, ads, memberships, and payout setup.</p><button className="secondary" onClick={() => setActive('Creator Studio')}>Open Creator Studio</button></article>
              <article><h3>Account security</h3><p>Google OAuth verification is required for secure administrator sign-in.</p><button className="secondary" disabled>OAuth credentials required</button></article>
            </div>
          </section>
        ) : active === 'Creator Studio' ? (
          <section className="studio-view">
            <div className="social-heading">
              <div><p className="eyebrow">Build your audience</p><h2>Creator Studio <span className="verified creator-badge" title="Verified creator" aria-label="Verified creator">✓</span></h2></div>
              <span className="payment-status">Payments not configured</span>
            </div>
            <div className="revenue-cards">
              <article><span>Available balance</span><strong>$0.00</strong><small>Payout unavailable</small></article>
              <article><span>Monthly revenue</span><strong>$0.00</strong><small>Ready to grow</small></article>
              <article><span>Followers</span><strong>{followers.toLocaleString()}</strong><small>{blueTickEligible ? 'Blue tick eligible' : `${Math.max(0, 2000 - followers)} more needed`}</small></article>
            </div>
            <article className="blue-tick-card">
              <div className="blue-tick-mark">✓</div>
              <div className="blue-tick-copy">
                <p className="eyebrow">Creator verification</p>
                <h3>Blue verified badge</h3>
                <p>{blueTickEligible ? 'You have reached 2,000 followers and qualify for the blue tick.' : `Reach 2,000 followers to qualify. ${Math.max(0, 2000 - followers)} followers to go.`}</p>
              </div>
              <div className="blue-tick-plan">
                <strong>₦3,800</strong><span>/ month</span>
                <button
                  className={blueTickSubscription ? 'secondary active-action' : 'primary'}
                  disabled={!blueTickEligible}
                  onClick={toggleBlueTickSubscription}
                >
                  {blueTickSubscription ? 'Cancel subscription' : blueTickEligible ? 'Subscribe' : 'Not eligible'}
                </button>
              </div>
            </article>
            <article className="gold-tick-card">
              <div className="gold-tick-mark">✓</div>
              <div className="gold-tick-copy">
                <p className="eyebrow">Premium creator verification</p>
                <h3>Gold verified badge</h3>
                <p>{goldTickEligible ? 'You have more than 10,000 followers and qualify for the gold tick.' : `Have more than 10,000 followers to qualify. ${Math.max(0, 10001 - followers)} followers to reach the next tier.`}</p>
              </div>
              <div className="gold-tick-plan">
                <strong>₦9,000</strong><span>/ month</span>
                <button
                  className={goldTickSubscription ? 'secondary active-action' : 'primary'}
                  disabled={!goldTickEligible}
                  onClick={toggleGoldTickSubscription}
                >
                  {goldTickSubscription ? 'Cancel subscription' : goldTickEligible ? 'Subscribe' : 'Not eligible'}
                </button>
              </div>
            </article>
            <article className="payout-card">
              <div>
                <p className="eyebrow">Payout account</p>
                <h3>Opay / PalmPay</h3>
                <p>Account ending in 8071</p>
              </div>
              <span className="payment-status">Payouts not configured</span>
            </article>
            <article className="ad-card">
              <div className="ad-preview">
                <span>AD</span>
                <strong>Sponsored placement</strong>
                <small>192 × 48 library banner</small>
              </div>
              <div className="ad-copy">
                <p className="eyebrow">Advertising</p>
                <h3>Sell book and brand placements</h3>
                <p>Each approved ad placement is priced at <strong>₦1,500</strong>.</p>
              </div>
              <button className={adsEnabled ? 'secondary active-action' : 'primary'} onClick={toggleAds}>
                {adsEnabled ? 'Ad sales active' : 'Enable ad sales'}
              </button>
            </article>
            <div className="monetization-grid">
              <article className="membership-card">
                <p className="eyebrow">Reader membership</p>
                <h3>Offer premium access</h3>
                <p>Give paying members early chapters, private discussions, and exclusive book notes.</p>
                <div className="plan-options">
                  <button className={membership === 'monthly' ? 'plan active-action' : 'plan'} onClick={() => chooseMembership('monthly')}><strong>$5</strong><span>/ month</span></button>
                  <button className={membership === 'annual' ? 'plan active-action' : 'plan'} onClick={() => chooseMembership('annual')}><strong>$50</strong><span>/ year</span></button>
                </div>
                <button className="primary full-width" onClick={() => {}} disabled>{membership === 'free' ? 'Membership payment unavailable' : 'Payment unavailable'}</button>
              </article>
              <article className="tip-card">
                <p className="eyebrow">Support</p>
                <h3>Reader tips</h3>
                <p>Add one-click tips to books and author pages.</p>
                <div className="tip-options">
                  {[3, 5, 10].map((amount) => <button key={amount} disabled>${amount}</button>)}
                </div>
              </article>
              <article className="insights-card">
                <div>
                  <p className="eyebrow">Consent-based insights</p>
                  <h3>Aggregate audience data</h3>
                  <p>Generate anonymized trend reports for publishers. Raw identities and reading history are never sold.</p>
                </div>
                <label className="consent-toggle">
                  <input type="checkbox" checked={analyticsConsent} onChange={(event) => setAnalytics(event.target.checked)} />
                  <span><i /></span>
                  <b>{analyticsConsent ? 'Sharing opted in' : 'Sharing opted out'}</b>
                </label>
                {analyticsConsent && (
                  <div className="insight-preview">
                    <span>Top category <strong>Fiction</strong></span>
                    <span>Avg. session <strong>18 min</strong></span>
                    <span>Repeat readers <strong>64%</strong></span>
                  </div>
                )}
              </article>
            </div>
          </section>
        ) : (
          <>
            <div className="section-heading"><h2>Recently opened</h2><button>View all</button></div>
            <div className="book-grid">
              {visibleBooks.map((book) => (
                <button className="book-card" key={book.id} onClick={() => setSelected(book)}>
                  <div className="cover" style={{ background: book.color }}>
                    <span>{book.title.charAt(0)}</span>
                    <i>{book.category}</i>
                  </div>
                  <div className="book-meta"><h3>{book.title}</h3><p>{book.author}</p></div>
                  <div className="progress"><span style={{ width: `${book.progress}%` }} /></div>
                  <small>{book.progress}% read</small>
                </button>
              ))}
            </div>
          </>
        )}
      </section>
      {voiceCall && (
        <div className={`call-overlay ${voiceCall.mode}`} role="dialog" aria-modal="true" aria-label={`${voiceCall.mode} call`}>
          {voiceCall.mode === 'video' && <div className="video-preview"><span>Camera preview</span></div>}
          <div className="call-person">
            <div className="call-avatar" style={{ background: voiceCall.person.color }}>{voiceCall.person.initials}</div>
            <h2>{voiceCall.person.name}</h2>
            <p>{voiceCall.mode === 'video' ? 'Video call' : 'Voice call'} · Calling</p>
          </div>
          <div className="call-controls">
            <button type="button" title="Mute microphone">Mic</button>
            {voiceCall.mode === 'video' && <button type="button" title="Toggle camera">Cam</button>}
            <button type="button" className="end-call" onClick={() => setVoiceCall(null)} title="End call">End</button>
          </div>
        </div>
      )}
    </main>
  )
}

export default App
