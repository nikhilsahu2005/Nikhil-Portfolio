import Link from "next/link";

export default function NotFound() {
  return <main className="not-found"><span className="brand-mark">NS</span><p className="eyebrow">404 · NOT FOUND</p><h1>This page wandered<br /><em>off the map.</em></h1><Link href="/" className="button button-primary">Back to portfolio →</Link></main>;
}
