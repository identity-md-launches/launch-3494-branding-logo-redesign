import { Mark } from "../brand/Logo.tsx";

const ASSETS = [
  { file: "imd-picks-wordmark", name: "Wordmark", use: "Headers, documents, partner pages." },
  { file: "imd-picks-stacked", name: "Stacked lockup", use: "Square spaces and posters." },
  { file: "imd-picks-mark", name: "Mark", use: "Where the name is already nearby." },
  { file: "imd-picks-icon", name: "App icon", use: "Avatars and home screens." },
] as const;

const SWATCHES = [
  { name: "Emerald", hex: "#2FBF85", role: "Mark dots, actions" },
  { name: "Deep emerald", hex: "#0B7A50", role: "Mark on light" },
  { name: "Black", hex: "#060A08", role: "Page" },
  { name: "Silver", hex: "#EEF3F0", role: "Metal, top" },
  { name: "Pewter", hex: "#8FA39A", role: "Metal, bottom" },
] as const;

/** Brand kit: previews of every logo file on dark and light, with SVG and PNG downloads. */
export function BrandKit() {
  return (
    <section className="stack" aria-labelledby="brand-h">
      <div className="intro">
        <h1 id="brand-h">Brand kit</h1>
        <p className="lede">Download the IMD Picks logo. Use the dark files on black or deep green, the light files on white.</p>
      </div>
      <ul className="kit">
        {ASSETS.map((a) => (
          <li key={a.file} className="card kit-item">
            <div className="kit-previews">
              <img className="tile dark" src={`./brand/${a.file}-dark.svg`} alt={`${a.name} on dark`} loading="lazy" />
              <img className="tile light" src={`./brand/${a.file}-light.svg`} alt={`${a.name} on light`} loading="lazy" />
            </div>
            <h2>{a.name}</h2>
            <p className="muted">{a.use}</p>
            <div className="downloads">
              {(["dark", "light"] as const).map((v) => (
                <span key={v} className="dl-group">
                  <span className="fine">{v === "dark" ? "Dark" : "Light"}</span>
                  <a className="btn ghost small" href={`./brand/${a.file}-${v}.svg`} download aria-label={`${a.name}, ${v}, SVG`}>SVG</a>
                  <a className="btn ghost small" href={`./brand/${a.file}-${v}.png`} download aria-label={`${a.name}, ${v}, PNG`}>PNG</a>
                </span>
              ))}
            </div>
          </li>
        ))}
      </ul>
      <div className="card">
        <h2>Colors</h2>
        <ul className="swatches">
          {SWATCHES.map((s) => (
            <li key={s.hex} className="swatch">
              <span className="chipcolor" style={{ background: s.hex }} aria-hidden="true" />
              <span><b>{s.name}</b> <span className="num">{s.hex}</span><br /><span className="fine">{s.role}</span></span>
            </li>
          ))}
        </ul>
      </div>
      <div className="card">
        <h2>Use it well</h2>
        <ul className="facts">
          <li>Keep clear space around the logo equal to the height of the mark's centre ring.</li>
          <li>Use the wordmark at 20 px tall or more and the mark at 16 px or more. Below 24 px the mark drops its ring.</li>
          <li>Do not recolour, stretch, outline or add shadows. The dots stay emerald and the stem stays metal.</li>
        </ul>
        <p className="report-sign"><Mark size={20} /><span>The mark: a metal stem for precision, seven Swarm dots, and the one pick they close around.</span></p>
      </div>
    </section>
  );
}
