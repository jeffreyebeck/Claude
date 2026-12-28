import type { Metadata } from "next";

export const metadata: Metadata = { title: "Rules and takedowns" };

export default function Rules() {
  return (
    <div className="prose">
      <h1>Rules and takedowns</h1>
      <p>This site makes fun of parking. It isn&apos;t for tracking down, shaming or contacting drivers.</p>
      <h2>What we publish</h2>
      <ul>
        <li>Photos you took yourself, from somewhere you were allowed to be.</li>
        <li>Parking that is clearly bad from the photo alone.</li>
        <li>Cars blocking a curb ramp or a striped access aisle.</li>
      </ul>
      <h2>What we don&apos;t</h2>
      <ul>
        <li>Names, plate numbers, street addresses or anything else that identifies a driver.</li>
        <li>Guesses about whether someone should be using an accessible space. Many disabilities aren&apos;t visible, and a permit may not show in a photo.</li>
        <li>Threats, slurs, or calls to touch, damage or confront anyone or their car.</li>
      </ul>
      <h2>Your photo</h2>
      <p>It stays yours. By submitting it, you let us edit it, publish it on this site and show it in share previews. We may turn down or remove any photo.</p>
      <h2>Getting something removed</h2>
      <p>If it&apos;s your car, your photo or your face, open the post and choose &ldquo;Report this or ask us to remove it.&rdquo; Tell us why, and leave an email address if you want a reply.</p>
      <h2>What we keep</h2>
      <p>We remove location data and other hidden details from every photo. Once a photo is published, we delete the version with plates and faces showing. Rejected photos are deleted. A cookie remembers your ratings. To limit spam, we keep a scrambled form of your internet address for about a day.</p>
    </div>
  );
}
