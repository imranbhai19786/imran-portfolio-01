import { useEffect } from "react";
import Header from "../components/Header.jsx";
import { ServiceCards } from "../components/lists.jsx";
import { ProcessSteps } from "../components/lists.jsx";
import SiteFooter from "../components/SiteFooter.jsx";

export default function Services() {
  // The 3D scene and scroll effects start once React has put the page on screen.
  useEffect(() => {
    import("../scripts/start-page.js");
  }, []);
  return (
    <>
      <canvas id="scene" aria-hidden="true" />
      <div className="grain" aria-hidden="true" />
      <div className="page-veil" aria-hidden="true" />
      <Header page="services" />

      <main id="main">
        <section className="pg-hero">
          <div className="pg-hero__copy">
            <p className="kicker">
              <span className="dot" /> Services
            </p>
            <h1 className="title pg-title">
              Design and creative services for <em>businesses, brands &amp; freelance clients.</em>
            </h1>
            <p className="lede">
              From graphic design and web design to UI/UX, video editing and frontend support, each service is
              focused on helping ideas look professional and work better online.
            </p>
            <div className="row">
              <a href="contact.html" className="btn btn--solid">
                Let’s work together →
              </a>
              <a href="work.html" className="btn btn--glass">
                See the work
              </a>
            </div>
            <p className="cta__perks">
              <span>High-quality deliverables</span>
              <span>Client-focused approach</span>
              <span>On-time delivery</span>
            </p>
          </div>
        </section>
        <section className="pg-sec">
          <div className="pg-head reveal">
            <p className="kicker">01 / What I do</p>
            <h2 className="title">
              Creative, <em>result-driven</em> services.
            </h2>
            <p className="lede small">Hover a service and its crystal lights up in the 3D scene.</p>
          </div>
          <div className="services__grid">
            <ServiceCards />
          </div>
        </section>
        <section className="pg-sec">
          <div className="pg-head reveal">
            <p className="kicker">02 / My process</p>
            <h2 className="title">
              From idea to <em>final result.</em>
            </h2>
            <p className="lede small">
              A simple and transparent process so your project is delivered smoothly and on time. Scroll and
              fly through each stage.
            </p>
          </div>
          <div className="process glass reveal">
            <ol className="process__steps">
              <ProcessSteps />
            </ol>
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
