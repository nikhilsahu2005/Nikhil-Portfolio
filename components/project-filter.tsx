"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { Repository } from "@/lib/github";

const categories = ["All", "Full Stack Development", "Backend Development", "Frontend Development", "AI & Automation", "Data & Analytics", "DSA & Competitive Programming", "Academic & Other Projects"];

export function ProjectFilter({ repositories, unavailable }: { repositories: Repository[]; unavailable: boolean }) {
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("updated");
  const visible = useMemo(() => repositories.filter((repo) => (category === "All" || repo.category === category) && `${repo.name} ${repo.description ?? ""} ${repo.topics.join(" ")}`.toLowerCase().includes(search.toLowerCase())).sort((a, b) => sort === "stars" ? b.stargazers_count - a.stargazers_count : sort === "name" ? a.name.localeCompare(b.name) : Date.parse(b.updated_at || "2000-01-01") - Date.parse(a.updated_at || "2000-01-01")), [repositories, category, search, sort]);

  return <>
    {unavailable && <div className="notice-banner"><span className="status-pip" /> Live GitHub data could not be reached here. Showing the verified project list from Nikhil’s résumé. <a href="https://github.com/nikhilsahu2005" target="_blank" rel="noreferrer">Open GitHub ↗</a></div>}
    <div className="archive-tools"><label className="archive-search"><span>⌕</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search projects or technologies" aria-label="Search repositories" /></label><label className="sort-label">Sort<select value={sort} onChange={(event) => setSort(event.target.value)}><option value="updated">Recently updated</option><option value="stars">Most stars</option><option value="name">Name A–Z</option></select></label></div>
    <div className="filter-chips" aria-label="Filter repository category">{categories.map((item) => <button key={item} className={category === item ? "selected" : ""} onClick={() => setCategory(item)}>{item}</button>)}</div>
    <p className="result-count">{visible.length} {visible.length === 1 ? "repository" : "repositories"}</p>
    <div className="repo-grid">{visible.map((repo) => <article className={`repo-card ${repo.fork ? "is-fork" : ""}`} key={repo.id}>
      <div className="repo-top"><span className="repo-icon">{repo.fork ? "⑂" : "⌘"}</span><span className="repo-category">{repo.fork ? "Fork · original work by upstream owner" : repo.category}</span></div>
      <h2><a href={repo.html_url} target="_blank" rel="noreferrer">{repo.name} ↗</a></h2>
      <p>{repo.description || repo.readme_excerpt || "No repository description provided."}</p>
      <div className="repo-languages">{Object.keys(repo.languages ?? {}).slice(0, 4).map((language) => <span key={language}>{language}</span>)}</div>
      <div className="repo-topics">{(repo.topics ?? []).slice(0, 5).map((topic) => <span key={topic}>{topic}</span>)}</div>
      <div className="repo-meta"><span>{repo.language ? <><i className={`language-dot ${repo.language.toLowerCase()}`} />{repo.language}</> : "Language not listed"}</span><span>☆ {repo.stargazers_count}</span><span>⑂ {repo.forks_count}</span><span>↻ {repo.updated_at ? new Date(repo.updated_at).toLocaleDateString("en", { month: "short", year: "numeric" }) : "Date unavailable"}</span></div>
      <div className="repo-links"><a href={repo.html_url} target="_blank" rel="noreferrer">Repository ↗</a>{repo.homepage && <a href={repo.homepage} target="_blank" rel="noreferrer">Live site ↗</a>}{repo.readme_url && <a href={repo.readme_url} target="_blank" rel="noreferrer">README ↗</a>}</div>
    </article>)}</div>
    {visible.length === 0 && <div className="empty-state"><span>⌕</span><h2>No matching projects</h2><p>Try a different search or category.</p></div>}
    <p className="archive-note">Repository details, languages and README links are loaded from GitHub and cached for an hour. GitHub’s public API does not provide contribution calendar data without authenticated GraphQL access.</p>
    <Link className="button button-ghost back-home" href="/#projects">← Back to selected work</Link>
  </>;
}
