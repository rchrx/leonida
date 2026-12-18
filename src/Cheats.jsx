import React, { useState, useRef } from "react";
import {
  Gamepad2,
  Search,
  X,
  ArrowUp,
  ArrowLeft,
  ArrowRight,
  ArrowDown,
} from "lucide-react";
import codes from "./cheats.json";
import "./cheats.css";

const keys = {
  "↑": [ArrowUp, "Up"],
  "→": [ArrowRight, "Right"],
  "↓": [ArrowDown, "Down"],
  "←": [ArrowLeft, "Left"],
};
const groups = [
  "Player",
  "Vehicle spawn",
  "Combat",
  "Weather and time",
  "Screen filter",
];
const storage = "leonida-ps5-tried";
const normalize = (text) => text.toLowerCase().replace(/[$,’']/g, "");
const aliases = {
  "$250,000": "cash money 250k",
  "Unlimited Nitrous": "nos boost",
  "Hauners P-996 Lazer": "jet plane",
  "Interstate Ambulance": "health",
  "Cycle Weather": "rain sun storm",
};
export default function Cheats() {
  const ref = useRef(),
    results = useRef();
  const [query, setQuery] = useState(""),
    [category, setCategory] = useState(""),
    [status, setStatus] = useState("");
  const [tried, setTried] = useState(() => {
    try {
      return new Set(JSON.parse(localStorage.getItem(storage)));
    } catch {
      return new Set();
    }
  });
  const [temporary, setTemporary] = useState(false);
  function toggle(code) {
    const next = new Set(tried);
    if (next.has(code)) next.delete(code);
    else next.add(code);
    setTried(next);
    try {
      localStorage.setItem(storage, JSON.stringify([...next]));
      setTemporary(false);
    } catch {
      setTemporary(true);
    }
  }
  const matches = codes
    .filter(([name, group, code, unlock]) => {
      const text = normalize(
        [
          name,
          group,
          code,
          unlock,
          aliases[name],
          Array.from(code, (a) => keys[a][1]).join(" "),
        ].join(" "),
      );
      return (
        (!category || category === group) &&
        (!status || tried.has(code) === (status === "tried")) &&
        normalize(query)
          .trim()
          .split(/\s+/)
          .every((word) => text.includes(word))
      );
    })
    .sort((a, b) => groups.indexOf(a[1]) - groups.indexOf(b[1]));
  function change(set) {
    return (e) => {
      results.current.scrollTop = 0;
      set(e.target.value);
    };
  }
  return (
    <>
      <button onClick={() => ref.current.showModal()} aria-haspopup="dialog">
        <Gamepad2 size={18} /> Cheats
      </button>
      <dialog
        className="cheats"
        ref={ref}
        aria-labelledby="cheat-title"
        onClick={(e) => {
          if (e.target === ref.current) ref.current.close();
        }}
        onKeyDown={(e) => e.stopPropagation()}
      >
        <section>
          <header>
            <button
              aria-label="Close cheats"
              onClick={() => ref.current.close()}
            >
              <X size={20} />
            </button>
            <h2 id="cheat-title">PS5 cheat codes</h2>
            <details>
              <summary>How to enter codes · Story Mode</summary>
              <p>
                Finish the story and check Progress → Cheats for unlocks. In
                free roam, press ↑ to open your phone. Hold L1 and R1 while
                entering the arrows on the D-pad.
              </p>
              <p>
                Save first. Cheats disable saving and trophies for the session.
                Check a box here to remember what you’ve tried on this device.
              </p>
            </details>
            <label>
              <Search size={17} />
              <input
                type="search"
                aria-label="Search cheats"
                placeholder="Search cheats or unlocks…"
                value={query}
                onChange={change(setQuery)}
                autoFocus
              />
            </label>
            <select
              aria-label="Cheat category"
              value={category}
              onChange={change(setCategory)}
            >
              <option value="">All categories</option>
              {groups.map((g) => (
                <option key={g}>{g}</option>
              ))}
            </select>
            <select
              aria-label="Cheat status"
              value={status}
              onChange={change(setStatus)}
            >
              <option value="">All codes</option>
              <option value="tried">Tried</option>
              <option value="new">Not tried</option>
            </select>
            <small aria-live="polite">
              {matches.length} results · {tried.size}/{codes.length} tried{" "}
              {temporary && " · Progress temporary"}
            </small>
          </header>
          <section ref={results} className="scroll cheat-list">
            {!matches.length && (
              <p>No matches. Try a different search or filter.</p>
            )}
            {matches.map(([name, group, code, unlock]) => (
              <article key={code}>
                <label>
                  <input
                    type="checkbox"
                    checked={tried.has(code)}
                    onChange={() => toggle(code)}
                    aria-label={"Tried " + name}
                  />
                  {name}
                  <small>{group}</small>
                </label>
                <span
                  className="sequence"
                  role="img"
                  aria-label={Array.from(code, (a) => keys[a][1]).join(", ")}
                >
                  {Array.from(code, (a, i) => {
                    const Icon = keys[a][0];
                    return <Icon key={i} strokeWidth={2.5} />;
                  })}
                </span>
                <p>
                  <b>Unlock</b> {unlock}
                </p>
              </article>
            ))}
          </section>
          <footer>
            Sources ·{" "}
            <a
              href="https://www.gtaboom.com/gta-6-cheats/"
              target="_blank"
              rel="noreferrer"
            >
              GTA BOOM
            </a>{" "}
            ·{" "}
            <a
              href="https://www.gta6cheats.com/"
              target="_blank"
              rel="noreferrer"
            >
              GTA6Cheats
            </a>
          </footer>
        </section>
      </dialog>
    </>
  );
}
