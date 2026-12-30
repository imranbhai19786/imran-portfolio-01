import { useEffect } from "react";
import Header from "../components/Header.jsx";
import Filters from "../components/Filters.jsx";
import WorkList from "../components/WorkList.jsx";
import SiteFooter from "../components/SiteFooter.jsx";
import Lightbox from "../components/Lightbox.jsx";

export default function Work() {
  // The 3D scene and scroll effects start once React has put the page on screen.
  useEffect(() => {
    import("../scripts/start-page.js");
  }, []);
  return (
    <>
      <canvas id="scene" aria-hidden="true" />
      <div className="grain" aria-hidden="true" />
      <div className="page-veil" aria-hidden="true" />
      <Header page="work" />

      <main id="main">
        <section className="pg-hero pg-hero--work">
          <div className="pg-hero__copy">
            <p className="kicker">
              <span className="dot" /> My work
            </p>
            <h1 className="title pg-title">
              A curated mix of UI/UX, graphic, web and <em>frontend work.</em>
            </h1>
            <p className="lede">
              Every project lives on the 3D wall around you. Pick a category, scroll to turn the room, click
              any frame to open it.
            </p>
          </div>
        </section>
        <section className="work-room" id="room">
          <div className="work-room__bar glass">
            <Filters />
            <span className="mono mono--muted" id="workCount" />
          </div>
          <div className="work-room__now glass" id="workNow">
            <span className="mono" id="workNowRole">
              Hover a frame
            </span>
            <strong id="workNowTitle">Click to open the case</strong>
          </div>
        </section>
        <section className="pg-sec">
          <div className="pg-head reveal">
            <p className="kicker">Project list</p>
            <h2 className="title">
              Every project, <em>at a glance.</em>
            </h2>
          </div>
          <WorkList />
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
      <Lightbox />
      <div className="hover-tag" id="hoverTag" />
    </>
  );
}
