import React, { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { TopBar } from '../components/ui'
import groups from '../data/filmSources.json'

const TITLE = '54 Problems With the Book of Mormon: Can They Be Explained?'
const FILM_URL = 'https://youtu.be/sfZfSN0hzdQ'

const total = groups.reduce((sum, g) => sum + g.items.length, 0)
const host = (url) => new URL(url).hostname.replace(/^www\./, '')
const matches = (item, words) => {
  const text = [item.author, item.title, item.where, item.url].filter(Boolean).join(' ').toLowerCase()
  return words.every((w) => text.includes(w))
}

function Source({ item }) {
  const { n, author, title, where, url, note } = item
  return (
    <li id={`s${n}`} className="src-item">
      <a className="src-n" href={`#s${n}`} aria-label={`Link to source ${n}`}>{n}</a>
      <div>
        {author && <div className="src-author">{author}</div>}
        <div className="src-title">
          {url ? <a href={url} target="_blank" rel="noopener noreferrer">{title}</a> : title}
        </div>
        <div className="src-where">
          {where}
          {url && <span className="src-host">{host(url)} ↗</span>}
          {note && <span className="src-note">{note}</span>}
        </div>
      </div>
    </li>
  )
}

export default function FilmSources() {
  const [query, setQuery] = useState('')
  const shown = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean)
    return groups
      .map((g) => ({ ...g, items: g.items.filter((item) => matches(item, words)) }))
      .filter((g) => g.items.length)
  }, [query])
  const count = shown.reduce((sum, g) => sum + g.items.length, 0)

  useEffect(() => {
    const before = document.title
    document.title = `Sources: ${TITLE}`
    // the page loads lazily, so the browser has already missed any #s12 in the address
    if (window.location.hash) document.getElementById(window.location.hash.slice(1))?.scrollIntoView()
    return () => { document.title = before }
  }, [])

  return (
    <div className="page bom film-sources">
      <TopBar title="Film sources" />
      <main className="src-page">
        <header className="src-head">
          <h1>Sources for the film</h1>
          <p className="src-film">{TITLE}</p>
          <p className="src-intro">
            {total} first printings, letters, church publications, believers’ replies and scientific papers.
            Open them and check our work.
          </p>
          <a className="src-watch" href={FILM_URL} target="_blank" rel="noopener noreferrer">
            <img src="/film/book-of-mormon-54.jpg" width="1280" height="720" alt="" />
            <span className="btn primary">Watch the film</span>
          </a>
        </header>

        <div className="src-tools">
          <input
            type="search" value={query} onChange={(e) => setQuery(e.target.value)}
            placeholder="Author, title or year" aria-label="Search the sources"
          />
          <p role="status">{query.trim() ? `${count} of ${total} sources` : `${total} sources`}</p>
        </div>

        {!query.trim() && (
          <nav className="src-nav" aria-label="Kinds of source">
            {groups.map((g) => <a key={g.key} href={`#${g.key}`}>{g.title} <span>{g.items.length}</span></a>)}
          </nav>
        )}

        {shown.map((g) => (
          <section key={g.key} id={g.key} className="src-group">
            <h2>{g.title}</h2>
            <ol>{g.items.map((item) => <Source key={item.n} item={item} />)}</ol>
          </section>
        ))}
        {!count && <p className="src-empty">No source matches “{query.trim()}”. Try a last name or a year.</p>}

        <footer className="src-foot">
          <Link className="btn" to="/book-of-mormon">The Book of Mormon text analysis</Link>
          <a className="btn" href="/scripture/">Verse-by-verse reader</a>
        </footer>
      </main>
    </div>
  )
}
