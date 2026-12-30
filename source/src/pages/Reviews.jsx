import { useEffect } from "react";
import Header from "../components/Header.jsx";
import ReviewCount from "../components/ReviewCount.jsx";
import { ReviewCards } from "../components/lists.jsx";
import UserReviews from "../components/UserReviews.jsx";
import ReviewForm from "../components/ReviewForm.jsx";
import SiteFooter from "../components/SiteFooter.jsx";

export default function Reviews() {
  // The 3D scene and scroll effects start once React has put the page on screen.
  useEffect(() => {
    import("../scripts/start-page.js");
  }, []);
  return (
    <>
      <canvas id="scene" aria-hidden="true" />
      <div className="grain" aria-hidden="true" />
      <div className="page-veil" aria-hidden="true" />
      <Header page="reviews" />

      <main id="main">
        <section className="pg-hero">
          <div className="pg-hero__copy">
            <p className="kicker">
              <span className="dot" /> Reviews
            </p>
            <h1 className="title pg-title">
              Feedback from collaborations and <em>creative project work.</em>
            </h1>
            <p className="lede">
              Real feedback from clients, colleagues and collaborators who have worked with me on design, web
              and creative projects.
            </p>
            <div className="stats">
              <div>
                <strong>4.7</strong>
                <span>Average rating</span>
              </div>
              <div>
                <strong>50+</strong>
                <span>Projects completed</span>
              </div>
              <div>
                <ReviewCount />
                <span>Client reviews</span>
              </div>
              <div>
                <strong>100%</strong>
                <span>Positive feedback</span>
              </div>
            </div>
          </div>
        </section>
        <section className="pg-sec">
          <div className="pg-head reveal">
            <p className="kicker">01 / Client reviews</p>
            <h2 className="title">
              What people <em>say.</em>
            </h2>
          </div>
          <div className="reviews__grid reviews__grid--3">
            <ReviewCards />
          </div>
          <UserReviews />
        </section>
        <section className="pg-sec pg-split">
          <div className="pg-split__head reveal">
            <p className="kicker">02 / Give a review</p>
            <h2 className="title">
              Share your <em>experience.</em>
            </h2>
            <p className="lede small">
              Your feedback helps me grow. Submit it and watch it float into the 3D scene. It is saved in this
              browser only.
            </p>
          </div>
          <ReviewForm />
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
