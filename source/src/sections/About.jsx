export default function About() {
  return (
    <section className="panel about" id="about" data-scene="1">
      <div className="intro">
        <div className="badge" id="badge">
          <i className="badge__strap" />
          <i className="badge__clip" />
          <div className="badge__card">
            <div className="badge__photo">
              <img
                src="https://imranportfolio01.netlify.app/assets/hero-portrait-Bhl4XKYU.jpg"
                alt="Portrait of Imran"
                loading="lazy"
                draggable="false"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = "assets/portrait/imran-hero.webp";
                }}
              />
            </div>
            <strong>Imran</strong>
            <span>UI/UX, web &amp; graphic designer</span>
            <span className="badge__open">
              <i className="dot" />
              Open to work
            </span>
          </div>
        </div>
        <div className="intro__text">
          <h2 className="intro__say" id="say">
            Creative design, built with code and AI.
          </h2>
          <p className="intro__more">
            From conversion-focused mobile apps like <strong>Lyfcare</strong> and multi-theme school web
            platforms to complete <strong>brand books</strong>, print-ready campaigns and front-end React
            builds, I pair visual polish with dependable engineering.
          </p>
          <div className="metrics">
            <div>
              <strong>40+</strong>
              <span>Campaign flyers</span>
            </div>
            <div>
              <strong>17</strong>
              <span>Web &amp; UI projects</span>
            </div>
            <div>
              <strong>11</strong>
              <span>Figma prototypes</span>
            </div>
            <div>
              <strong>2+</strong>
              <span>Years of experience</span>
            </div>
          </div>
          <dl className="spec">
            <div>
              <dt>How I work</dt>
              <dd>
                Explore ideas with Google Stitch, craft in Figma, Framer and InDesign, then build in React and
                Tailwind.
              </dd>
            </div>
            <div>
              <dt>Strengths</dt>
              <dd>Creativity, problem solving, teamwork, fast learning</dd>
            </div>
            <div>
              <dt>Interests</dt>
              <dd>Web design, photography, video editing, exploring new tech</dd>
            </div>
            <div>
              <dt>Languages</dt>
              <dd>Hindi, English, Urdu</dd>
            </div>
          </dl>
          <div className="row">
            <a href="about.html" className="btn btn--solid">
              More about me →
            </a>
            <a href="assets/Imran-Resume.pdf?v=2" target="_blank" rel="noopener" className="btn btn--glass">
              Download resume ↗
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
