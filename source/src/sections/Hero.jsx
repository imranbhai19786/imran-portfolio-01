export default function Hero() {
  return (
    <section className="panel poster" id="hero" data-scene="0">
      <h1 className="poster__title" aria-label="Design without limits.">
        <span className="poster__big" aria-hidden="true">
          Design
        </span>
        <span className="poster__line">
          <span aria-hidden="true">without</span>{" "}
          <span className="frame" id="frame">
            <em aria-hidden="true">Limits.</em>
            <i className="frame__h" />
            <i className="frame__h" />
            <i className="frame__h" />
            <button
              type="button"
              className="frame__grip"
              id="frameGrip"
              aria-label="Resize the word Limits. Use arrow keys, or drag."
            />
            <span className="frame__size" id="frameSize" aria-hidden="true" />
            <span className="frame__cursor" aria-hidden="true">
              <svg viewBox="0 0 20 20">
                <path d="M2 2l6 16 2.4-6.8L17 9z" />
              </svg>
              <b>Drag me</b>
            </span>
          </span>
        </span>
      </h1>
      <div className="poster__me" role="img" aria-label="Portrait of Imran" />
      <div className="poster__foot">
        <p className="lede">
          I’m <strong>Imran</strong>, a UI/UX, web and graphic designer in Gurugram. I make mobile apps,
          websites, brand books and print campaigns with Figma, code and AI.
        </p>
        <div className="row">
          <a href="#projects" className="btn btn--solid">
            See my projects ↓
          </a>
          <a href="contact.html" className="btn btn--glass">
            Contact me →
          </a>
        </div>
      </div>
      <div className="tape" aria-hidden="true">
        <div className="tape__run">
          <p>
            <span>UI/UX design</span>
            <span>Brand books</span>
            <span>Websites</span>
            <span>Festival flyers</span>
            <span>Video editing</span>
            <span>React builds</span>
            <span>Print campaigns</span>
            <span>AI design</span>
          </p>
          <p>
            <span>UI/UX design</span>
            <span>Brand books</span>
            <span>Websites</span>
            <span>Festival flyers</span>
            <span>Video editing</span>
            <span>React builds</span>
            <span>Print campaigns</span>
            <span>AI design</span>
          </p>
        </div>
      </div>
    </section>
  );
}
