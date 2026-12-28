"use client";
import { useRef, useState } from "react";
import type { Box } from "@/lib/images";
import type { Post } from "@/lib/posts";
import { CAPTION_MAX, OFFENSES, PLACE_MAX } from "@/lib/site";
import ConfirmButton from "./confirm-button";

type Props = { post: Pick<Post, "id" | "offense" | "caption" | "place" | "width" | "height"> };
type Point = { x: number; y: number };

const between = (a: Point, b: Point): Box => ({ x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), w: Math.abs(a.x - b.x), h: Math.abs(a.y - b.y) });
const pct = (n: number) => `${n * 100}%`;

export default function ReviewCard({ post }: Props) {
  const [boxes, setBoxes] = useState<Box[]>([]);
  const [draft, setDraft] = useState<Box | null>(null);
  const start = useRef<Point | null>(null);

  function at(e: React.PointerEvent<HTMLDivElement>): Point {
    const r = e.currentTarget.getBoundingClientRect();
    const clamp = (n: number) => Math.min(1, Math.max(0, n));
    return { x: clamp((e.clientX - r.left) / r.width), y: clamp((e.clientY - r.top) / r.height) };
  }

  function finish(e: React.PointerEvent<HTMLDivElement>) {
    if (!start.current) return;
    const box = between(start.current, at(e));
    start.current = null;
    setDraft(null);
    if (box.w > 0.005 && box.h > 0.005) setBoxes((b) => [...b, box]); // ignore stray clicks
  }

  return (
    <form method="post" action="/api/admin/review" className="review">
      <input type="hidden" name="id" value={post.id} />
      <input type="hidden" name="boxes" value={JSON.stringify(boxes)} />
      <div className="stack">
        <div
          className="marker"
          onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); start.current = at(e); }}
          onPointerMove={(e) => { if (start.current) setDraft(between(start.current, at(e))); }}
          onPointerUp={finish}
          onPointerCancel={() => { start.current = null; setDraft(null); }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/photos/${post.id}`} alt="Submitted photo" width={post.width} height={post.height} draggable={false} />
          {[...boxes, ...(draft ? [draft] : [])].map((b, i) => (
            <span key={i} style={{ left: pct(b.x), top: pct(b.y), width: pct(b.w), height: pct(b.h) }} />
          ))}
        </div>
        <div className="bar">
          <p className="hint">Drag over each plate and face to cover it.</p>
          {boxes.length > 0 && <button type="button" className="quiet" onClick={() => setBoxes((b) => b.slice(0, -1))}>Undo last cover</button>}
        </div>
      </div>
      <div className="fields stack">
        <label className="field">
          <span>Offense</span>
          <select name="offense" defaultValue={post.offense}>
            {Object.entries(OFFENSES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </label>
        <label className="field"><span>Caption</span><input name="caption" defaultValue={post.caption} maxLength={CAPTION_MAX} required /></label>
        <label className="field"><span>City or neighborhood</span><input name="place" defaultValue={post.place} maxLength={PLACE_MAX} required /></label>
        <label className="check">
          <input type="checkbox" name="checked" value="yes" required />
          <span>Every plate and face is covered, or there are none</span>
        </label>
        <div className="row">
          <button name="action" value="publish">Publish</button>
          <ConfirmButton name="action" value="delete" message="Reject this and delete the photo for good?">Reject</ConfirmButton>
        </div>
      </div>
    </form>
  );
}
