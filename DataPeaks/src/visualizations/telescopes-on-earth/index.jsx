// Telescopes on Earth: interactive 3D globe (globe.gl) of the world's large optical telescopes.
//
// Files in this folder (the end product; the data work lives in Dropbox/Data_vis/Telescopes_on_Earth):
//   telescope_sites.json   written by Telescopes_on_Earth/export_globe_data.ipynb
//   earth-blue-marble.jpg  NASA Blue Marble texture, copied by the same notebook
//   telescope-globe.js     the globe itself; visual settings are in its CONFIG block
//   telescopes-globe.css   styles (all classes start with "tg-")
import { useEffect, useRef, useState } from 'react'
import data from './telescope_sites.json'
import earthImageUrl from './earth-blue-marble.jpg'
import './telescopes-globe.css'

export const meta = {
  title: 'Telescopes on Earth',
  description: "Locations of the world's largest optical telescopes",
  date: '2026-11-13',
  tags: ['astronomy', 'telescopes', '3D globe'],
  // Which part of banner.jpg to show: horizontal then vertical (0% = top, 100% = bottom)
  bannerPosition: 'center 48%',
  // The same for phones, where the sides of the photo are cut off: change the first value (0% = left, 100% = right)
  bannerPositionPhone: '65% 48%',
  bannerLocation: 'Canada France Hawai\'i Telescope on Maunakea',
}

// Phones and tablets: the hint talks about tapping and pinching instead of clicking and scrolling
const isTouchScreen = typeof window !== 'undefined' && window.matchMedia('(hover: none)').matches

const fmtArea = (m2) => `${Math.round(m2).toLocaleString('en-US')} m²`
const fmtYear = (y) => (y == null ? '' : String(Math.round(y)))

