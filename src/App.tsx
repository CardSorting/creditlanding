import { useMemo } from "react";

type SkinDesign = {
  id: string;
  name: string;
  creator: string;
  mood: string;
  palette: string[];
  likes: number;
  downloads: number;
};

type Stat = {
  label: string;
  value: string;
  hint: string;
};

const gallery: SkinDesign[] = [
  {
    id: "nebula",
    name: "Nebula Alloy",
    creator: "@lina",
    mood: "Holographic + neon mesh",
    palette: ["#0fffc7", "#5918df", "#111827"],
    likes: 2_340,
    downloads: 795
  },
  {
    id: "terra",
    name: "Terra Melt",
    creator: "@kae",
    mood: "Earthy glaze with grain",
    palette: ["#f97316", "#fde68a", "#0f172a"],
    likes: 1_980,
    downloads: 612
  },
  {
    id: "chrome",
    name: "Chromatic Drift",
    creator: "@dels",
    mood: "Iridescent foil and grid",
    palette: ["#67e8f9", "#a855f7", "#101828"],
    likes: 2_802,
    downloads: 901
  },
  {
    id: "noir",
    name: "Noir Silk",
    creator: "@maro",
    mood: "Soft-touch black with micro stripes",
    palette: ["#0f172a", "#1e293b", "#f8fafc"],
    likes: 1_470,
    downloads: 544
  },
  {
    id: "prism",
    name: "Prism Bloom",
    creator: "@ciel",
    mood: "Pastel gradient with chrome chip",
    palette: ["#a5b4fc", "#fbbf24", "#0b132b"],
    likes: 2_118,
    downloads: 710
  },
  {
    id: "signal",
    name: "Signal Noise",
    creator: "@beam",
    mood: "Scanlines, glitch sparks",
    palette: ["#f43f5e", "#22c55e", "#0b1224"],
    likes: 1_761,
    downloads: 503
  }
];

const stats: Stat[] = [
  { label: "Skins minted", value: "84K+", hint: "Shipped globally with premium laminates" },
  { label: "Creators", value: "12.3K", hint: "Designers, illustrators, and hobbyists" },
  { label: "Gallery views", value: "9.4M", hint: "Organic impressions across launches" }
];

function App() {
  const featured = useMemo(() => gallery.slice(0, 3), []);

  return (
    <div className="page">
      <header className="hero">
        <nav className="nav">
          <div className="brand">
            <div className="glyph" />
            <span>Skin Studio</span>
          </div>
          <div className="nav-links">
            <a href="#gallery">Gallery</a>
            <a href="#features">Features</a>
            <a href="#how">How it works</a>
            <button className="ghost">Sign in</button>
            <button className="solid">Create a skin</button>
          </div>
        </nav>
        <div className="hero-grid">
          <div className="hero-copy">
            <p className="eyebrow">Custom credit card skins, built by you.</p>
            <h1>Design bold, tactile skins and publish them to our gallery.</h1>
            <p className="lede">
              Blend shaders, textures, and foils without the production headaches. Publish to the
              gallery, let the community remix, and we take care of precision-fit printing.
            </p>
            <div className="hero-actions">
              <button className="solid">Start designing</button>
              <button className="outline">Browse the gallery</button>
            </div>
            <div className="floating-card">
              <div className="card-chip" />
              <div className="card-meta">
                <div>
                  <p>Live preview</p>
                  <span>Swap textures, emboss, add foil highlights</span>
                </div>
                <div className="pill">Real-time</div>
              </div>
            </div>
          </div>
          <div className="hero-showcase">
            {featured.map((design, index) => (
              <SkinPreview key={design.id} design={design} index={index} />
            ))}
            <div className="hero-badge">
              <span>Trending</span>
              <strong>Creators earning up to $9.4k/mo</strong>
            </div>
          </div>
        </div>
        <div className="stat-row">
          {stats.map((stat) => (
            <StatCard key={stat.label} {...stat} />
          ))}
        </div>
      </header>

      <main>
        <section id="features" className="section features">
          <div className="section-heading">
            <p className="eyebrow">Built for texture nerds</p>
            <h2>Expressive tools with production-ready outputs.</h2>
            <p className="lede">
              Control grain depth, laminate finishes, and align cuts to real card dimensions.
              Export-ready files go straight to our print pipeline.
            </p>
          </div>
          <div className="feature-grid">
            <FeatureCard
              title="Real-time renderer"
              copy="Blend gradients, noise, foil, and spot UV layers. See how light bends before you print."
              tag="WebGL preview"
            />
            <FeatureCard
              title="Precision-fit templates"
              copy="Every major issuer supported. We auto-align chips, numbers, and corners so your design hugs the card."
              tag="Auto dimensions"
            />
            <FeatureCard
              title="Dropship handled"
              copy="We print, cut, pack, and ship. You keep the creative control and royalties."
              tag="Logistics done"
            />
          </div>
        </section>

        <section id="gallery" className="section gallery">
          <div className="section-heading">
            <p className="eyebrow">Community gallery</p>
            <h2>Shop, remix, and spotlight creator skins.</h2>
            <p className="lede">
              Curated sets from the community. Each skin lists finishes, palette, and download stats
              so you know what resonates before releasing.
            </p>
          </div>
          <div className="gallery-grid">
            {gallery.map((design) => (
              <GalleryCard key={design.id} design={design} />
            ))}
          </div>
        </section>

        <section id="how" className="section timeline">
          <div className="section-heading">
            <p className="eyebrow">Launch in days</p>
            <h2>How creators ship skins with Skin Studio.</h2>
            <p className="lede">
              Sketch, preview, publish. We handle the rest - no minimum order quantities, no sourcing
              woes.
            </p>
          </div>
          <div className="steps">
            <Step index={1} title="Design" body="Start from a blank slate or remix a gallery favorite. Build with layers, foil, and die-cuts." />
            <Step index={2} title="Publish" body="Share to your profile. Collect preorders or open downloads with licensing controls." />
            <Step index={3} title="Ship" body="We print and ship direct. Track production status and royalties in real time." />
          </div>
        </section>
      </main>

      <footer className="footer">
        <div>
          <div className="brand">
            <div className="glyph" />
            <span>Skin Studio</span>
          </div>
          <p className="lede">Credit card skins, custom-built and precision-fitted. Join the creator rollout.</p>
        </div>
        <div className="footer-actions">
          <button className="solid">Create a skin</button>
          <button className="outline">Explore gallery</button>
        </div>
      </footer>
    </div>
  );
}

