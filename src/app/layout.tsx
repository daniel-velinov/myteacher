import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { bulgarianLessons } from "@/bulgarian/catalog";
import { ExerciseSoundToggle } from "@/components/exercise-sound-toggle";
import { HeaderProgress } from "@/components/header-progress";
import { SiteFooter } from "@/components/site-footer";
import { lessons } from "@/math/catalog";
import brandIcon from "./icon.svg";
import bulgarianIcon from "./icons/balgarski.png";
import mathIcon from "./icons/matematika.png";
import "./globals.css";
import "./activities.css";

export const metadata: Metadata = {
  title: { default: "Моят учител", template: "%s · Моят учител" },
  description: "Уроци по математика и български език и игри за втори клас.",
};

const mathIds = lessons.map(({ id }) => id);
const bulgarianIds = bulgarianLessons.map(({ id }) => id);

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="bg">
      <body>
        <a className="skip" href="#main">Към съдържанието</a>
        <header className="site-header">
          <div className="frame header-inner">
            <Link className="site-brand" href="/">
              <Image src={brandIcon} width={40} height={40} alt="" unoptimized />
              Моят учител
            </Link>
            <nav className="site-nav" aria-label="Основна навигация">
              <Link className="nav-link" href="/balgarski"><Image className="nav-icon" src={bulgarianIcon} width={30} height={30} alt="" unoptimized />Български език</Link>
              <Link className="nav-link" href="/matematika"><Image className="nav-icon" src={mathIcon} width={30} height={30} alt="" unoptimized />Математика</Link>
              <Link className="nav-link" href="/english" lang="en"><Image className="nav-icon" src="/english/uk-flag.svg" width={30} height={15} alt="" unoptimized />English</Link>
            </nav>
            <div className="header-controls">
              <HeaderProgress mathIds={mathIds} bulgarianIds={bulgarianIds} />
              <ExerciseSoundToggle />
            </div>
          </div>
        </header>
        <main id="main" className="frame">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
