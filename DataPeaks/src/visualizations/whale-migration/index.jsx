// Whale migration (DRAFT): looping animation of humpback whale sightings per season.
//
// Files in this folder (the end product; the data work lives in Dropbox/Data_vis/Whale_migration):
//   whale_seasons_animation.mp4   made by the "Animation" section of whale_sightings_map.ipynb.
//                                 Re-run that cell and copy the new file here to update it.
//
// Only aggregated pictures of the data go on the site: the OBIS-SEAMAP terms don't allow
// redistributing the sightings themselves.
import animationUrl from './whale_seasons_animation.mp4'

export const meta = {
  title: 'Whale migration',
  description: 'Where humpback whales are seen in each season in the North Pacific',
  date: '2026-12-04',
  tags: ['whales', 'ocean', 'animation'],
  bannerPosition: 'center 82%',
  bannerLocation: 'Onekahakaha Beach Park, Big Island Hawai\'i',
}

export default function WhaleMigration() {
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
          This animation shows how many humpback whales have been seen in the five most common locations 
          in the North Pacific in four seasons. The map lights up where the sightings 
          took place and the rose shows the relative number of sightings in each month.
        </p>
      </div>

      {/* Video width: change the two 1150/575 values (575 = half of 1150) to make it wider or narrower */}
      <figure
        className="viz-wide"
        style={{
          marginTop: '2em',
          marginBottom: '2em',
          width: 'min(1200px, calc(100vw - 48px))',
          marginLeft: 'calc(50% - min(600px, 50vw - 24px))',
        }}
      >
        <video
          src={animationUrl}
          autoPlay
          loop
          muted
          playsInline
          controls
          aria-label="Animated map of the North Pacific showing where humpback whales are sighted in winter, spring, summer and autumn"
          style={{ display: 'block', width: '100%', height: 'auto', borderRadius: 8, background: '#000' }}
        />
        <figcaption style={{ marginTop: '0.5em', fontSize: '0.9em', color: 'var(--text-muted)' }}>
          The map glows where humpback whales were sighted in each season. Each rose shows the 
          sightings per month in one region, with the total number per season listed below the 
          region name. The dashed rings show the relative average of sightings over a year. 
          Data: Happywhale.com via OBIS-SEAMAP. Background map: NASA Blue Marble (July 2004).  
        </figcaption>
      </figure>

      {/* Story: continued */}
      <div className="viz-story">
        <h2>Seasonal pattern</h2>
        <p>
          This map clearly shows the whales migrating to the North in summer, including Alaska and British Columbia, 
          and to the South in winter, including Mexico and Hawai'i. Humpback whales are spotted 
          in California throughout the whole year, but mostly in the Summer. However, these numbers are 
          directly related to the number of people visiting that area and looking for whales. The actual 
          number of whales in each area could be quite different.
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