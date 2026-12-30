import { useEffect } from "react";
import Hero from "../sections/Hero.jsx";
import About from "../sections/About.jsx";
import Services from "../sections/Services.jsx";
import Projects from "../sections/Projects.jsx";
import Flyers from "../sections/Flyers.jsx";
import Skills from "../sections/Skills.jsx";
import Reviews from "../sections/Reviews.jsx";
import Contact from "../sections/Contact.jsx";
import Loader from "../components/Loader.jsx";
import Header from "../components/Header.jsx";
import Lightbox from "../components/Lightbox.jsx";

export default function Home() {
  // The 3D scene and scroll effects start once React has put the page on screen.
  useEffect(() => {
    import("../scripts/start-home.js");
  }, []);
  return (
    <>
      <Loader />
      <canvas id="scene" aria-hidden="true" />
      <div className="grain" aria-hidden="true" />
      <Header page="index" />

      <aside className="rail" aria-hidden="true">
        <span data-rail="0">01</span>
        <span data-rail="1">02</span>
        <span data-rail="2">03</span>
        <span data-rail="3">04</span>
        <span data-rail="4">05</span>
        <span data-rail="5">06</span>
        <span data-rail="6">07</span>
        <span data-rail="7">08</span>
        <i className="rail__fill" id="railFill" />
      </aside>
      <main id="main">
        <Hero />
        <About />
        <Services />
        <Projects />
        <Flyers />
        <Skills />
        <Reviews />
        <Contact />
      </main>
      <div className="hover-tag" id="hoverTag" />
      <Lightbox />
    </>
  );
}
