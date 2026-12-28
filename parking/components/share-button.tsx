"use client";
import { useState } from "react";

export default function ShareButton({ title }: { title: string }) {
  const [label, setLabel] = useState("Share");
  async function share() {
    const url = location.origin + location.pathname;
    if (navigator.share) return navigator.share({ title, url }).catch(() => {}); // closing the sheet rejects
    try {
      await navigator.clipboard.writeText(url);
      setLabel("Link copied");
    } catch {
      prompt("Copy this link", url);
    }
  }
  return <button type="button" className="quiet" onClick={share}><span aria-live="polite">{label}</span></button>;
}