function SkinPreview({ design, index }: { design: SkinDesign; index: number }) {
  return (
    <div className={`skin-card depth-${index}`}>
      <div className="skin-top">
        <div className="skin-id">{design.id}</div>
        <div className="skin-chip" />
      </div>
      <div className="skin-body">
        <p className="skin-name">{design.name}</p>
        <p className="skin-mood">{design.mood}</p>
        <div className="palette">
          {design.palette.map((swatch) => (
            <span key={swatch} style={{ backgroundColor: swatch }} />
          ))}
        </div>
      </div>
      <div className="skin-footer">
        <span>{design.creator}</span>
        <div className="badge">{design.likes.toLocaleString()} likes</div>
      </div>
    </div>
  );
}

function StatCard({ label, value, hint }: Stat) {
  return (
    <div className="stat-card">
      <p className="label">{label}</p>
      <p className="value">{value}</p>
      <p className="hint">{hint}</p>
    </div>
  );
}

function FeatureCard({ title, copy, tag }: { title: string; copy: string; tag: string }) {
  return (
    <div className="feature-card">
      <div className="tag">{tag}</div>
      <h3>{title}</h3>
      <p>{copy}</p>
      <div className="divider" />
      <div className="cta">{"Open designer >"}</div>
    </div>
  );
}

function GalleryCard({ design }: { design: SkinDesign }) {
  return (
    <article className="gallery-card">
      <div className="gallery-image">
        <div className="skin-chip micro" />
        <div className="gallery-overlay">
          <span className="pill">Finishes</span>
          <p>{design.mood}</p>
        </div>
        <div className="palette floating">
          {design.palette.map((swatch) => (
            <span key={swatch} style={{ backgroundColor: swatch }} />
          ))}
        </div>
      </div>
      <div className="gallery-meta">
        <div>
          <h4>{design.name}</h4>
          <p className="creator">{design.creator}</p>
        </div>
        <div className="stats">
          <span>Likes {design.likes.toLocaleString()}</span>
          <span>DL {design.downloads.toLocaleString()}</span>
        </div>
      </div>
    </article>
  );
}

function Step({ index, title, body }: { index: number; title: string; body: string }) {
  return (
    <div className="step">
      <div className="step-number">0{index}</div>
      <div>
        <h3>{title}</h3>
        <p>{body}</p>
      </div>
    </div>
  );
}

export default App;
