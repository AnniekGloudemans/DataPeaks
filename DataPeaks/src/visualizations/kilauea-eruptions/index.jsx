// Interactive chart exported by Kilauea_fountain_height.ipynb (Plotly) into this folder.
// Re-run the notebook to update it. "?url" makes Vite publish the file as-is and give its address.
import CHART_URL from './kilauea_fountain_height.html?url'

export const meta = {
  title: 'Kīlauea eruptions',
  description: 'Recent activity in the Halemaʻumaʻu crater',
  date: '2026-11-05',
  tags: ['volcanoes', 'Hawai\'i'],
  // Which part of banner.jpg to show: horizontal then vertical (0% = top, 100% = bottom)
  bannerPosition: 'center 90%',
  // The same for phones, where the sides of the photo are cut off: change the first value (0% = left, 100% = right)
  bannerPositionPhone: '60% 90%',
  // Where the banner photo was taken (shown with the photo credit)
  bannerLocation: 'Halemaʻumaʻu crater, Kīlauea',
}

export default function KilaueaEruptions() {
  return (
    <>
      {/* Story: introduction */}
      <div className="viz-story">
        <p>
          The Kīlauea volcano in Hawai'i Volcanoes National Park has been putting up a show since the night of December 23 in 2024 with lava fountains reaching up to 500 meters in height. 
          The activity is taking place in the Halemaʻumaʻu crater with lava periodically fountaining from two vents.
        </p>
        <p>
          This visualization of USGS Hawaiian Volcano Observatory preliminary data shows the fountain heights and details recorded for 58 episodes in the last two years (until Dec. 2026). 
          The eruptions are typically taking place every couple of weeks and sometimes reach even higher than the iconic Eiffel tower in Paris. 
          Witnessing the rumble and feeling the heat coming from the volcano is truly spectacular.  
        </p>
      </div>

      <figure className="viz-wide viz-phone-full" style={{ marginTop: '2em', marginBottom: '2em' }}>
        {/* "viz-chart-frame" (App.css) sets the frame's size: wide on screens, tall on phones,
            where the chart shows its flipped version */}
        <iframe
          className="viz-chart-frame"
          src={CHART_URL}
          title="Interactive scatter plot of maximum lava fountain height for each Kīlauea eruption episode"
          style={{
            display: 'block',
            width: '100%',
            border: 0,
            // proportions on phones: '3 / 4' for the scrollable chart (PHONE_LAYOUT "scroll" in the notebook),
            // '3 / 5' for the flipped one ("flipped")
            '--phone-aspect': '3 / 4',
            background: '#000',
          }}
        />
        <figcaption style={{ marginTop: '0.5em', fontSize: '0.9em', color: 'var(--text-muted)' }}>
          <span className="only-wide">Hover over a point to see details for that episode.</span>
          <span className="only-phone">Tap a point to see details for that episode, and drag the bar under the chart to see other episodes.</span>
          {' '}The point size shows how long the episode lasted, and the color and y-axis indicates the maximum fountain height. 
          Data: USGS Hawaiian Volcano Observatory. Last updated: 18 Dec. 2026.
        </figcaption>
      </figure>

      {/* Story: continued */}
      <div className="viz-story">
        <h2>Data source</h2>
        <p>
          The data displayed here has been recorded and published by the USGS Hawaiian Volcano Observatory:  
          <a href="https://www.usgs.gov/volcanoes/kilauea/science/eruption-information">https://www.usgs.gov/volcanoes/kilauea/science/eruption-information</a>.
          As noted on their website, these data are preliminary estimates derived from rapid analyses, and not suitable for quantitative analysis. 
        </p>
      </div>

      {/* <figure style={{ margin: '2em 0 0' }}>
        <img
          src={kilauea}
          alt="Shaded-relief elevation map of the Kīlauea summit caldera, showing the caldera rim and the Halemaʻumaʻu crater"
          style={{ display: 'block', maxWidth: '100%', height: 'auto', margin: '0 auto' }}
        />
        <figcaption style={{ marginTop: '0.5em', fontSize: '0.9em', textAlign: 'center' }}>
          Kīlauea summit caldera, from a TOPSAR radar elevation model.
        </figcaption>
      </figure> */}
    </>
  )
}
