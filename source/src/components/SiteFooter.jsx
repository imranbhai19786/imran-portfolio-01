const PAGES = ["Home", "About", "Services", "Work", "Reviews", "Contact"];

export default function SiteFooter() {
  return (
    <footer className="foot">
      <span>© 2026 Imran • imranportfolio01</span>
      <span className="foot__links">{PAGES.map((name) => <span key={name} style={{ display: "contents" }}><a href={name === "Home" ? "index.html" : `${name.toLowerCase()}.html`}>{name}</a>{" "}</span>)}</span>
    </footer>
  );
}
