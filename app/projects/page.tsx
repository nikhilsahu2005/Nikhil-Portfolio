import type { Metadata } from "next";
import Link from "next/link";
import { SiteNav } from "@/components/site-nav";
import { ProjectFilter } from "@/components/project-filter";
import { fallbackRepositories, getRepositories } from "@/lib/github";

export const metadata: Metadata = { title: "Project Archive | Nikhil Sahu", description: "Browse Nikhil Sahu’s software development, backend, automation, analytics and academic projects." };
export const dynamic = "force-dynamic";

export default async function ProjectsPage() {
  const live = await getRepositories();
  const repositories = live.length ? live : fallbackRepositories();
  return <><SiteNav /><main className="archive-page"><div className="wrap"><div className="archive-breadcrumb"><Link href="/#home">Home</Link><span>/</span><span>Projects</span></div><header className="archive-header"><p className="eyebrow">PROJECT ARCHIVE · GITHUB</p><h1>Everything on<br /><em>the workbench.</em></h1><p>Explore the public repositories and technical experiments behind selected work. Search, filter by area, and visit the original sources.</p><div className="archive-stats"><span><b>{live.length || "—"}</b> public repositories {live.length ? "loaded" : "when GitHub is reachable"}</span><span>Curated case studies <b>04</b></span></div></header><ProjectFilter repositories={repositories} unavailable={!live.length} /></div></main><footer className="archive-footer"><div className="wrap"><span>© {new Date().getFullYear()} Nikhil Sahu</span><Link href="/#contact">Get in touch ↗</Link></div></footer></>;
}
