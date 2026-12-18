import RadioPlayer from "./RadioPlayer";
import Cheats from "./Cheats";
import React, {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createRoot } from "react-dom/client";
import {
  Search,
  Bookmark,
  Compass,
  Check,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  Layers,
  Maximize,
  Minimize,
  Plus,
  Minus,
  X,
  Info,
  MapPin,
  Scan,
  PanelLeft,
  Eye,
  EyeOff,
  Map as MapIcon,
  List,
  ArrowLeft,
} from "lucide-react";
import "@fontsource-variable/inter/wght.css";
import "@fontsource/barlow-condensed/latin-900-italic.css";
import "@fontsource/barlow-condensed/latin-700.css";
import "./style.css";
import "./radio.css";
import { Art } from "./Art";
import { locations, categories, ranked, norm, types } from "./data";
import { drawMap, getLabels, themes, layout, project } from "./cartography";
import { overview, useViewport } from "./useViewport";

const all = categories.map((c) => c.key);
const compact = () => matchMedia("(max-width: 720px)").matches;
const categoryStyle = (c) => ({ "--color": c.color });
const toggle = (xs, item) =>
  xs.includes(item) ? xs.filter((x) => x !== item) : [...xs, item];
const format = (n) => n.toLocaleString("en-US");

function Button({ label, children, ...props }) {
  return (
    <button type="button" aria-label={label} title={label} {...props}>
      {children}
    </button>
  );
}
function SaveButton({ p, saved, save }) {
  const active = saved.includes(p.id);
  return (
    <Button
      className={"save " + (active ? "active" : "")}
      label={active ? "Remove from saved" : "Save location"}
      onClick={() => save(p)}
    >
      <Bookmark size={19} fill={active ? "currentColor" : "none"} />
    </Button>
  );
}
function Badge({ category: c }) {
  return (
    <span className="badge" style={categoryStyle(c)}>
      <c.Icon size={18} strokeWidth={2.2} />
    </span>
  );
}
function PlaceList({ items, select, saved, save, selected }) {
  const [limit, setLimit] = useState(60);
  return (
    <div className="scroll results">
      {items.slice(0, limit).map((p) => (
        <div
          key={p.id}
          className={"result " + (selected === p ? "picked" : "")}
        >
          <button onClick={() => select(p, true)}>
            <Badge category={p.category} />
            <span>
              <strong>{p.name}</strong>
              <small>
                {p.category.label} · Near {p.near}
              </small>
            </span>
          </button>
          <SaveButton {...{ p, saved, save }} />
        </div>
      ))}
      {limit < items.length && (
        <button className="more" onClick={() => setLimit(limit + 60)}>
          Show more <ChevronDown size={15} />
        </button>
      )}
    </div>
  );
}
function MapPanel({
  open,
  setOpen,
  active,
  setActive,
  query,
  setQuery,
  savedTab,
  setSavedTab,
  saved,
  save,
  items,
  select,
  selected,
  setInfo,
  list,
  setList,
}) {
  const input = useRef();
  useEffect(() => {
    function focus(e) {
      if (
        e.key === "/" &&
        e.target !== input.current &&
        !e.target.closest("input,select") &&
        !document.querySelector("dialog[open]")
      ) {
        e.preventDefault();
        setOpen(true);
        requestAnimationFrame(() => input.current?.focus());
      }
    }
    window.addEventListener("keydown", focus);
    return () => window.removeEventListener("keydown", focus);
  }, []);
  const listing = query || savedTab || list;
  function tab(saved) {
    select(null);
    setQuery("");
    setSavedTab(saved);
    setList(false);
  }
  function filter(next) {
    setActive(next);
    select(null);
  }
  const single = active.length === 1 ? types[active[0]] : null;
  const searchList = useMemo(
    () =>
      query
        ? items
            .slice()
            .sort(
              (a, b) =>
                Number(norm(b.name).includes(norm(query))) -
                  Number(norm(a.name).includes(norm(query))) ||
                a.name.localeCompare(b.name),
            )
        : items,
    [items, query],
  );
  return (
    <aside hidden={!open} className="sidebar surface" aria-label="Map filters">
      <div className="banner">
        <Art />
        <div className="brand">
          <h1>
            GTA <span>VI</span>
          </h1>
          <div>Interactive Map</div>
        </div>
        <Button
          label="Close panel"
          className="mobile-close"
          onClick={() => setOpen(false)}
        >
          <X />
        </Button>
      </div>
      <label className="search">
        <Search size={19} />
        <input
          placeholder={
            savedTab ? "Search saved places..." : "Search locations..."
          }
          aria-label="Search locations"
          ref={input}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            select(null);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && query && searchList.length)
              select(searchList[0], true);
          }}
        />
        {query ? (
          <Button
            label="Clear search"
            onClick={() => {
              setQuery("");
              input.current.focus();
            }}
          >
            <X size={17} />
          </Button>
        ) : (
          <kbd>/</kbd>
        )}
      </label>
      <nav>
        <button
          className={!savedTab ? "chosen" : ""}
          onClick={() => tab(false)}
        >
          <Compass size={17} />
          Explore
        </button>
        <Cheats />
        <button className={savedTab ? "chosen" : ""} onClick={() => tab(true)}>
          <Bookmark size={17} />
          Saved<span>{saved.length}</span>
        </button>
      </nav>
      {!listing ? (
        <>
          <div className="section-title">
            Categories
            <div className="toggle-all">
              <button
                onClick={() => filter(all)}
                disabled={active.length === all.length}
              >
                Show all
              </button>
              <button onClick={() => filter([])} disabled={!active.length}>
                Hide all
              </button>
            </div>
          </div>
          <div className="scroll categories">
            {categories.map((c) => {
              const on = active.includes(c.key);
              return (
                <div key={c.key} className={"row " + (on ? "on" : "")}>
                  <button
                    className="category"
                    aria-label={c.label}
                    aria-pressed={on}
                    onClick={() => filter(toggle(active, c.key))}
                  >
                    <Badge category={c} />
                    {c.label}
                    <span className="count">{c.count}</span>
                  </button>
                  <Button
                    className="solo"
                    label={
                      single === c
                        ? "Show all categories"
                        : "Show only " + c.label
                    }
                    onClick={() => filter(single === c ? all : [c.key])}
                  >
                    {single === c ? "All" : "Only"}
                  </Button>
                  <Button
                    className="tickbox"
                    aria-pressed={on}
                    label={(on ? "Hide " : "Show ") + c.label}
                    onClick={() => filter(toggle(active, c.key))}
                  >
                    <span>{on && <Check size={13} strokeWidth={3.4} />}</span>
                  </Button>
                </div>
              );
            })}
          </div>
        </>
      ) : (
        <>
          <div className="section-title">
            {query
              ? "Search results"
              : savedTab
                ? "Saved locations"
                : single?.label || "Locations"}
            {!savedTab ? (
              <button onClick={() => tab(false)}>
                <ArrowLeft /> Filters
              </button>
            ) : (
              <span>{items.length}</span>
            )}
          </div>
          {items.length ? (
            <PlaceList
              key={query + savedTab}
              {...{ items: searchList, select, saved, save, selected }}
            />
          ) : (
            <div className="empty">
              {query ? <Search /> : <Bookmark />}
              <strong>
                {query ? "No results found" : "No saved locations"}
              </strong>
              <p>
                {query
                  ? "Try another name or district."
                  : "Select a location and tap the bookmark to save it here."}
              </p>
            </div>
          )}
        </>
      )}
      <footer>
        {!listing || (list && !query && !savedTab) ? (
          <button
            className="location-count"
            onClick={() => setList(!list)}
            disabled={!items.length}
          >
            {list ? <MapIcon /> : <List />}
            {list
              ? "Back to filters"
              : format(items.length) + " locations"}{" "}
            <ChevronRight size={14} />
          </button>
        ) : (
          <span className="location-count">
            <MapPin />
            {format(items.length)}{" "}
            {items.length === 1 ? "location" : "locations"}
          </span>
        )}
        <Button label="Map information & credits" onClick={() => setInfo(true)}>
          <Info size={18} />
        </Button>
      </footer>
    </aside>
  );
}
function Scale({ s }) {
  const v = [10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000]
    .filter((n) => s * n <= 105)
    .at(-1);
  return (
    <div className="scale" style={{ width: v * s }}>
      {v >= 1000 ? v / 1000 + " km" : v + " m"}
    </div>
  );
}
function MapInfo({ close }) {
  const ref = useRef();
  useEffect(() => {
    ref.current.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div>
        <Button label="Close" onClick={close}>
          <X />
        </Button>
        <h2>Leonida map</h2>
        <p>
          Explore {format(locations.length)} community-mapped locations in Grand
          Theft Auto VI. This unofficial guide may have missing or approximate
          entries. Some businesses unlock as the story progresses.
        </p>
        <p>
          Zoom in to separate icons. Use the nearby button in a location card to
          step through places at the same spot. Search across categories, or
          select the location count to browse the filtered list. Districts show
          the nearest mapped area. Bookmarks stay on this device.
        </p>
        <h3>Map credits</h3>
        <p>
          Locations and districts from{" "}
          <a href="https://jeanropke.github.io/GTAVIMap/" target="_blank">
            GTAVIMap
          </a>{" "}
          by jeanropke. Vector map from{" "}
          <a href="https://github.com/phall1/leonida-atlas" target="_blank">
            Leonida Atlas
          </a>{" "}
          via{" "}
          <a
            href="https://github.com/BragaTy/mapa-leonida-gta6"
            target="_blank"
          >
            BragaTy
          </a>
          . Night map and coastline adapted from{" "}
          <a href="https://map.gtadb.org" target="_blank">
            GTA VI Map Tiles
          </a>{" "}
          © GTADB.ORG and contributors (
          <a
            href="https://creativecommons.org/licenses/by/4.0/"
            target="_blank"
          >
            CC BY 4.0
          </a>
          ). Locations regrouped and map simplified and restyled.
        </p>
        <a href={`${import.meta.env.BASE_URL}credits.txt`} target="_blank">
          View full credits and licenses
        </a>
      </div>
    </dialog>
  );
}
function App() {
  const [active, setActive] = useState(all.slice(0, 15));
  const [saved, setSaved] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("leonida-bookmarks")) || [];
    } catch {
      return [];
    }
  });
  const [query, setQuery] = useState(""),
    [savedTab, setSavedTab] = useState(false),
    [list, setList] = useState(false);
  const [selected, setSelected] = useState(null),
    [info, setInfo] = useState(false);
  const [open, setOpen] = useState(!compact()),
    [full, setFull] = useState(false);
  const [theme, setTheme] = useState("Midnight"),
    [styles, setStyles] = useState(false),
    [labelsOn, setLabelsOn] = useState(true);
  const root = useRef(),
    canvas = useRef();
  const dismiss = () => {
    setSelected(null);
    setStyles(false);
  };
  const { events, move, view, size, zoom, minimum } = useViewport(
    root,
    dismiss,
  );
  function save(p) {
    const next = toggle(saved, p.id);
    setSaved(next);
    try {
      localStorage.setItem("leonida-bookmarks", JSON.stringify(next));
    } catch {}
    if (savedTab && selected === p && !next.includes(p.id)) setSelected(null);
  }
  const items = useMemo(() => {
    const words = query.trim().split(/\s+/).map(norm).filter(Boolean);
    const base = savedTab
      ? saved.map((i) => locations[i]).filter(Boolean)
      : ranked;
    return base.filter((p) =>
      words.length
        ? words.every((word) => p.search.includes(word))
        : savedTab || active.includes(p.key),
    );
  }, [active, query, savedTab, saved]);
  const labels = useMemo(
    () => (labelsOn ? getLabels(view, size) : []),
    [view, size, labelsOn],
  );
  const picked = items.includes(selected) ? selected : null;
  const points = useMemo(
    () => layout(view, size, items, labels, picked),
    [view, size, items, labels, picked],
  );
  // Reuse the last frame during gestures, then render the vector geometry at the new scale.
  const drawn = useRef();
  useLayoutEffect(() => {
    if (!size.w) return;
    const el = canvas.current;
    const padX = Math.max(root.current.offsetLeft, 140),
      padY = 130;
    let disposed = false,
      redraw;
    function refresh() {
      if (!disposed) {
        clearTimeout(redraw);
        redraw = setTimeout(render, 35);
      }
    }
    function cleanup() {
      disposed = true;
      clearTimeout(redraw);
    }
    function render() {
      const w = size.w + 2 * padX,
        h = size.h + 2 * padY;
      Object.assign(el.style, {
        width: w + "px",
        height: h + "px",
        left: -padX + "px",
        top: -padY + "px",
        transform: "none",
      });
      drawMap(el, view, { w, h }, theme, refresh);
      drawn.current = { ...view, size, theme };
      return cleanup;
    }
    const prev = drawn.current;
    if (!prev || prev.size !== size || prev.theme !== theme) return render();
    const dx = (prev.x - view.x) * view.s,
      dy = (view.y - prev.y) * view.s,
      k = view.s / prev.s;
    if (Math.abs(dx) > padX || Math.abs(dy) > padY || k > 1.8 || k < 0.72)
      return render();
    el.style.transform = `translate(${dx}px,${dy}px) scale(${k})`;
    const id = setTimeout(render, 100);
    return () => {
      cleanup();
      clearTimeout(id);
    };
  }, [view, size, theme]);
  function select(p, fromList = false) {
    setSelected(p);
    setStyles(false);
    if (!p) return;
    if (compact() && p) setOpen(false);
    const pos = project(view, size, p);
    if (
      fromList ||
      pos.top < 242 ||
      pos.left < 148 ||
      pos.left > size.w - 165
    ) {
      move({ x: p.x, y: p.y, s: fromList ? Math.max(view.s, 0.62) : view.s });
    }
  }
  useEffect(() => {
    const esc = (e) => {
      if (e.key !== "Escape" || info) return;
      if (styles) setStyles(false);
      else if (picked) setSelected(null);
      else if (query) setQuery("");
      else if (compact() && p) setOpen(false);
    };
    const fullscreen = () => setFull(!!document.fullscreenElement);
    window.addEventListener("keydown", esc);
    document.addEventListener("fullscreenchange", fullscreen);
    return () => {
      window.removeEventListener("keydown", esc);
      document.removeEventListener("fullscreenchange", fullscreen);
    };
  }, [info, styles, picked, query]);
  async function expand() {
    if (document.fullscreenElement) await document.exitFullscreen();
    else if (full) setFull(false);
    else
      try {
        await document.documentElement.requestFullscreen();
      } catch {
        setOpen(false);
        setFull(true);
      }
  }
  const pos = picked && project(view, size, picked);
  const neighbors = useMemo(
    () =>
      picked
        ? items.filter(
            (p) =>
              Math.hypot(p.x - picked.x, p.y - picked.y) <=
              Math.max(12, 36 / view.s),
          )
        : [],
    [picked, items, view.s],
  );
  const next = neighbors[(neighbors.indexOf(picked) + 1) % neighbors.length];
  return (
    <main className={open ? "open" : ""}>
      <div
        className="map"
        inert={open && compact()}
        ref={root}
        style={{ backgroundColor: themes[theme].sea }}
      >
        <div
          className="field"
          tabIndex="0"
          aria-label="Leonida interactive map"
          {...events}
        >
          <canvas ref={canvas} />
          <div className="vignette" />
          {labels
            .filter(
              (l) =>
                !points.some(
                  (pt) =>
                    Math.abs(pt.left - l.left) < l.width / 2 + 10 &&
                    Math.abs(pt.top - l.top) < 22,
                ),
            )
            .map(({ name, top, left, font, major, big }) => (
              <div
                className={
                  "district " + (major ? "major " : "") + (big ? "city" : "")
                }
                key={name}
                style={{ top, left, fontSize: font }}
              >
                {name}
              </div>
            ))}
          {points.map(({ p, left, top }) => (
            <button
              className={"pin " + (p === picked ? "selected" : "")}
              key={p.id}
              aria-label={p.name + " · " + p.type}
              style={{ left, top, ...categoryStyle(p.category) }}
              onClick={() => select(p === picked ? null : p)}
            >
              <p.category.Icon size={17} strokeWidth={2.5} />
              {saved.includes(p.id) && (
                <span className="saved-dot">
                  <Bookmark size={10} fill="currentColor" />
                </span>
              )}
              {picked !== p && <span className="tooltip">{p.name}</span>}
            </button>
          ))}
        </div>
        {picked &&
          pos.top >= 0 &&
          pos.top <= size.h &&
          pos.left >= 0 &&
          pos.left <= size.w && (
            <div
              className={"popup surface " + (pos.top < 170 ? "below" : "")}
              style={{
                left: Math.max(149, Math.min(size.w - 149, pos.left)),
                top: pos.top,
                ...categoryStyle(picked.category),
              }}
            >
              <div className="pop-head">
                <picked.category.Icon size={17} /> {picked.category.label}
                <Button label="Close location" onClick={dismiss}>
                  <X size={17} />
                </Button>
              </div>
              <strong>{picked.name}</strong>
              <p>
                {picked.type} · Near {picked.near}
              </p>
              <div className="pop-actions">
                {neighbors.length > 1 && (
                  <Button
                    className="next-place"
                    label="Next nearby location"
                    onClick={() => select(next, true)}
                  >
                    {neighbors.length - 1} nearby <ChevronRight size={14} />
                  </Button>
                )}
                <button
                  disabled={view.s >= 3.5}
                  onClick={() =>
                    move({
                      x: picked.x,
                      y: picked.y,
                      s: Math.min(3.5, Math.max(view.s * 2, 0.68)),
                    })
                  }
                >
                  <Scan size={15} />
                  Zoom here
                </button>
                <SaveButton p={picked} {...{ save, saved }} />
              </div>
            </div>
          )}
        <Scale s={view.s} />
        <div className="tools">
          <RadioPlayer onOpen={dismiss} />
          <button
            className="layers surface"
            aria-label="Map style"
            aria-expanded={styles}
            onClick={() => {
              setStyles(!styles);
              setSelected(null);
            }}
          >
            <Layers />
            <span>Map style</span> <ChevronDown size={16} />
          </button>
          <Button
            className="surface"
            label={full ? "Exit fullscreen" : "Fullscreen"}
            onClick={expand}
          >
            {full ? <Minimize /> : <Maximize />}
          </Button>
          {styles && (
            <div className="styles surface">
              {Object.entries(themes).map(([k, t]) => (
                <button
                  key={k}
                  onClick={() => {
                    setTheme(k);
                    setStyles(false);
                  }}
                >
                  <span
                    style={{
                      background: `linear-gradient(38deg,${t.sea} 44%,${t.coast} 44% 47%,${t.land} 47% 70%,${t.major} 70% 74%,${t.land} 74%)`,
                    }}
                  />
                  {k}
                  {theme === k && <Check size={17} />}
                </button>
              ))}
              <button
                className="labels-switch"
                aria-pressed={labelsOn}
                onClick={() => setLabelsOn(!labelsOn)}
              >
                District labels {labelsOn ? <Eye /> : <EyeOff />}
              </button>
            </div>
          )}
        </div>
        <div className="controls">
          <div className="compass">
            <b>N</b>
            <svg viewBox="0 0 40 40" width="38" height="38">
              <path fill="#ff599c" d="M20 1L27 21L20 18L13 21Z" />
              <path fill="white" d="M20 39L27 21L20 18L13 21Z" />
            </svg>
          </div>
          <div className="zooms surface">
            <Button
              label="Zoom in"
              onClick={() => zoom(1.5)}
              disabled={view.s >= 3.5}
            >
              <Plus />
            </Button>
            <Button
              label="Zoom out"
              onClick={() => zoom(1 / 1.5)}
              disabled={view.s <= minimum}
            >
              <Minus />
            </Button>
          </div>
          <Button
            className="surface fit-map"
            label="Fit full map"
            onClick={() => {
              move(overview(size));
              dismiss();
            }}
          >
            <Scan />
          </Button>
        </div>
      </div>
      <MapPanel
        {...{
          open,
          setOpen,
          active,
          setActive,
          query,
          setQuery,
          savedTab,
          setSavedTab,
          saved,
          save,
          items,
          select,
          selected: picked,
          setInfo,
          list,
          setList,
        }}
      />
      <Button
        className="collapse surface"
        label={open ? "Collapse panel" : "Open filters and search"}
        onClick={() => {
          setOpen(!open);
          setStyles(false);
        }}
      >
        {open ? (
          <ChevronLeft />
        ) : (
          <>
            <PanelLeft />
            <span className="mobile-brand">
              GTA <i>VI</i>
            </span>
          </>
        )}
      </Button>
      {info && <MapInfo close={() => setInfo(false)} />}
    </main>
  );
}
createRoot(document.getElementById("root")).render(<App />);
