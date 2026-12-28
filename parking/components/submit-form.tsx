"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { CAPTION_MAX, OFFENSES, PLACE_MAX, UPLOAD_MAX } from "@/lib/site";

export default function SubmitForm() {
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState("");
  const [preview, setPreview] = useState("");
  useEffect(() => () => URL.revokeObjectURL(preview), [preview]);

  async function send(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const body = new FormData(e.currentTarget);
    if ((body.get("photo") as File).size > UPLOAD_MAX) return setError("That photo is over 15 MB. Try a smaller one.");
    setError("");
    setState("sending");
    try {
      const res = await fetch("/api/submit", { method: "POST", body });
      if (res.ok) {
        setPreview("");
        return setState("done");
      }
      setError((await res.json().catch(() => null))?.error ?? "Something broke on our end. Try again in a minute.");
    } catch {
      setError("The upload didn't go through. Check your connection and try again.");
    }
    setState("idle");
  }

  if (state === "done") {
    return (
      <div className="stack" role="status">
        <h2>Got it. Your photo is waiting for review.</h2>
        <p>If it&apos;s approved, it shows up on the front page.</p>
        <div className="row">
          <Link href="/" className="button">See the photos</Link>
          <button className="quiet" onClick={() => setState("idle")}>Submit another</button>
        </div>
      </div>
    );
  }

  return (
    <form className="fields" onSubmit={send}>
      <label className="field">
        <span>Photo</span>
        <input
          type="file" name="photo" required accept="image/jpeg,image/png,image/webp"
          onChange={(e) => setPreview(e.target.files?.[0] ? URL.createObjectURL(e.target.files[0]) : "")}
        />
        <span className="hint">JPEG, PNG or WebP, up to 15 MB. Take it from somewhere safe and legal to stand.</span>
      </label>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {preview && <img src={preview} alt="The photo you picked" className="preview" />}
      <label className="field">
        <span>Offense</span>
        <select name="offense" required defaultValue="">
          <option value="" disabled>Pick one</option>
          {Object.entries(OFFENSES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </label>
      <label className="field">
        <span>Caption</span>
        <input name="caption" maxLength={CAPTION_MAX} required />
        <span className="hint">Roast the parking, not the person. No names or plate numbers.</span>
      </label>
      <label className="field">
        <span>City or neighborhood</span>
        <input name="place" maxLength={PLACE_MAX} required />
        <span className="hint">No street addresses.</span>
      </label>
      <label className="trap" aria-hidden="true">
        Leave this empty <input name="website" tabIndex={-1} autoComplete="off" />
      </label>
      <label className="check">
        <input type="checkbox" name="agree" value="yes" required />
        <span>I took this photo, and you can publish it under the <Link href="/rules" target="_blank">rules</Link>.</span>
      </label>
      {error && <p className="error" role="alert">{error}</p>}
      <button disabled={state === "sending"}>{state === "sending" ? "Sending photo" : "Submit photo"}</button>
    </form>
  );
}
