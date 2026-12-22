import { useEffect, useState } from 'react'
import './App.css'

const SITE = {
  title: 'DataPeaks',
  tagline: 'A growing collection of data visualizations inspired by nature & people',
  // Which part of the home banner photo to show (0% = top, 100% = bottom)
  bannerPosition: 'center 75%',
  // The same for phones, where the sides of the photo are cut off: change the first value (0% = left, 100% = right)
  bannerPositionPhone: '50% 75%',
  // Credit shown on every banner photo. A page can override it with `bannerCredit` in its meta.
  photographer: 'Anniek Gloudemans',
  // Where the home banner photo was taken (leave empty to show only the credit)
  bannerLocation: 'Aurora Borealis in Iceland',
  about: 'Hi, my name is Anniek Gloudemans. I\'m an astronomer by trade, living on the beautiful island of Hawai\'i. I love being out in nature and capturing its beauty with my camera and data visualization.',
}

// Each visualization lives in src/visualizations/<slug>/index.jsx and exports
// `meta` ({ title, description, date?, tags?, bannerPosition?, bannerPositionPhone?, bannerZoomPhone?, bannerLocation?, bannerCredit? }) plus a default React component.
const modules = import.meta.glob('./visualizations/*/index.jsx', { eager: true })

const visualizations = Object.entries(modules)
  .map(([path, mod]) => {
    const slug = path.split('/')[2]
    return {
      slug,
      meta: { title: slug, tags: [], ...mod.meta },
      Component: mod.default,
      // Folders starting with "_" are drafts: gitignored, so they never reach GitHub.
      draft: slug.startsWith('_'),
    }
  })
  // Extra safety: drafts only show on the dev server, never in a built site.
  .filter((v) => import.meta.env.DEV || !v.draft)
  // Newest first; undated ones last.
  .sort((a, b) => (b.meta.date ?? '').localeCompare(a.meta.date ?? ''))

const allTags = [...new Set(visualizations.flatMap((v) => v.meta.tags))].sort()

// Banner photos: src/assets/banner.jpg for the home page and
// src/visualizations/<slug>/banner.jpg for a visualization (.jpeg, .png and .webp
// also work). Without a photo the banner falls back to the color gradient.
const bannerFiles = import.meta.glob(
  ['./assets/banner.{jpg,jpeg,png,webp}', './visualizations/*/banner.{jpg,jpeg,png,webp}'],
  { eager: true, query: '?url', import: 'default' },
)
const bannerIn = (dir) =>
  Object.entries(bannerFiles).find(([path]) => path.startsWith(`${dir}/banner.`))?.[1]
const homeBanner = bannerIn('./assets')
for (const v of visualizations) v.banner = bannerIn(`./visualizations/${v.slug}`)

