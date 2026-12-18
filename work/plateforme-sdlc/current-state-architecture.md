# Current-state architecture (AS-IS) — Plateforme agentique SDLC & BI

**Client :** Compagnie d’assurance  
**Date :** 2026-12-18  
**Statut :** Proposition AS-IS à valider avec le client  
**Purpose :** Represent the existing environment before introducing the agentic platform.

---

## 1. Scope

This diagram describes the current / as-is situation:

- internal users (IT, support, business/BI);
- existing Microsoft Azure environment;
- internal application estate and its hosting;
- SDLC tooling, documentation and BI/data systems;
- identity, network and operations;
- current gaps that motivate the agentic platform.

Items marked **to confirm** are assumptions to validate during interviews.

---

## 2. Current-state diagram

```mermaid
%%{init: {"theme":"base","themeVariables":{"fontFamily":"Inter, Segoe UI, Arial","fontSize":"13px","primaryTextColor":"#1F2937","lineColor":"#64748B"}}}%%
flowchart TB
    classDef user fill:#E0F2FE,stroke:#0284C7,stroke-width:1.5px;
    classDef access fill:#DBEAFE,stroke:#2563EB,stroke-width:1.5px;
    classDef app fill:#DCFCE7,stroke:#16A34A,stroke-width:1.5px;
    classDef sdlc fill:#FEF3C7,stroke:#D97706,stroke-width:1.5px;
    classDef data fill:#FCE7F3,stroke:#DB2777,stroke-width:1.5px;
    classDef ops fill:#EDE9FE,stroke:#7C3AED,stroke-width:1.5px;
    classDef toc fill:#FFFFFF,stroke:#94A3B8,stroke-width:1.5px,stroke-dasharray:5 3;
    classDef gap fill:#FEE2E2,stroke:#DC2626,stroke-width:1.5px;

    subgraph USERS["Internal users"]
        direction LR
        DEV["IT / Dev teams"]
        OPSU["Support / Ops teams"]
        BIZ["Business / BI users"]
    end

    subgraph ACCESS["Access & identity"]
        direction LR
        NET["Corporate network<br/>VPN / proxy / firewall"]
        ENTRA["Microsoft Entra ID<br/>SSO / MFA / groups<br/>to confirm"]
    end

    subgraph SDLC["SDLC & engineering"]
        direction LR
        ADO["Azure DevOps / GitHub<br/>to confirm"]
        REPO["Source repositories"]
        CI["CI/CD pipelines<br/>to confirm"]
        TEST["Test tools / QA<br/>to confirm"]
        DOC["Docs / Wiki / SharePoint<br/>to confirm"]
    end

    subgraph AZ["Azure tenant — current environment"]
        direction TB

        subgraph APP["Internal application estate"]
            direction LR
            LEG["Legacy applications<br/>internally maintained"]
            NEW["More recent apps / APIs"]
            PORTAL["Internal portals"]
        end

        subgraph HOST["Hosting & persistence"]
            direction LR
            COMPUTE["App Service / VM / AKS<br/>to confirm"]
            DB["Azure SQL / internal databases"]
            FILES["Storage / files"]
        end

        subgraph BIDATA["BI & analytics"]
            direction LR
            ETL["Data pipelines / ETL<br/>to map"]
            DW["SQL / Synapse / Data Lake<br/>to confirm"]
            PBI["Power BI / Fabric<br/>to confirm"]
            KPI["KPI definitions<br/>often undocumented"]
        end

        subgraph OBS["Operations"]
            direction LR
            MON["Monitoring / logs<br/>to confirm"]
            TICK["Ticketing / incidents<br/>to confirm"]
        end
    end

    DEV --> NET
    OPSU --> NET
    BIZ --> NET
    NET --> ENTRA

    DEV --> ADO
    ADO --- REPO
    REPO --> CI
    CI --> COMPUTE
    DEV --> TEST
    TEST --- CI

    ENTRA --> PORTAL
    ENTRA --> ADO
    ENTRA --> PBI

    LEG --- COMPUTE
    NEW --- COMPUTE
    PORTAL --- COMPUTE

    COMPUTE --> DB
    COMPUTE --> FILES
    DB --> ETL
    FILES --> ETL
    ETL --> DW
    DW --> PBI
    KPI --- PBI

    BIZ --> PBI
    OPSU --> TICK
    OPSU --> MON
    MON --- COMPUTE
    MON --- DB
    TICK --- OPSU

    DOC -. "scattered knowledge" .-> DEV
    DOC -. "procedures / runbooks" .-> OPSU
    LEG -. "legacy dependencies / debt" .-> DEV
    KPI -. "definitions requested to data team" .-> BIZ

    subgraph GAPS["Current gaps — before agentic platform"]
        direction LR
        G1["No agent orchestration"]
        G2["No unified RAG over code / docs / KPI"]
        G3["BI access dependent on data teams"]
        G4["Heterogeneous docs and KPI definitions"]
        G5["Limited AI traceability / audit"]
    end

    DEV -. "needs SDLC assistance" .-> G1
    BIZ -. "needs faster insights" .-> G3
    DOC -. "unified sources missing" .-> G2
    KPI -. "inconsistent definitions" .-> G4
    G1 -. "future platform scope" .-> G5

    class DEV,OPSU,BIZ user;
    class NET,ENTRA access;
    class ADO,REPO,CI,TEST,DOC sdlc;
    class LEG,NEW,PORTAL app;
    class COMPUTE,DB,FILES,ETL,DW,PBI,KPI data;
    class MON,TICK ops;
    class ENTRA,ADO,CI,TEST,DOC,COMPUTE,DW,PBI,MON,TICK toc;
    class G1,G2,G3,G4,G5 gap;
```

