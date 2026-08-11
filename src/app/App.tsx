import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Download, ImageUp, RefreshCcw, Share2, Sparkles, Twitter, Wand2 } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { loadPhoto, parseProductError } from "../lib/photo";
import { classForSeed, createSeed } from "../lib/seed";
import { renderFrame } from "../renderer/core";
import { modeCopy } from "../renderer/palette";
import type { FrameFormat, FrameMode, GeneratedFrame, GenerationStatus, PhotoAsset } from "../types";

const modes: FrameMode[] = ["sun", "night", "carnival", "monsoon", "heritage", "coast"];
const stacks = ["AI", "WEB", "DESIGN", "RUST", "SOLIDITY", "ML", "ROBOTICS", "PRODUCT", "DEVTOOLS"];

export function App() {
  const reducedMotion = useReducedMotion();
  const fileRef = useRef<HTMLInputElement>(null);
  const previewRef = useRef<string | null>(null);
  const [photo, setPhoto] = useState<PhotoAsset | null>(null);
  const [mode, setMode] = useState<FrameMode>("sun");
  const [format, setFormat] = useState<FrameFormat>("builder-id");
  const [name, setName] = useState("");
  const [stack, setStack] = useState("AI");
  const [status, setStatus] = useState<GenerationStatus>("idle");
  const [frame, setFrame] = useState<GeneratedFrame | null>(null);
  const [seedNonce, setSeedNonce] = useState(0);
  const [error, setError] = useState<{ title: string; body: string } | null>(null);
  const [toast, setToast] = useState("");
  const [egg, setEgg] = useState(false);

  const profile = useMemo(() => ({ name: name.trim(), stack: stack.trim() }), [name, stack]);
  const fileSignal = photo ? `${photo.file.name}:${photo.file.size}:${photo.width}x${photo.height}:v${seedNonce}` : `no-photo:v${seedNonce}`;
  const seed = useMemo(() => createSeed(profile, mode, fileSignal), [profile, mode, fileSignal]);
  const builderClass = useMemo(() => classForSeed(seed), [seed]);
  const canGenerate = Boolean(photo && profile.name);
  const hasFrame = Boolean(frame);

  useEffect(() => {
    return () => {
      if (photo?.url) URL.revokeObjectURL(photo.url);
      if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    };
  }, [photo]);

  const generate = useCallback(async (nextFormat = format, announce = true) => {
    if (!photo || !profile.name) return;
    setStatus("rendering");
    setError(null);
    try {
      const blob = await renderFrame({ photo: photo.bitmap, mode, format: nextFormat, profile, seed, builderClass });
      if (previewRef.current) URL.revokeObjectURL(previewRef.current);
      const url = URL.createObjectURL(blob);
      previewRef.current = url;
      setFrame({ blob, url, width: 1080, height: 1080, format: nextFormat });
      setStatus("done");
      if (announce) flash("READY TO SHIP.");
    } catch {
      setStatus("error");
      setError({ title: "FRAME FAILED", body: "The renderer could not finish. Try another photo." });
    }
  }, [builderClass, format, mode, photo, profile, seed]);

  useEffect(() => {
    if (photo && profile.name && hasFrame) {
      void generate(format, false);
    }
  }, [mode, format, photo, profile.name, hasFrame, generate]);

  async function onFile(file: File) {
    setStatus("loading-photo");
    setError(null);
    try {
      const asset = await loadPhoto(file);
      if (photo?.url) URL.revokeObjectURL(photo.url);
      setPhoto(asset);
      setSeedNonce(0);
      setStatus("ready");
      setFrame(null);
    } catch (err) {
      setStatus("error");
      setError(parseProductError(err));
    }
  }

  function download() {
    if (!frame) return;
    const anchor = document.createElement("a");
    anchor.href = frame.url;
    anchor.download = `frame-your-goa-${seed.toLowerCase()}-${frame.format}.png`;
    anchor.click();
    flash("FRAME DUMPED.");
  }

  function regenerate() {
    if (!frame) {
      void generate();
      return;
    }
    setSeedNonce((current) => current + 1);
    flash("NEW FRAME SEED.");
  }

  async function share() {
    if (!frame) return;
    const caption = `Built my HH Goa 2026 identity. #FrameInGoa`;
    let shareTarget = window.location.href;
    try {
      const body = new FormData();
      body.append("image", frame.blob, `${seed}.png`);
      body.append("seed", seed);
      body.append("mode", mode);
      body.append("name", profile.name);
      const response = await fetch("/api/share", { method: "POST", body });
      if (response.ok) {
        const json = (await response.json()) as { shareUrl?: string };
        if (json.shareUrl) shareTarget = json.shareUrl;
      }
    } catch {
      flash("SHARE UPLOAD FAILED. DOWNLOAD STILL WORKS.");
    }
    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(caption)}&url=${encodeURIComponent(shareTarget)}`, "_blank", "noopener,noreferrer");
    flash("BROADCAST READY.");
  }

  function flash(message: string) {
    setToast(message);
    window.setTimeout(() => setToast(""), 2200);
  }

  return (
    <main className={`app mode-${mode}`}>
      <div className="grain" aria-hidden="true" />
      <header className="siteHeader" aria-label="Frame Your Goa header">
        <a className="brandMark" href="/" aria-label="Frame Your Goa home">
          <span>HH</span>
          <strong>FRAME YOUR GOA</strong>
        </a>
        <nav className="headerMeta" aria-label="Event metadata">
          <span>GOA / INDIA</span>
          <span>28-31 OCT</span>
          <span>BUILDER ID / PFP</span>
        </nav>
        <button className="headerCta" onClick={() => fileRef.current?.click()}>
          START
        </button>
      </header>

      <motion.section className="hero" initial={reducedMotion ? false : { opacity: 0, y: 26 }} animate={{ opacity: 1, y: 0 }}>
        <div className="heroType" aria-label="Frame Your Goa">
          <span>FRAME</span>
          <span>YOUR</span>
          <span>GOA</span>
        </div>
        <div className="intro">
          <p className="mono">HH GOA 2026 / BUILDER ID GENERATOR / 28-31 OCT</p>
          <h1>Build your Hacker House Goa identity.</h1>
          <p>Upload a photo, pick a Goa mode, generate a deterministic Builder ID or PFP, then download the real PNG and share it with #FrameInGoa.</p>
          <button className="primary" onClick={() => fileRef.current?.click()}>
            <ImageUp size={20} /> CREATE YOUR IDENTITY
          </button>
        </div>
      </motion.section>

      <section className="workspace">
        <form className="controlPanel" onSubmit={(event) => { event.preventDefault(); void generate(); }}>
          <label className="upload" onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); const file = event.dataTransfer.files[0]; if (file) void onFile(file); }}>
            <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/heic,image/heif,.heic,.heif" onChange={(event) => { const file = event.target.files?.[0]; if (file) void onFile(file); }} />
            <ImageUp size={30} />
            <strong>{photo ? "PHOTO SELECTED" : "DROP YOUR PHOTO"}</strong>
            <span>{photo ? `${photo.width} x ${photo.height} / ${photo.type.replace("image/", "").toUpperCase()}` : "JPG, PNG, HEIC"}</span>
          </label>

          <div className="fields">
            <label>
              <span>NAME</span>
              <input value={name} maxLength={28} placeholder="Your builder name" onChange={(event) => setName(event.target.value)} required />
            </label>
            <label>
              <span>STACK / ROLE</span>
              <input value={stack} maxLength={20} placeholder="AI, Web, Design..." onChange={(event) => setStack(event.target.value)} list="stack-list" />
              <datalist id="stack-list">{stacks.map((item) => <option key={item} value={item} />)}</datalist>
            </label>
          </div>

          <div className="modeGrid" aria-label="Goa mode">
            {modes.map((item) => (
              <button key={item} type="button" className={item === mode ? "active" : ""} onClick={() => setMode(item)}>
                <span>{item.toUpperCase()}</span>
                <small>{modeCopy[item].label}</small>
              </button>
            ))}
          </div>

          <div className="formatSwitch" role="tablist" aria-label="Frame format">
            <button type="button" className={format === "builder-id" ? "active" : ""} onClick={() => setFormat("builder-id")}>BUILDER ID</button>
            <button type="button" className={format === "pfp" ? "active" : ""} onClick={() => setFormat("pfp")}>PFP FRAME</button>
          </div>

          <button className="primary generate" disabled={!canGenerate || status === "rendering" || status === "loading-photo"}>
            <Wand2 size={20} /> {status === "rendering" ? "FRAME ASSEMBLING..." : "BUILD MY ID"}
          </button>
          {error && <div className="error" role="alert"><strong>{error.title}</strong><span>{error.body}</span></div>}
        </form>

        <section className="previewZone" aria-live="polite">
          <div className="previewMeta">
            <span>{seed}</span>
            <button className="stamp" onClick={() => { setEgg(true); window.setTimeout(() => setEgg(false), 1200); }}>HH GOA</button>
          </div>
          <AnimatePresence mode="wait">
            {frame ? (
              <motion.div key={frame.url} className="artifactWrap" initial={reducedMotion ? false : { opacity: 0, scale: 0.96, rotate: -1.5 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} exit={{ opacity: 0, scale: 0.98 }}>
                <img src={frame.url} className="artifact" alt="Generated HH Goa frame" />
                {egg && <div className="egg">SHIPPED FROM GOA.</div>}
              </motion.div>
            ) : (
              <motion.div className="emptyPreview" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <Sparkles size={36} />
                <span>{status === "loading-photo" ? "READING PHOTO..." : "YOUR GOA ID LANDS HERE"}</span>
              </motion.div>
            )}
          </AnimatePresence>
          <div className="details">
            <span>{builderClass}</span>
            <span>{modeCopy[mode].line}</span>
            <span>1080 x 1080 PNG</span>
          </div>
          <div className="actions">
            <button onClick={regenerate} disabled={!canGenerate || status === "rendering"}><RefreshCcw size={18} /> REGEN</button>
            <button onClick={download} disabled={!frame}><Download size={18} /> DOWNLOAD</button>
            <button onClick={() => void share()} disabled={!frame}><Twitter size={18} /> SHARE TO X</button>
          </div>
        </section>
      </section>

      <footer className="siteFooter">
        <div>
          <span className="footerKicker">HH GOA 2026</span>
          <strong>BUILD. FRAME. SHIP.</strong>
        </div>
        <div className="footerMeta">
          <span>CANVAS PNG EXPORT</span>
          <span>HEIC READY</span>
          <span>#FrameInGoa</span>
        </div>
      </footer>

      <AnimatePresence>{toast && <motion.div className="toast" initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }}><Share2 size={16} />{toast}</motion.div>}</AnimatePresence>
    </main>
  );
}