export default function TelescopesOnEarth() {
  const containerRef = useRef(null)
  const globeRef = useRef(null)
  const [ready, setReady] = useState(false)
  const [loadError, setLoadError] = useState(null)
  const [showPlanned, setShowPlanned] = useState(false)
  const [selected, setSelected] = useState(null)

  // Create the globe once. telescope-globe.js (and three.js) is imported lazily, so other
  // pages of the site don't download it.
  useEffect(() => {
    let cancelled = false
    let instance = null
    import('./telescope-globe.js')
      .then(({ createTelescopeGlobe }) => {
        if (cancelled || !containerRef.current) return
        instance = createTelescopeGlobe(containerRef.current, data, {
          earthImageUrl,
          onSelect: setSelected,
        })
        globeRef.current = instance
        setReady(true)
      })
      .catch((err) => {
        if (!cancelled) setLoadError(String(err))
      })
    return () => {
      cancelled = true
      instance?.destroy()
      globeRef.current = null
    }
  }, [])

  useEffect(() => {
    if (ready) globeRef.current?.setShowPlanned(showPlanned)
  }, [ready, showPlanned])

  return (
    <>
      {/* Story: introduction */}
      <div className="viz-story">
        <p>
          This world's largest optical telescopes are predominantly located at a few special mountain tops in the world. 
          These places provide the ideal conditions for stargazing: they are high, dry, and dark. 
          By minimizing the effect of the atmosphere and human light pollution, the telescopes can collect faint light from distant objects with minimal interference. 
          This visualization shows the locations of all optical and near-infrared telescopes larger than 3-meters (about 10 feet) in diameter.
          The white columns represent the combined collecting area of the telescope mirrors on that mountain top. 
          These pristine places include Maunakea on Hawai'i Island, Paranal and Cerro Pachón in the Chilean desert, and Spain's Canary Island La Palma.    
        </p>
      </div>

      <figure className="viz-wide" style={{ marginTop: '2em', marginBottom: '2em' }}>
        <div className="tg-controls">
          <label className="tg-toggle">
            <input
              type="checkbox"
              checked={showPlanned}
              onChange={(e) => setShowPlanned(e.target.checked)}
            />
            Show telescopes under construction
          </label>
          <div className="tg-legend" aria-hidden="true">
            {showPlanned && (
              <span className="tg-legend-item">
                <span className="tg-swatch planned" /> Under construction
              </span>
            )}
          </div>
        </div>

        <div className="tg-stage">
          <div
            ref={containerRef}
            className="tg-globe"
            role="img"
            aria-label="Interactive 3D globe showing the locations of the world's large optical telescopes"
          />
          {!ready && !loadError && <div className="tg-status">Loading globe…</div>}
          {loadError && <div className="tg-status">The globe could not be loaded.</div>}
          {ready && !selected && (
            <div className="tg-hint">
              {isTouchScreen
                ? 'Drag to rotate · pinch to zoom · tap a site for details'
                : 'Drag to rotate · click the globe, then scroll to zoom · click a telescope site for details'}
            </div>
          )}
          {selected && (
            <DetailsPanel item={selected} onClose={() => globeRef.current?.select(null)} />
          )}
        </div>

        <figcaption style={{ marginTop: '0.5em', fontSize: '0.9em', color: 'var(--text-muted)' }}>
          Each white column is an observing site with its height showing the total
          collecting area of all telescopes there with apertures of 3 meters or more.{' '}
          <span className="only-wide">Click on a site to see the list of telescopes and click the top left box to show future ground-based telescopes currently under construction.</span>
          <span className="only-phone">Tap a site to see the list of telescopes and tap the top left box to show future ground-based telescopes currently under construction.</span>
          {' '}
          Data:{' '}
          <a href={"https://en.wikipedia.org/wiki/List_of_largest_optical_reflecting_telescopes"}>Wikipedia</a> and Wikidata.
          Earth image: NASA Blue Marble.
        </figcaption>
      </figure>

      {/* Story: continued */}
      <div className="viz-story">
        <h2>Data source</h2>
        <p>This visualization has been created by adapting the Wikipedia article{' '}
          <a href="https://en.wikipedia.org/wiki/List_of_largest_optical_reflecting_telescopes">List of largest optical reflecting telescopes</a>{' '}
          (<a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>). Data retrieved: {data.source.exported}. Telescope coordinates are from Wikidata, with two telescope positions corrected by hand.
          <br />
          Earth image: NASA Earth Observatory, Blue Marble Next Generation (Reto Stöckli). Globe made with globe.gl and three.js.
        </p>
      </div>
    </>
  )
}

function DetailsPanel({ item, onClose }) {
  const isSite = item.kind === 'site'
  return (
    <aside className="tg-panel" aria-live="polite">
      <button type="button" className="tg-close" onClick={onClose} aria-label="Close details">
        ×
      </button>
      {isSite ? (
        <>
          <h3>{item.name}</h3>
          <p className="tg-sub">
            {item.telescopes.length} telescope{item.telescopes.length > 1 ? 's' : ''} ·{' '}
            {fmtArea(item.collectingArea)} total collecting area
          </p>
          <ul>
            {item.telescopes.map((t) => (
              <li key={t.name}>
                <span>{t.wiki ? <a href={t.wiki}>{t.name}</a> : t.name}</span>
                <span className="tg-meta">
                  {t.aperture} m{t.apertureNote ? ` (${t.apertureNote})` : ''}
                  {t.firstLight ? ` · ${fmtYear(t.firstLight)}` : ''}
                </span>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <>
          <h3>{item.wiki ? <a href={item.wiki}>{item.name}</a> : item.name}</h3>
          <p className="tg-sub">
            Under construction · {item.location} · {item.aperture} m
            {item.apertureNote ? ` (${item.apertureNote})` : ''} · {fmtArea(item.collectingArea)}
          </p>
          <p className="tg-note">{item.status}</p>
          {item.needsUpdate && (
            <p className="tg-note tg-flag">Wikipedia marks this information as possibly outdated.</p>
          )}
        </>
      )}
    </aside>
  )
}
