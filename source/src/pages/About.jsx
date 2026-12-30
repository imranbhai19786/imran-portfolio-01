import { useEffect } from "react";
import Header from "../components/Header.jsx";
import { Experience } from "../components/lists.jsx";
import { Education } from "../components/lists.jsx";
import { SkillRings } from "../components/lists.jsx";
import { Toolkit } from "../components/lists.jsx";
import { Strengths } from "../components/lists.jsx";
import { Interests } from "../components/lists.jsx";
import SiteFooter from "../components/SiteFooter.jsx";

export default function About() {
  // The 3D scene and scroll effects start once React has put the page on screen.
  useEffect(() => {
    import("../scripts/start-page.js");
  }, []);
  return (
    <>
      <canvas id="scene" aria-hidden="true" />
      <div className="grain" aria-hidden="true" />
      <div className="page-veil" aria-hidden="true" />
      <Header page="about" />

      <main id="main">
        <section className="pg-hero">
          <div className="pg-hero__copy">
            <p className="kicker">
              <span className="dot" /> About me
            </p>
            <h1 className="title pg-title">
              Creative design skills backed by practical <em>UI/UX &amp; frontend</em> understanding.
            </h1>
            <p className="lede">
              I am Imran, a designer focused on creating clean visuals and user-friendly digital experiences.
              Over the last 2 years I have worked across graphic design, web design, UI/UX, video editing and
              frontend support.
            </p>
            <div className="row">
              <a href="contact.html" className="btn btn--solid">
                Let’s talk →
              </a>
              <a href="assets/Imran-Resume.pdf?v=2" target="_blank" rel="noopener" className="btn btn--glass">
                Download resume ↗
              </a>
            </div>
            <div className="stats">
              <div>
                <strong>2+</strong>
                <span>Years experience</span>
              </div>
              <div>
                <strong>50+</strong>
                <span>Projects completed</span>
              </div>
              <div>
                <strong>100%</strong>
                <span>Client satisfaction</span>
              </div>
            </div>
          </div>
        </section>
        <section className="pg-sec">
          <div className="banner glass reveal">
            <p className="mono">UI/UX Designer</p>
            <p className="banner__text">
              Designing for better user experiences, stronger visuals, and real-world solutions.
            </p>
          </div>
        </section>
        <section className="pg-sec pg-split">
          <div className="pg-split__head reveal">
            <p className="kicker">01 / Experience</p>
            <h2 className="title">
              My <em>journey.</em>
            </h2>
            <p className="lede small">
              Experience across UI/UX, graphic design, web design and creative projects.
            </p>
          </div>
          <ol className="tl">
            <Experience />
          </ol>
        </section>
        <section className="pg-sec pg-split">
          <div className="pg-split__head reveal">
            <p className="kicker">02 / Education</p>
            <h2 className="title">
              Always <em>learning.</em>
            </h2>
            <p className="lede small">Learning, improving, and building skills for a better tomorrow.</p>
          </div>
          <ol className="tl">
            <Education />
          </ol>
        </section>
        <section className="pg-sec pg-split">
          <div className="pg-split__head reveal">
            <p className="kicker">03 / Skills &amp; tools</p>
            <h2 className="title">
              Skills &amp; <em>proficiency.</em>
            </h2>
            <p className="lede small">How deep each craft goes — from pixel-level UI to production code.</p>
          </div>
          <div className="meters skillgrid">
            <SkillRings />
          </div>
        </section>
        <section className="pg-sec">
          <div className="pg-head reveal">
            <p className="kicker">04 / Complete toolkit</p>
            <h2 className="title">
              Every tool in the <em>kit.</em>
            </h2>
          </div>
          <div className="kitgrid">
            <Toolkit />
          </div>
        </section>
        <section className="pg-sec">
          <div className="traits">
            <article className="glass traits__box reveal">
              <p className="kicker">05 / Strengths</p>
              <h2 className="title">
                What I <em>bring.</em>
              </h2>
              <div className="strengths">
                <Strengths />
              </div>
            </article>
            <article className="glass traits__box reveal">
              <p className="kicker">06 / Interests</p>
              <h2 className="title">
                What I <em>love.</em>
              </h2>
              <p className="interests">
                <Interests />
              </p>
              <p className="mono mono--muted traits__gap">Languages</p>
              <p className="interests interests--lang">
                <span>Hindi</span>
                <span>English</span>
                <span>Urdu</span>
              </p>
            </article>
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
