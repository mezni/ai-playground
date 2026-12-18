# Documents required before starting the project

**Project :** Plateforme agentique SDLC & BI  
**Client :** Compagnie d’assurance  
**Date :** 2026-12-18  
**Purpose :** Minimum document pack to collect before kickoff / cadrage.

---

## 1. Already drafted in this workspace (to validate with the client)

| Document | Purpose |
|---|---|
| `presentation-plateforme-agentique-v2.md` | Vision, value proposition, high-level architecture and integration |
| `architecture.md` | Application architecture and Azure mappings |
| `architecture-agentique.md` | Agents, tools, memories, guardrails, evals, traceability |
| `integration-infrastructure.md` | Azure/Entra/IDE/Teams integration reference |
| `interviews.md` | Interview plan and information to collect |
| `risques-projet.md` | Initial risk register |
| `questions.md` | Example SDLC/BI questions |

---

## 2. Must-have documents from the client before kickoff

| # | Document | Why it is needed | Owner on client side |
|---:|---|---|---|
| 1 | **Project charter / terms of reference** | Objectives, scope, sponsor, budget, success criteria, constraints | Sponsor DSI / CIO |
| 2 | **Stakeholder register + RACI** | Who decides, who validates, who provides access, who owns each domain | Chef de projet / Sponsor |
| 3 | **Current-state architecture diagram** | Understand existing systems, interfaces, data flows and Azure footprint | Enterprise architect |
| 4 | **Azure landing zone / tenant inventory** | Subscriptions, regions, VNets, Private Endpoints, policies, environments | Azure platform team |
| 5 | **Identity & access model** | Entra ID tenants, groups, roles, App Registrations, Conditional Access, MFA | Entra ID admin |
| 6 | **Application portfolio inventory** | Applications, criticality, owners, languages, frameworks, legacy constraints | Application portfolio owner |
| 7 | **Repository & source-code inventory** | Repos, branches, code owners, languages, build systems, access rights | Dev leads / DevOps |
| 8 | **SDLC tooling & process document** | Azure DevOps/GitHub, work items, PR rules, review process, release approvals | DevOps / DevEx |
| 9 | **CI/CD pipeline documentation** | Build/release pipelines, environments, secrets, approvals, rollback | DevOps / SRE |
| 10 | **Test strategy & QA documentation** | Test frameworks, coverage, test environments, test data constraints | QA lead |
| 11 | **Documentation sources map** | SharePoint, Wiki, Confluence, runbooks, procedures, owners, freshness | Knowledge manager |
| 12 | **BI / Data platform inventory** | Power BI, Fabric, Synapse, SQL, Data Lake, workspaces, datasets, refresh schedules | BI / Data platform owner |
| 13 | **KPI glossary / semantic layer documentation** | Official definitions, formulas, filters, owners, source systems | Data governance / Métiers |
| 14 | **Data governance & classification policy** | Sensitivity levels, PII rules, RGPD, retention, data residency, Purview catalog | RSSI / DPO / Data governance |
| 15 | **Security & compliance requirements** | Threat model, secure development rules, audit requirements, forbidden data | RSSI / CISO |
| 16 | **API / integration catalogue** | Available APIs, quotas, authentication, rate limits for DevOps, Graph, Power BI, etc. | Architecture / Integration team |
| 17 | **IDE / developer workstation standards** | VS Code/JetBrains, extension distribution, proxy, certificates, device compliance | DevEx / Workplace |
| 18 | **Microsoft Teams / M365 admin policy** | App approval process, bot policy, catalog, permissions, device access | Teams / M365 admin |
| 19 | **Monitoring & incident process** | Logs, alerting, on-call, SLA, ticketing, runbooks, severity levels | Ops / Support |
| 20 | **Licensing, quotas & budget constraints** | Microsoft licenses, Azure OpenAI quotas, FinOps rules, cost centers | Achats / FinOps |
| 21 | **Acceptance criteria & UAT scenarios** | What must be demonstrated for MVP acceptance | Product owner / Sponsor |
| 22 | **Initial risk & decision log** | Known risks, open decisions, escalation path | Chef de projet |

---

## 3. Strongly recommended during week 1

| Document / artefact | Purpose |
|---|---|
| Sample code files and legacy modules | Test RAG quality on real code |
| Sample tickets and incidents | Build SDLC demo scenarios |
| Sample Power BI report and dataset | Test BI grounding and KPI explanation |
| Sample documents from SharePoint/Wiki | Test knowledge retrieval and citations |
| Example golden questions (20 SDLC + 20 BI) | Create the first eval set |
| List of sensitive data examples (masked) | Tune PII detection and redaction |
| Previous IA/Cloud project retrospectives | Avoid known blockers |
| Contact list per source system | Speed up access and validation |

---

## 4. Access rights are as important as documents

Documents alone are not enough. Before the MVP starts, confirm access to:

- Azure tenant / subscriptions / resource groups
- Entra ID test group and App Registration configuration
- Azure DevOps or GitHub test repositories
- SharePoint/Wiki test documentation
- Power BI / Fabric test workspace and certified dataset
- SQL/Synapse read-only test access
- Teams pilot environment
- Log Analytics / Application Insights workspace
- Key Vault and secrets workflow
- API Management or test API endpoint

---

## 5. Minimum viable document pack

If the client cannot provide everything, start with these 8:

1. Project charter / scope
2. RACI / stakeholder list
3. Azure landing zone + current architecture
4. Entra ID groups & access model
5. Application + repository inventory
6. BI platform + KPI glossary
7. Security/compliance requirements
8. Acceptance criteria + pilot users

Everything else can be produced during the cadrage phase.

---

## 6. Decision before starting

Do not start implementation until these three points are validated:

- **Scope** : one SDLC use case and one BI use case for the MVP.
- **Security** : approved data sources, PII rules and audit requirements.
- **Access** : technical access to the tenant, repos, docs and datasets.
