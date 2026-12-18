import React, { useState, useRef, useEffect } from "react";
import {
  Radio,
  Play,
  SkipForward,
  SkipBack,
  X,
  Search,
  AudioLines,
  FolderOpen,
} from "lucide-react";
import tracks from "./radio.json";

const stations = [...new Set(tracks.map((t) => t[2]))].sort();
const preview = (t) => t[3]?.startsWith("https:");
const normalized = (s) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

export default function RadioPlayer({ onOpen }) {
  const [open, setOpen] = useState(false);
  const [chosen, choose] = useState(tracks[1]);
  const [playing, start] = useState(false);
  const [error, setError] = useState(false);
  const [query, search] = useState("");
  const [station, filter] = useState("");
  const [local, setLocal] = useState(null);
  const file = useRef(),
    list = useRef();
  useEffect(
    () => () => {
      if (local) URL.revokeObjectURL(local.url);
    },
    [local],
  );
  const results = tracks.filter(
    (t) =>
      (!station || t[2] === station) &&
      normalized(query)
        .trim()
        .split(/\s+/)
        .every((q) => normalized(t.slice(0, 3).join(" ")).includes(q)),
  );
  function pick(track) {
    setLocal(null);
    setError(false);
    choose(track);
    start(true);
  }
  function step(delta) {
    const i = results.indexOf(chosen);
    if (results.length)
      pick(results[i < 0 ? 0 : (i + delta + results.length) % results.length]);
  }
  function close() {
    setOpen(false);
    start(false);
    setLocal(null);
    setError(false);
  }
  const [title, artist, channel, source] = chosen;
  const ytSearch =
    "https://www.youtube.com/results?search_query=" +
    encodeURIComponent(artist + " " + title);
  const isSample = preview(chosen);
  return (
    <>
      <button
        className="surface radio-toggle"
        aria-expanded={open}
        aria-label="Radio"
        onClick={() => {
          if (open) close();
          else {
            onOpen();
            setOpen(true);
          }
        }}
      >
        <Radio size={19} />
        <span>Radio</span>
      </button>
      {open && (
        <section
          aria-label="GTA VI radio"
          className="radio-panel surface"
          onKeyDown={(e) => {
            e.stopPropagation();
            if (e.key === "Escape") close();
          }}
        >
          <header>
            <Radio size={18} /> Leonida Radio
            <button aria-label="Close radio" onClick={close}>
              <X size={18} />
            </button>
          </header>
          <div className="deck">
            <small>
              {local
                ? "Local audio"
                : isSample
                  ? "Rockstar Games · Station preview"
                  : channel + " · YouTube"}
            </small>
            <h3>
              {local ? local.name : isSample ? channel : title + " — " + artist}
            </h3>
            {local || isSample ? (
              <audio
                key={local?.url || source}
                src={local?.url || source}
                controls
                preload="metadata"
                autoPlay={playing}
                onEnded={() => {
                  if (!local) step(1);
                }}
                onError={() => setError(true)}
              />
            ) : source ? (
              <iframe
                key={source}
                title={title}
                src={
                  "https://www.youtube.com/embed/" +
                  source +
                  "?playsinline=1&autoplay=1&controls=1"
                }
                allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
                referrerPolicy="strict-origin-when-cross-origin"
              />
            ) : (
              <p>
                No embedded recording found. Search YouTube or select your audio
                file.
              </p>
            )}
            {error && (
              <p>Audio unavailable. Try the source link or a local file.</p>
            )}
            <div className="transport">
              <button
                disabled={!results.length}
                aria-label="Previous track"
                onClick={() => step(-1)}
              >
                <SkipBack size={17} />
              </button>
              <button
                disabled={!results.length}
                aria-label="Next track"
                onClick={() => step(1)}
              >
                <SkipForward size={17} />
              </button>
              <a
                href={
                  isSample ? "https://www.rockstargames.com/VI/music" : ytSearch
                }
                target="_blank"
                rel="noreferrer"
              >
                {isSample ? "Rockstar Music" : "Find on YouTube"} ↗
              </a>
              <button
                title="Play an audio file from your device"
                onClick={() => file.current.click()}
              >
                <FolderOpen size={15} />
                Local file
              </button>
              <input
                hidden
                type="file"
                accept="audio/*"
                ref={file}
                onChange={(e) => {
                  const f = e.target.files[0];
                  if (f) {
                    setLocal({ name: f.name, url: URL.createObjectURL(f) });
                    start(true);
                    setError(false);
                    e.target.value = "";
                  }
                }}
              />
            </div>
          </div>
          <div className="radio-filters">
            <label>
              <Search size={16} />
              <input
                aria-label="Search music"
                type="search"
                placeholder="Song, artist or station"
                value={query}
                onChange={(e) => {
                  search(e.target.value);
                  list.current.scrollTop = 0;
                }}
              />
            </label>
            <select
              aria-label="Radio station"
              value={station}
              onChange={(e) => {
                filter(e.target.value);
                list.current.scrollTop = 0;
              }}
            >
              <option value="">All stations</option>
              {stations.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
          <small className="radio-count">
            {results.length} results · Song availability varies on YouTube
          </small>
          <div className="scroll playlist" ref={list}>
            {!results.length && (
              <p>No matches. Try another artist or station.</p>
            )}
            {results.map((t) => (
              <button
                key={tracks.indexOf(t)}
                className={t === chosen && !local ? "current" : ""}
                onClick={() => pick(t)}
              >
                {t === chosen && !local ? (
                  <AudioLines size={17} />
                ) : (
                  <Play size={15} />
                )}
                <span>
                  {preview(t) ? t[2] : t[0]}
                  <small>
                    {preview(t) ? "Station preview" : t[1] + " · " + t[2]}
                  </small>
                </span>
              </button>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
