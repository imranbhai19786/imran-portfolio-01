import { useEffect } from "react";
import Header from "../components/Header.jsx";
import MailForm from "../components/MailForm.jsx";
import SiteFooter from "../components/SiteFooter.jsx";

export default function Contact() {
  // The 3D scene and scroll effects start once React has put the page on screen.
  useEffect(() => {
    import("../scripts/start-page.js");
  }, []);
  return (
    <>
      <canvas id="scene" aria-hidden="true" />
      <div className="grain" aria-hidden="true" />
      <div className="page-veil" aria-hidden="true" />
      <Header page="contact" />

      <main id="main">
        <section className="pg-hero" id="get-in-touch">
          <div className="pg-hero__copy">
            <p className="kicker">
              <span className="dot" /> Get in touch
            </p>
            <h1 className="title pg-title">
              Let’s discuss your next design project, <em>job or freelance collaboration.</em>
            </h1>
            <p className="lede">
              Whether you need UI/UX design, graphic design, web design, video editing or frontend help, I’m
              available for job opportunities and freelance work. I’ll get back to you as soon as possible.
            </p>
            <p className="cta__perks">
              <span>Quick response — usually within 24 hours</span>
              <span>Open for freelance &amp; full-time</span>
            </p>
          </div>
        </section>
        <section className="pg-sec">
          <div className="contact__card glass reveal">
            <div>
              <p className="kicker">Send a message</p>
              <h2 className="title">
                Tell me about <em>your project.</em>
              </h2>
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
                  <a href="https://www.google.com/maps?q=DLF+Phase+3+Gurugram" target="_blank" rel="noopener">
                    DLF Phase 3, Gurugram ↗
                  </a>
                </li>
              </ul>
            </div>
            <MailForm className="form" id="contactForm">
              <label>
                Your name
                <input name="name" required />
              </label>{" "}
              <label>
                Your email
                <input name="email" type="email" required />
              </label>{" "}
              <label>
                Company / role (optional)
                <input name="company" />
              </label>{" "}
              <label>
                Project type{" "}
                <select name="type">
                  <option>UI/UX Design</option>
                  <option>Graphic Design</option>
                  <option>Web Design</option>
                  <option>Video Editing</option>
                  <option>Frontend Development</option>
                  <option>Job Opportunity</option>
                  <option>Other</option>
                </select>
              </label>{" "}
              <label>
                Message
                <textarea name="message" rows="4" required />
              </label>{" "}
              <button className="btn btn--solid btn--full" type="submit">
                Send message ↗
              </button>
            </MailForm>
          </div>
        </section>
        <section className="pg-sec">
          <div className="pg-head reveal">
            <p className="kicker">Why work together?</p>
            <h2 className="title">
              More than <em>just design.</em>
            </h2>
          </div>
          <div className="why">
            <article className="glass tilt">
              <i>✦</i>
              <h3>Creative solutions</h3>
              <p>Fresh and unique ideas for your brand or product.</p>
            </article>
            <article className="glass tilt">
              <i>⏱</i>
              <h3>On-time delivery</h3>
              <p>Projects delivered with quality and on time.</p>
            </article>
            <article className="glass tilt">
              <i>✉</i>
              <h3>Clear communication</h3>
              <p>Regular updates and a transparent process.</p>
            </article>
            <article className="glass tilt">
              <i>☯</i>
              <h3>Long-term support</h3>
              <p>Ongoing help even after the project is delivered.</p>
            </article>
          </div>
        </section>
        <section className="pg-sec">
          <div className="pg-head reveal">
            <p className="kicker">Social links</p>
            <h2 className="title">
              Connect <em>with me.</em>
            </h2>
          </div>
          <div className="socials">
            <span>LinkedIn</span>
            <span>Instagram</span>
            <span>Dribbble</span>
            <span>Behance</span>
            <span>YouTube</span>
            <span>GitHub</span>
          </div>
        </section>
        <section className="pg-sec pg-sec--cta">
          <div className="cta glass reveal">
            <div>
              <p className="mono">Have a project in mind?</p>
              <h2 className="title">
                Let’s create something <em>great for your brand.</em>
              </h2>
              <p className="cta__perks">
                <span>Quick response</span>
                <span>Flexible pricing</span>
                <span>100% satisfaction</span>
              </p>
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
          <SiteFooter />
        </section>
      </main>
      <div className="hover-tag" id="hoverTag" />
    </>
  );
}
