import Link from "next/link";

export default function NotFound() {
  return (
    <div className="empty">
      <h1>This spot is empty</h1>
      <p>The post was removed, or it was never here.</p>
      <Link href="/" className="button">See the photos</Link>
    </div>
  );
}
