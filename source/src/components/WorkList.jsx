import { FLYERS, PROJECTS, SCHOOL_PROTOS, categoryOf, small } from "../data/data.js";
import { SIZES } from "../data/sizes.js";
import { openLightbox } from "../lib/lightbox.js";

const ITEMS = [...PROJECTS, ...SCHOOL_PROTOS, ...FLYERS];
const ratioOf = (it) => { const z = SIZES[it.thumb]; return z ? Math.max(0.5, z[0] / z[1]) : 1 / 0.72; };

/** Every project as a plain list (works without WebGL too). */
export default function WorkList() {
  return (
    <div className="worklist" id="workList">
      {ITEMS.map((it) => (
        <button type="button" className="wl glass" key={it.thumb} onClick={() => openLightbox(it)}>
          <img src={small(it)} alt="" loading="lazy" style={{ aspectRatio: ratioOf(it).toFixed(4) }} />
          <span className="mono">{categoryOf(it)}</span><strong>{it.title}</strong>
        </button>
      ))}
    </div>
  );
}
