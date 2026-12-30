import { useState } from "react";

const CATS = ["All", "UI Design", "Web Design", "Branding", "Development", "Graphic Projects"];

/** Category buttons; the 3D wall listens and rearranges itself. */
export default function Filters() {
  const [cat, setCat] = useState("All");
  const pick = (name) => { setCat(name); dispatchEvent(new CustomEvent("work:filter", { detail: name })); };
  return (
    <div className="filters" role="tablist" aria-label="Filter projects">
      {CATS.map((name) => <button key={name} type="button" role="tab" aria-selected={cat === name} className={cat === name ? "is-on" : ""} onClick={() => pick(name)}>{name === "All" ? "All projects" : name}</button>)}
    </div>
  );
}
