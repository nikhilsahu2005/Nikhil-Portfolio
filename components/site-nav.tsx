"use client";

import Link from "next/link";
import { Menu, Moon, Sun, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useTheme } from "@/components/theme-provider";

const links = [
  ["Projects", "#projects"], ["Experience", "#experience"], ["Skills", "#skills"],
  ["Achievements", "#achievements"], ["About", "#about"], ["Contact", "#contact"],
];

export function SiteNav() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("home");
  const [progress, setProgress] = useState(0);
  const { theme, toggle } = useTheme();

  useEffect(() => {
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? window.scrollY / max * 100 : 0);
      const sections = ["home", "projects", "experience", "skills", "achievements", "about", "contact"];
      let current = "home";
      for (const id of sections) {
        const element = document.getElementById(id);
        if (element && element.getBoundingClientRect().top <= 150) current = id;
      }
      setActive(current);
    };
    window.addEventListener("scroll", update, { passive: true });
    update();
    return () => window.removeEventListener("scroll", update);
  }, []);

  return <>
    <div className="scroll-progress" style={{ width: `${progress}%` }} />
    <header className="site-header">
      <nav className="nav-shell wrap" aria-label="Main navigation">
        <Link className="brand" href="/#home" aria-label="Nikhil Sahu home"><span className="brand-mark">NS</span><span className="brand-name">nikhil<span>.</span></span></Link>
        <div className={`nav-links ${open ? "is-open" : ""}`}>
          {links.map(([label, href]) => <Link key={label} className={active === href.slice(1) ? "active" : ""} href={href} onClick={() => setOpen(false)}>{label}</Link>)}
          <Link className="nav-archive" href="/projects">All projects <span>↗</span></Link>
          <a className="nav-resume" href="/resume/Nikhil-Sahu-SDE-Resume.pdf" download>Resume <span>↓</span></a>
          <button className="theme-toggle" onClick={toggle} aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}>{theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}</button>
        </div>
        <div className="mobile-actions">
          <button className="theme-toggle" onClick={toggle} aria-label="Toggle theme">{theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}</button>
          <button className="menu-toggle" onClick={() => setOpen((v) => !v)} aria-label={open ? "Close navigation menu" : "Open navigation menu"}>{open ? <X size={20} /> : <Menu size={20} />}</button>
        </div>
      </nav>
    </header>
  </>;
}
