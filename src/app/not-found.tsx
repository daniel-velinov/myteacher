import Link from "next/link";

export default function NotFound() {
  return <section className="not-found"><h1>Този урок липсва</h1><p>Можеш да избереш друг урок по математика.</p><Link className="button primary" href="/matematika#uroci">Към уроците</Link></section>;
}
