// Whale migration: interactive map of humpback whale sightings per month, with a streamgraph.
//
// Files in this folder (the end product; the data work lives in Dropbox/Data_vis/Whale_migration):
//   whale_month_explorer.html   made by the "Interactive: where are whales seen each month?" section of
//                               whale_sightings_map.ipynb, which saves it straight into this folder.
//
// Only aggregated pictures of the data go on the site: the OBIS-SEAMAP terms don't allow
// redistributing the sightings themselves.
// "?url" makes Vite publish the page as-is and give its address.
import { useEffect, useRef, useState } from 'react'
import EXPLORER_URL from './whale_month_explorer.html?url'

export const meta = {
  title: 'Whale migration',
  description: 'Where humpback whales are seen in the North Pacific',
  date: '2026-12-04',
  tags: ['whales', 'ocean', 'interactive map'],
  bannerPosition: 'center 84%',
  // The same for phones, where the sides of the photo are cut off: change the first value (0% = left, 100% = right)
  bannerPositionPhone: '48% 35%',
  // Zoom on phones, so the tail sits below the title (a higher second value above moves the tail up)
  bannerZoomPhone: 1.6,
  bannerLocation: 'Onekahakaha Beach Park, Big Island Hawai\'i',
}

export default function WhaleMigration() {
  // The explorer reports its height (it is taller on phones, where the streamgraph sits below the map)
  const frame = useRef(null)
  const [frameHeight, setFrameHeight] = useState(null)
  useEffect(() => {
    const onMessage = (e) => {
      if (e.source === frame.current?.contentWindow && typeof e.data?.wxHeight === 'number') {
        setFrameHeight(e.data.wxHeight)
      }
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [])

  return (
    <>
      {/* Story: introduction */}
      <div className="viz-story">
        <p>
          In the North Pacific ocean, Humpback whales travel hundreds to thousands of miles each year to reach the 
          feeding grounds in the north in Summer and the warm breeding grounds in the south in Winter. 
          To spot these majestic whales you need to be at the right place and at the right time.
        </p>
        <p>
          This interactive visualization shows how many humpback whales have been seen and recorded in the five most common locations 
          in the North Pacific. The map lights up where the sightings 
          took place and the streamgraph show the number of sightings in each month. By hovering over (or tapping on) the months you can see the numbers of sightings in each region.
        </p>
      </div>

      <figure className="viz-wide viz-phone-full" style={{ marginTop: '2em', marginBottom: '2em' }}>
        {/* As wide as possible, but never taller than 90% of the window (width = height x 1.463),
            so the whole map and streamgraph fit on the screen without scrolling */}
        <div style={{ width: 'min(100%, calc(90vh * 1.463))', margin: '0 auto' }}>
          <iframe
            ref={frame}
            src={EXPLORER_URL}
            title="Interactive map of the North Pacific showing where humpback whales are sighted in each month, with a streamgraph of the monthly sightings per region"
            style={{
              display: 'block',
              width: '100%',
              // until the explorer reports its height: the proportions of the map made by the notebook
              ...(frameHeight ? { height: frameHeight } : { aspectRatio: '1.463' }),
              border: 0,
              background: '#0b0f17',
            }}
          />
          <figcaption style={{ marginTop: '0.5em', fontSize: '0.9em', color: 'var(--text-muted)' }}>
            The map glows where humpback whales were sighted.{' '}
            <span className="only-wide">Hover over a month in the streamgraph to see where whales were seen in that month.</span>
            <span className="only-phone">Tap a month in the streamgraph to see where whales were seen in that month.</span>
            {' '}Each ribbon of the streamgraph shows the sightings per month in one region.
            Numbers are totals of all sightings recorded on Happywhale from 1968 to November 2026, most of them since 2010.
            Data: Happywhale.com via OBIS-SEAMAP. Background map: NASA Blue Marble (July 2004).
          </figcaption>
        </div>
      </figure>

      {/* Story: continued */}
      <div className="viz-story">
        <h2>Seasonal pattern</h2>
        <p>
          This map clearly shows the whales migrating to the North in summer, including Alaska and British Columbia, 
          and to the South in winter, including Mexico and Hawai'i. Humpback whales are spotted 
          in California throughout the whole year, but mostly in the summer. These recorded numbers are 
          influenced by the number of people visiting that area and the surface activity of the whales. The actual 
          number of whales in each area could therefore be quite different. However, this map clearly shows their migrational pattern.
        </p>

        <h2>Data source</h2>
        <p>
          Whale sightings from{' '}
          <a href="https://obis.org/dataset/fcbb56da-7237-43a3-831e-d45571496c68">Happywhale: Humpback whale in North Pacific Ocean</a>{' '}
          (version 1.12.0, 2026, doi:10.82144/4991ec34), published in{' '}
          <a href="https://seamap.env.duke.edu/">OBIS-SEAMAP</a>{' '}
          (<a href="https://doi.org/10.5670/oceanog.2009.42">Halpin et al. 2009</a>).
          Background map:{' '}
          <a href="https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/">NASA Blue Marble Next Generation</a>.
        </p>
      </div>
    </>
  )
}

//Data processing and animation made with help from Claude (Opus 5.5, Anthropic). 
//Design choices, photos, and all text are by the author.