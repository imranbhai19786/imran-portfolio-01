
export default function Contact() {
  return (
    <section className="panel contact" id="contact" data-scene="7">
      <div className="cta glass">
        <div>
          <p className="mono">Have a project in mind?</p>
          <h2 className="title">
            Let’s create something <em>great for your brand.</em>
          </h2>
        </div>
        <div className="row">
          <a href="contact.html" className="btn btn--solid">
            Let’s talk →
          </a>
          <a href="https://wa.me/916397435909" target="_blank" rel="noopener" className="btn btn--glass">
            WhatsApp
          </a>
        </div>
      </div>
      <div className="contact__card glass">
        <div>
          <p className="kicker">Start a conversation</p>
          <h2 className="title">
            Ready for what’s <em>next?</em>
          </h2>
          <p className="lede small">
            Open to full-time UI/UX &amp; Web Designer roles, freelance product sprints and brand identity
            projects.
          </p>
          <ul className="contact__lines">
            <li>
              <span>Email</span>
              <a href="mailto:imran.codewithdesign@gmail.com">imran.codewithdesign@gmail.com</a>
            </li>
            <li>
              <span>Phone / WhatsApp</span>
              <a href="https://wa.me/916397435909" target="_blank" rel="noopener">
                +91 639-743-5909
              </a>
            </li>
            <li>
              <span>Location</span>
              <p>DLF Phase 3, Gurugram</p>
            </li>
          </ul>
        </div>
        <form id="contactForm" className="form">
          <label>
            Your name
            <input name="name" required placeholder="e.g. Aarav Sharma" />
          </label>{" "}
          <label>
            Email
            <input name="email" type="email" required placeholder="you@company.com" />
          </label>{" "}
          <label>
            Project scope{" "}
            <select name="scope">
              <option>UI/UX &amp; Product Design</option>
              <option>Website / React Web App</option>
              <option>Graphic &amp; Print Campaign</option>
              <option>Brand Book &amp; Visual Identity</option>
              <option>AI-Driven Design Sprint</option>
            </select>
          </label>{" "}
          <label>
            Message
            <textarea name="message" rows="3" required placeholder="Timeline, goals or role..." />
          </label>{" "}
          <button className="btn btn--solid btn--full" type="submit">
            Send inquiry via email ↗
          </button>
        </form>
      </div>
      <footer className="foot">
          <span>© 2026 Imran • 3D Studio Edition</span>
          <a href="https://imranbhai19786.github.io/imran-portfolio-02/">View Portfolio 02 →</a>
        </footer>
    </section>
  );
}
