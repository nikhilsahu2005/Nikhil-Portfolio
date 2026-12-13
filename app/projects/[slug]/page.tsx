import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Github } from "lucide-react";
import { SiteNav } from "@/components/site-nav";
import { ProjectVisual } from "@/components/project-visual";
import { profile } from "@/data/portfolio";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() { return profile.projects.map(({ slug }) => ({ slug })); }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = profile.projects.find((item) => item.slug === slug);
  return project ? { title: `${project.name} | Nikhil Sahu`, description: project.description } : {};
}

export default async function ProjectCaseStudy({ params }: Props) {
  const { slug } = await params;
  const project = profile.projects.find((item) => item.slug === slug);
  if (!project) notFound();
  return <><SiteNav /><main className="case-page"><div className="wrap"><Link href="/#projects" className="case-back"><ArrowLeft size={15} /> Selected work</Link><div className="case-header"><p className="eyebrow">{project.eyebrow}</p><h1>{project.name}</h1><p>{project.description}</p><div className="case-links">{project.github && <a className="button button-primary" href={project.github} target="_blank" rel="noreferrer"><Github size={16} /> View source <ArrowUpRight size={14} /></a>}{project.demo && <a className="button button-ghost" href={project.demo} target="_blank" rel="noreferrer">Open live demo <ArrowUpRight size={14} /></a>}{slug === "nic-ticket-tracking" && <a className="button button-ghost" href="/certificates/Nikhil-Sahu-NIC-Certificate.pdf" target="_blank" rel="noreferrer">View internship certificate <ArrowUpRight size={14} /></a>}</div></div><div className="case-hero-visual"><ProjectVisual type={project.visual} /></div><div className="case-content"><aside><span>PROJECT NOTES</span><p>{project.eyebrow.replace(/^\d+ \/ /, "")}</p><span>TECHNOLOGIES</span><div className="tech-list">{project.tech.map((tech) => <span key={tech}>{tech}</span>)}</div></aside><div className="case-story"><section><p className="eyebrow">THE CONTEXT</p><h2>Why it exists.</h2><p>{project.problem}</p></section><section><p className="eyebrow">MY WORK</p><h2>What I built.</h2><p>{project.built}</p></section><section><p className="eyebrow">IMPLEMENTATION</p><h2>How it comes together.</h2><ul>{project.caseStudy.map((item) => <li key={item}>{item}</li>)}</ul></section><section><p className="eyebrow">FEATURES</p><div className="case-feature-grid">{project.features.map((feature, i) => <article key={feature}><span>0{i + 1}</span><p>{feature}</p></article>)}</div></section>{slug === "nic-ticket-tracking" && <div className="team-disclosure">Team project at NIC Tripura · Nikhil’s contributions are described separately from the work of the complete development team. No confidential project source, internal screenshots, credentials or system details are shown.</div>}</div></div><div className="case-next"><span>MORE SELECTED WORK</span><Link href="/#projects">Return to all case studies <ArrowUpRight size={15} /></Link></div></div></main><footer className="archive-footer"><div className="wrap"><span>© {new Date().getFullYear()} Nikhil Sahu</span><Link href="/#contact">Get in touch ↗</Link></div></footer></>;
}
