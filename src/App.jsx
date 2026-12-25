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

function App() {
  const [user, setUser] = useState(() => localStorage.getItem('swift-book-user'))
  const [mode, setMode] = useState('login')
  const [active, setActive] = useState('Library')
  const [selected, setSelected] = useState(null)
  const [query, setQuery] = useState('')
  const [friends, setFriends] = useState(() => JSON.parse(localStorage.getItem('swift-book-friends') || '[]'))
  const [following, setFollowing] = useState(() => JSON.parse(localStorage.getItem('swift-book-following') || '[]'))
  const [joined, setJoined] = useState(() => JSON.parse(localStorage.getItem('swift-book-channels') || '[]'))
  const [membership, setMembership] = useState(() => localStorage.getItem('swift-book-membership') || 'free')
  const [analyticsConsent, setAnalyticsConsent] = useState(() => localStorage.getItem('swift-book-analytics-consent') === 'true')

  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {})
    }
  }, [])

  function handleAuth(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const name = form.get('name')?.trim() || form.get('email')?.split('@')[0] || 'Reader'
    localStorage.setItem('swift-book-user', name)
    setUser(name)
  }

  function toggleFriend(id) {
    const next = friends.includes(id) ? friends.filter((item) => item !== id) : [...friends, id]
    setFriends(next)
    localStorage.setItem('swift-book-friends', JSON.stringify(next))
  }

  function toggleFollowing(id) {
    const next = following.includes(id) ? following.filter((item) => item !== id) : [...following, id]
    setFollowing(next)
    localStorage.setItem('swift-book-following', JSON.stringify(next))
  }

  function toggleChannel(id) {
    const next = joined.includes(id) ? joined.filter((item) => item !== id) : [...joined, id]
    setJoined(next)
    localStorage.setItem('swift-book-channels', JSON.stringify(next))
  }

  function chooseMembership(plan) {
    setMembership(plan)
    localStorage.setItem('swift-book-membership', plan)
  }

  function setAnalytics(value) {
    setAnalyticsConsent(value)
    localStorage.setItem('swift-book-analytics-consent', String(value))
  }

  if (!user) {
    return (
      <main className="auth-page">
        <section className="auth-art" aria-label="Swift Book">
          <div className="art-mark"><span>S</span></div>
          <p>Stories move.<br />Your library follows.</p>
        </section>
        <section className="auth-card">
          <button className="brand" onClick={() => setMode('login')} aria-label="Swift Book home">
            <span className="brand-icon">S</span><span>Swift Book</span>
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
            <label>Email address<input name="email" type="email" placeholder="you@example.com" required /></label>
            <label>Password<input name="password" type="password" placeholder="At least 8 characters" minLength="8" required /></label>
            <button className="primary" type="submit">{mode === 'login' ? 'Sign in' : 'Create account'} <span>→</span></button>
          </form>
          <p className="privacy">By continuing, you agree to our Terms and Privacy Policy.</p>
        </section>
      </main>
    )
  }

  const visibleBooks = books.filter((book) => `${book.title} ${book.author} ${book.category}`.toLowerCase().includes(query.toLowerCase()))

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <div className="brand"><span className="brand-icon">S</span><span>Swift Book</span></div>
        <nav>
          {['Library', 'Discover', 'Friends', 'Channels', 'Saved', 'Creator Studio'].map((item) => (
            <button key={item} className={active === item ? 'active' : ''} onClick={() => setActive(item)}>
              <span>{item === 'Library' ? '▦' : item === 'Discover' ? '⌕' : item === 'Friends' ? '◎' : item === 'Channels' ? '#' : item === 'Saved' ? '♡' : '$'}</span>{item}
            </button>
          ))}
        </nav>
        <div className="profile">
          <div className="avatar">{user.charAt(0).toUpperCase()}</div>
          <div><strong>{user}<span className="verified" title="Verified creator" aria-label="Verified creator">✓</span></strong><span>Creator · Reader</span></div>
          <button onClick={() => { localStorage.removeItem('swift-book-user'); setUser(null) }} title="Sign out">↗</button>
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
              <div className="social-stats"><strong>{friends.length}</strong><span>Friends</span><strong>{following.length}</strong><span>Following</span></div>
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
        ) : active === 'Creator Studio' ? (
          <section className="studio-view">
            <div className="social-heading">
              <div><p className="eyebrow">Build your audience</p><h2>Creator Studio <span className="verified creator-badge" title="Verified creator" aria-label="Verified creator">✓</span></h2></div>
              <span className="payment-status">Payments not configured</span>
            </div>
            <div className="revenue-cards">
              <article><span>Available balance</span><strong>$0.00</strong><small>Payout unavailable</small></article>
              <article><span>Monthly revenue</span><strong>$0.00</strong><small>Ready to grow</small></article>
              <article><span>Members</span><strong>{following.length}</strong><small>Direct followers</small></article>
            </div>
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
    </main>
  )
}

export default App