// Hash routing (#/<slug>) works on GitHub Pages without server-side rewrites.
function useHashSlug() {
  const read = () => window.location.hash.replace(/^#\/?/, '')
  const [slug, setSlug] = useState(read)
  useEffect(() => {
    const onChange = () => {
      setSlug(read())
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  return slug
}

function formatDate(iso) {
  return new Date(iso + 'T00:00:00').toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

function Navbar() {
  return (
    <nav className="navbar">
      <a className="navbar-brand" href="#/">
        {SITE.title}
      </a>
      <ul>
        <li>
          <a href="#/">All Visualizations</a>
        </li>
      </ul>
    </nav>
  )
}

// `position` picks which part of the photo stays visible when the banner crops it,
// as a CSS background-position such as 'center 70%' (0% = top, 100% = bottom).
// `positionPhone` is the same for phones (up to 600px wide); without it they use `position` too.
// `zoomPhone` enlarges the photo on phones (1.6 = 1.6 times); then `positionPhone` can also move it up and down.
// `location` and `credit` appear as a small caption in the corner of a banner photo.
function Hero({ title, subheading, image, position = 'center', positionPhone = position, zoomPhone, location, credit, tall = false }) {
  const caption = [location, credit && `by ${credit}`].filter(Boolean).join(' · ')
  return (
    <header
      className={`intro-header${image ? ' has-photo' : ''}${tall ? ' tall' : ''}`}
      style={
        image
          ? {
              backgroundImage: `url(${image})`,
              '--banner-position': position,
              '--banner-position-phone': positionPhone,
              '--banner-size-phone': zoomPhone ? `auto ${zoomPhone * 100}%` : 'cover',
            }
          : undefined
      }
    >
      <h1>{title}</h1>
      {subheading && (
        <span className="subheading">
          <span>{subheading}</span>
        </span>
      )}
      {image && caption && <p className="photo-credit">{caption}</p>}
    </header>
  )
}

function Sidebar({ activeTag, onTag }) {
  return (
    <aside className="sidebar">
      <section className="short-about">
        <p>{SITE.about}</p>
      </section>
      {allTags.length > 0 && (
        <section>
          <h5>Featured Tags</h5>
          <div className="tags">
            {allTags.map((tag) => (
              <button
                key={tag}
                type="button"
                className={`tag${tag === activeTag ? ' active' : ''}`}
                onClick={() => onTag(tag === activeTag ? null : tag)}
              >
                {tag}
              </button>
            ))}
          </div>
        </section>
      )}
    </aside>
  )
}

function Home() {
  const [activeTag, setActiveTag] = useState(null)
  const shown = activeTag
    ? visualizations.filter((v) => v.meta.tags.includes(activeTag))
    : visualizations

  return (
    <>
      <Hero
        title={SITE.title}
        subheading={SITE.tagline}
        image={homeBanner}
        position={SITE.bannerPosition}
        positionPhone={SITE.bannerPositionPhone}
        zoomPhone={SITE.bannerZoomPhone}
        location={SITE.bannerLocation}
        credit={SITE.photographer}
        tall
      />
      <div className="container">
        <main>
          {shown.length === 0 && <p className="empty">No visualizations yet.</p>}
          {shown.map(({ slug, meta, draft }) => (
            <article className="post-preview" key={slug}>
              <a href={`#/${slug}`}>
                <h2 className="post-title">
                  {meta.title}
                  {draft && <span className="draft-badge">Draft</span>}
                </h2>
                {meta.description && (
                  <div className="post-content-preview">{meta.description}</div>
                )}
              </a>
              {meta.date && <p className="post-meta">Added on {formatDate(meta.date)}</p>}
            </article>
          ))}
        </main>
        <Sidebar activeTag={activeTag} onTag={setActiveTag} />
      </div>
    </>
  )
}

function VisualizationPage({ viz }) {
  return (
    <>
      <Hero
        title={viz.meta.title}
        subheading={viz.meta.description}
        image={viz.banner}
        position={viz.meta.bannerPosition}
        positionPhone={viz.meta.bannerPositionPhone}
        zoomPhone={viz.meta.bannerZoomPhone}
        location={viz.meta.bannerLocation}
        credit={viz.meta.bannerCredit ?? SITE.photographer}
      />
      <div className="container single viz-body">
        <a className="back" href="#/">
          ← All visualizations
        </a>
        {viz.draft && (
          <p className="draft-note">
            <span className="draft-badge">Draft</span> Only visible on your computer. Remove the
            &ldquo;_&rdquo; from the folder name to publish it.
          </p>
        )}
        <viz.Component />
      </div>
    </>
  )
}

function App() {
  const slug = useHashSlug()
  const current = visualizations.find((v) => v.slug === slug)

  return (
    <>
      <Navbar />
      {current ? <VisualizationPage viz={current} /> : <Home />}
      <footer>
        Copyright &copy; {SITE.title} {new Date().getFullYear()}
        <br />
        Visualization code is AI-assisted; data choices, design, photos and
        text are my own.
      </footer>
    </>
  )
}

export default App