---

## 3. What the diagram says

| Area | Current situation (assumed) |
|---|---|
| **Users** | IT/dev, support/ops and business/BI users access systems through the corporate network and Entra ID. |
| **Applications** | A significant internal application estate, including legacy applications maintained in-house. |
| **Hosting** | Azure hosting exists, but exact services (App Service, VM, AKS) must be confirmed. |
| **SDLC** | Code and pipelines exist in Azure DevOps or GitHub; documentation is scattered across Wiki/SharePoint/docs. |
| **BI / data** | Power BI/Fabric or equivalent reporting stack exists, fed by SQL/Synapse/Data Lake or internal databases. |
| **Operations** | Support uses ticketing and monitoring tools, to be identified precisely. |
| **Main gaps** | No unified agent orchestration, no RAG over code/docs/KPI, BI access still dependent on teams, weak traceability. |

---

## 4. Items to validate during interviews

| Topic | Validation question |
|---|---|
| Azure tenant | Which subscriptions, regions, landing zones and environments exist? |
| Hosting | Are applications on App Service, VMs, AKS, on-prem or hybrid? |
| SDLC tools | Is the standard Azure DevOps, GitHub, or both? |
| BI stack | Is the current BI platform Power BI, Fabric, Synapse, SQL Server, or another tool? |
| Data sources | Which are the certified datasets and databases? |
| Documentation | Where are technical docs, runbooks, procedures and KPI definitions stored? |
| Identity | Are Entra ID, MFA and Conditional Access already applied to all systems? |
| Operations | Which ticketing and monitoring tools are used by support teams? |
| Security | What are the data classification and PII constraints for code/docs/BI? |

---

## 5. Transition to target architecture

The agentic platform will insert a controlled layer between users and these existing systems:

- **API / identity layer** : SSO, RBAC, API Management.
- **Agent layer** : Dev, QA, DevOps/Support, BI and Knowledge agents.
- **Integration layer** : governed connectors to repos, docs, BI and ticketing.
- **RAG / memory layer** : unified, security-trimmed access to code, documentation and KPI definitions.
- **Guardrails / evals / traceability** : controlled answers and actions.
