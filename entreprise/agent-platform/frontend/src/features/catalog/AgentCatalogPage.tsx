import { useMemo, useState } from "react";
import { Bot, Filter, Search, SlidersHorizontal, Sparkles } from "lucide-react";
import { PageHeader } from "../../components/ui/PageHeader";
import { Badge } from "../../components/ui/Badge";
import { AgentCard } from "./components/AgentCard";
import { AgentDetailsPanel } from "./components/AgentDetailsPanel";
import { demoCatalogAgents } from "./catalog.data";
import type { CatalogAgent } from "./catalog.types";
import "./catalog.css";

const categories = ["All categories", ...Array.from(new Set(demoCatalogAgents.map((agent) => agent.category))).sort()];
const statuses = ["All statuses", "published", "draft", "deprecated"] as const;
const visibilities = ["All visibility", "enterprise", "team", "private"] as const;

export function AgentCatalogPage() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All categories");
  const [status, setStatus] = useState<(typeof statuses)[number]>("All statuses");
  const [visibility, setVisibility] = useState<(typeof visibilities)[number]>("All visibility");
  const [selectedAgent, setSelectedAgent] = useState<CatalogAgent | null>(null);

  const filteredAgents = useMemo(() => {
    const query = search.trim().toLowerCase();
    return demoCatalogAgents.filter((agent) => {
      const matchesSearch = !query || [
        agent.name, agent.description, agent.category, agent.ownerTeam, ...agent.technologies,
      ].some((value) => value.toLowerCase().includes(query));
      return matchesSearch
        && (category === "All categories" || agent.category === category)
        && (status === "All statuses" || agent.lifecycle === status)
        && (visibility === "All visibility" || agent.visibility === visibility);
    });
  }, [search, category, status, visibility]);

  const clearFilters = () => {
    setSearch("");
    setCategory("All categories");
    setStatus("All statuses");
    setVisibility("All visibility");
  };

  if (selectedAgent) {
    return <AgentDetailsPanel agent={selectedAgent} onBack={() => setSelectedAgent(null)} />;
  }

  return (
    <div className="catalog-page">
      <PageHeader
        eyebrow="DISCOVER"
        title="Agent Catalog"
        description="Discover governed agents published across your organization."
        actions={<Badge tone="warning"><span className="demo-indicator" />Demo data</Badge>}
      />
      <div className="catalog-summary">
        <div className="catalog-summary__icon"><Bot size={21} /></div>
        <div><strong>{demoCatalogAgents.filter((agent) => agent.lifecycle === "published").length} published agents</strong><p>Reusable capabilities available to authorized teams.</p></div>
        <div className="catalog-summary__right"><Sparkles size={15} /><span>Enterprise agent ecosystem</span></div>
      </div>
      <div className="catalog-toolbar">
        <label className="catalog-search">
          <Search size={16} />
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search agents, technologies, teams..." aria-label="Search agents" />
          {search && <button type="button" onClick={() => setSearch("")} aria-label="Clear search">×</button>}
        </label>
        <div className="catalog-filter-label"><SlidersHorizontal size={14} /> Filters</div>
        <select aria-label="Filter by category" value={category} onChange={(event) => setCategory(event.target.value)}>
          {categories.map((item) => <option key={item}>{item}</option>)}
        </select>
        <select aria-label="Filter by status" value={status} onChange={(event) => setStatus(event.target.value as typeof status)}>
          {statuses.map((item) => <option key={item} value={item}>{item === "All statuses" ? item : item[0].toUpperCase() + item.slice(1)}</option>)}
        </select>
        <select aria-label="Filter by visibility" value={visibility} onChange={(event) => setVisibility(event.target.value as typeof visibility)}>
          {visibilities.map((item) => <option key={item} value={item}>{item === "All visibility" ? item : item[0].toUpperCase() + item.slice(1)}</option>)}
        </select>
      </div>
      <div className="catalog-results-heading">
        <div><h2>Browse agents</h2><p>{filteredAgents.length} {filteredAgents.length === 1 ? "result" : "results"} found</p></div>
        {(search || category !== "All categories" || status !== "All statuses" || visibility !== "All visibility") && (
          <button type="button" className="clear-filters" onClick={clearFilters}><Filter size={13} /> Clear filters</button>
        )}
      </div>
      {filteredAgents.length ? (
        <div className="agent-grid">
          {filteredAgents.map((agent) => <AgentCard key={agent.id} agent={agent} onSelect={setSelectedAgent} />)}
        </div>
      ) : (
        <div className="catalog-empty">
          <span><Search size={22} /></span>
          <h3>No agents found</h3>
          <p>Try another search term or adjust your filters.</p>
          <button type="button" onClick={clearFilters}>Clear all filters</button>
        </div>
      )}
      <p className="catalog-disclaimer">Illustrative catalog data only. Actual agent visibility and invocation permissions must be enforced by the backend.</p>
    </div>
  );
}
