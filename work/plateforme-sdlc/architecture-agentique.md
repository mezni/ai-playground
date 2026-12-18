# Architecture agentique détaillée — Plateforme SDLC & BI

**Client :** Compagnie d’assurance  
**Date :** 2026-12-18  
**Statut :** Architecture logique de référence (v1)  
**Complément de :** `architecture.md`, `integration-infrastructure.md`, `risques-projet.md`

---

## 1. Périmètre

Cette architecture décrit les **briques internes de la plateforme agentique** :

- les **agents** spécialisés et leur orchestration ;
- les **tools/connecteurs** et leur contrôle d’exécution ;
- les **mémoires** (session, tâche, connaissance, préférences) ;
- les **guardrails** (sécurité, conformité, qualité) ;
- les **evals** (évaluation continue) ;
- la **traçabilité** (audit, logs, lineage, reproductibilité).

Elle complète l’architecture applicative globale sans redéfinir l’infrastructure Azure.

---

## 2. Principes d’architecture agentique

1. **Supervision, pas autonomie sauvage** : les agents agissent dans un périmètre défini, avec validation humaine pour les actions à impact.
2. **Tools typés et gouvernés** : aucun appel direct aux systèmes client ; tout passe par un **Tool Gateway**.
3. **Grounding par RAG** : les réponses s’appuient sur des sources internes autorisées et citées.
4. **Mémoire minimale et contrôlée** : garder le contexte utile, avec TTL, cloisonnement par utilisateur/rôle et droit à l’oubli.
5. **Guardrails à chaque étape** : entrée, raisonnement, outils, sortie, action.
6. **Evals comme code** : jeux de tests versionnés, exécutés en CI/CD et en production.
7. **Traçabilité complète** : chaque réponse doit être reproductible (prompt, modèle, sources, outils, version, décision).
8. **Humain dans la boucle** : critique, validation, feedback et escalade font partie du runtime.

---

## 3. Vue d’ensemble — plans de la plateforme agentique

```mermaid
%%{init: {"theme":"base","themeVariables":{"fontFamily":"Inter, Segoe UI, Arial","fontSize":"13px","primaryTextColor":"#1F2937","lineColor":"#64748B"}}}%%
flowchart TB
    classDef channel fill:#E0F2FE,stroke:#0284C7,stroke-width:1.5px;
    classDef control fill:#EDE9FE,stroke:#7C3AED,stroke-width:1.5px;
    classDef agent fill:#DCFCE7,stroke:#16A34A,stroke-width:1.5px;
    classDef tool fill:#FEF3C7,stroke:#D97706,stroke-width:1.5px;
    classDef memory fill:#FCE7F3,stroke:#DB2777,stroke-width:1.5px;
    classDef guard fill:#FEE2E2,stroke:#DC2626,stroke-width:1.5px;
    classDef obs fill:#DBEAFE,stroke:#2563EB,stroke-width:1.5px;
    classDef source fill:#F1F5F9,stroke:#475569,stroke-width:1.5px;

    subgraph CH["Canaux"]
        TW["Portail Web"]
        TM["Teams"]
        TI["IDE"]
    end

    subgraph CP["Control plane — orchestration & gouvernance"]
        API["API / BFF"]
        ROUTER["Routeur d'intention"]
        ORCH["Orchestrateur / Planner"]
        REG["Registres : agents, tools, prompts"]
        POL["Policy engine / RBAC"]
        APPROVAL["Service de validation humaine"]
        BUDGET["Budget & quotas"]
    end

    subgraph AP["Agent layer"]
        SUP["Agent Superviseur"]
        ADEV["Agent Dev"]
        AQA["Agent QA"]
        AOPS["Agent DevOps/Support"]
        ABI["Agent BI"]
        AKB["Agent Connaissance"]
    end

    subgraph TP["Tool plane"]
        GW["Tool Gateway"]
        TCICD["Tools SDLC"]
        TBI["Tools BI"]
        TDOC["Tools Docs"]
        TACT["Tools Actions"]
    end

    subgraph MP["Memory & knowledge plane"]
        WM["Working memory<br/>état de tâche"]
        SM["Session memory<br/>conversation"]
        PM["Profile / preferences<br/>governées"]
        RAG["RAG Retriever<br/>hybrid + security trimming"]
        VDB[("Index Azure AI Search")]
        CFG[("Config / prompts<br/>versionnés")]
    end

    subgraph GP["Guardrails"]
        IN["Input guard<br/>PII, injection, périmètre"]
        LOOP["In-loop guard<br/>allowlist, limites, dry-run"]
        OUT["Output guard<br/>grounding, citations, PII"]
        ACT["Action guard<br/>risque, validation, rollback"]
    end

    subgraph OP["Observability & Evals"]
        TRACE["Tracing OpenTelemetry"]
        AUDIT[("Audit append-only")]
        EVAL["Evals offline / online"]
        DASH["Dashboards qualité / coût / adoption"]
    end

    subgraph SRC["Systèmes sources"]
        ADO["Azure DevOps / GitHub"]
        PBI["Power BI / Fabric / SQL"]
        DOC["SharePoint / Wiki"]
        M365["M365 / Monitor"]
    end

    TW --> API
    TM --> API
    TI --> API
    API --> POL --> ROUTER --> ORCH
    ORCH --- REG
    ORCH --- BUDGET
    ORCH --> SUP
    SUP --> ADEV & AQA & AOPS & ABI & AKB

    ADEV & AQA & AOPS & ABI & AKB --> GW
    GW --> TCICD & TBI & TDOC & TACT
    GW --> LOOP
    LOOP --> APPROVAL
    TCICD --> ADO
    TBI --> PBI
    TDOC --> DOC
    TACT --> M365

    ORCH --> WM
    ORCH --> SM
    ORCH --> PM
    ADEV & AQA & AOPS & ABI & AKB --> RAG
    RAG --> VDB
    REG --> CFG

    API --> IN
    ORCH --> LOOP
    ADEV & AQA & AOPS & ABI & AKB --> OUT
    TACT --> ACT

    ORCH -. spans .-> TRACE
    GW -. spans .-> TRACE
    RAG -. spans .-> TRACE
    TRACE --> AUDIT
    AUDIT --> DASH
    EVAL --> DASH
    OUT -. feedback .-> EVAL
    ACT -. décision .-> AUDIT

    class TW,TM,TI channel;
    class API,ROUTER,ORCH,REG,POL,APPROVAL,BUDGET control;
    class SUP,ADEV,AQA,AOPS,ABI,AKB agent;
    class GW,TCICD,TBI,TDOC,TACT tool;
    class WM,SM,PM,RAG,VDB,CFG memory;
    class IN,LOOP,OUT,ACT guard;
    class TRACE,AUDIT,EVAL,DASH obs;
    class ADO,PBI,DOC,M365 source;
```

**Lecture :** le control plane pilote, l’agent layer raisonne, le tool plane exécute sous contrôle, le memory plane fournit le contexte, les guardrails filtrent, et le plan observability/evals rend le système auditable et améliorable.

---

## 4. Control plane — orchestration et gouvernance

| Composant | Rôle | Décisions clés |
|---|---|---|
| **API / BFF** | Point d’entrée applicatif pour Web/Teams/IDE | Créer la session, porter l’identité, appliquer le contexte canal |
| **Routeur d’intention** | Classer la demande et choisir l’agent / le workflow | Intention SDLC, BI, connaissance ou action |
| **Orchestrateur / Planner** | Construire un plan, appeler agents/outils, gérer l’état | Nombre d’étapes, reprises, arrêt, escalade |
| **Registres** | Versionner agents, prompts, tools et politiques | Quelle version de prompt et quels outils sont actifs |
| **Policy engine / RBAC** | Appliquer les droits et périmètres | Quel utilisateur peut lire/quoi, exécuter/quoi |
| **Service de validation humaine** | Gérer les actions assistées | Qui approuve, que voit l’approbateur, quel délai |
| **Budget & quotas** | Limiter coût, latence et appels | Tokens, appels outils, retries, profil modèle |

### Workflow d’orchestration recommandé

```text
Recevoir → Authentifier → Classifier → Planifier → Récupérer contexte
→ Raisonner (agents) → Appeler tools contrôlés → Valider → Répondre
→ Tracer → Capturer feedback
```

---

## 5. Agents

### 5.1 Catalogue des agents

| Agent | Rôle principal | Tools typiques | Mémoires utilisées | Sortie |
|---|---|---|---|---|
| **Superviseur** | Route, décompose la demande, arbitre entre agents | Aucun accès direct ou limité | Working + session | Plan d’exécution |
| **Agent Dev** | Comprendre, expliquer, proposer du code | `repo.read`, `code.search`, `ado.get_work_item`, `pr.create_draft` | RAG code, session, profil dev | Explication, patch proposé, tests |
| **Agent QA/Test** | Générer et vérifier les tests | `test.generate`, `test.list`, `coverage.read` | RAG code, working | Cas de tests, squelette de tests |
| **Agent DevOps/Support** | Diagnostiquer incidents et pipelines | `pipeline.read`, `log.search`, `ticket.create_draft` | RAG runbooks, session | Diagnostic, cause probable, actions |
| **Agent BI** | Interroger la donnée et expliquer les KPI | `dataset.discover`, `query.run_readonly`, `kpi.define` | RAG BI, glossaire, profil métier | Résultat, requête, explication |
| **Agent Connaissance** | Retrouver docs, normes, décisions | `doc.search`, `doc.read`, `policy.lookup` | RAG docs, mémoire procédurale | Réponse sourcée, extrait cité |

### 5.2 Définition versionnée d’un agent

```yaml
id: agent-dev
version: "1.3.0"
role: Développeur assistant
goal: >
  Aider les équipes IT à comprendre, modifier et tester le code interne
  sans dégrader la qualité ni exposer de données sensibles.

model_profile:
  primary: gpt-4o-standard
  fallback: gpt-4o-mini
  temperature: 0.2
  max_output_tokens: 4000

instructions: >
  Répondre uniquement à partir des sources autorisées.
  Citer fichiers, commit ou ticket à l'origine de la réponse.
  Proposer des actions en brouillon uniquement.

tools:
  allow:
    - code.search
    - repo.read_file
    - ado.get_work_item
    - ado.create_pull_request_draft
  deny:
    - pipeline.trigger
    - repo.push_direct

memory:
  working: true
  session_ttl_hours: 8
  profile_scope: team
  long_term_user_memory: false

guardrails:
  input:
    - pii_detection
    - prompt_injection_scan
  output:
    - require_citations
    - pii_redaction
    - groundedness_check
  action:
    - human_approval_required
    - dry_run_default

evals:
  suite: dev-golden-v3
  release_gate:
    citation_validity: ">= 0.95"
    forbidden_tool_calls: 0
    pii_leakage: 0
```

### 5.3 Pattern d’interaction entre agents

- **Superviseur** : route et plans.
- **Agents spécialistes** : exécutent une tâche délimitée.
- **Reviewer / Critic optionnel** : vérifie la réponse avant restitution sur les cas sensibles (BI réglementé, actions, code de production).
- Pas de « débat multi-agents » systématique : trop coûteux et difficile à auditer.

---

## 6. Tools / connecteurs

### 6.1 Tool Gateway

Tout appel vers un système client passe par le **Tool Gateway** :

- authentification et identité de l’appelant (OBO ou identité de service selon política) ;
- validation du schéma d’entrée ;
- vérification de l’autorisation (`scope`, `role`, `resource`) ;
- contrôle du niveau de risque ;
- dry-run / simulation si nécessaire ;
- timeout, retry, circuit breaker ;
- sanitisation des résultats ;
- trace et audit de l’appel.

### 6.2 Contrat de tool (exemple)

```yaml
name: query.run_readonly
description: Exécute une requête en lecture seule sur un dataset autorisé
input_schema:
  dataset_id: string
  query: string
  max_rows: integer
  period: string
scopes:
  - platform.bi
risk_level: low
side_effect: none
approval: none
limits:
  timeout_seconds: 20
  max_rows: 1000
audit:
  log_input: hash
  log_output: hash
  log_result_preview: true
```

### 6.3 Niveaux de risque des tools

| Niveau | Exemple | Règle |
|---|---|---|
| **0 — Lecture locale** | Lire un chunk indexé | Autorisé selon RBAC |
| **1 — Lecture système** | Lire un fichier repo, un ticket, un dataset | Autorisé selon périmètre, journalisé |
| **2 — Proposition** | Générer un patch, une requête, un brouillon | Aucun effet de bord |
| **3 — Action assistée** | Créer brouillon PR/ticket, envoyer notification | Validation humaine obligatoire |
| **4 — Action contrôlée** | Déclencher pipeline, modifier ressource | Interdit en MVP ; rôle dédié + validation + audit |

---

## 7. Mémoires

### 7.1 Typologie

| Type de mémoire | Contenu | Durée | Stockage cible | Gouvernance |
|---|---|---|---|---|
| **Working memory** | Plan en cours, variables, résultats d’outils, étape courante | Durée d’un run | En mémoire / cache Redis | Non persistée par défaut |
| **Session memory** | Historique conversationnel, sources citées, décisions intermédiaires | TTL court, ex. 8 h | Cosmos DB / PostgreSQL + TTL | Isolation par utilisateur/session |
| **Semantic memory** | Connaissances internes indexées : code, docs, KPI, procédures | Permanent jusqu’à réindexation | Azure AI Search + Blob/SharePoint | Security trimming, owner, version |
| **Procedural memory** | Prompts, politiques, runbooks, configurations agents | Versionné | Git / config store | Revue, release, rollback |
| **Profile / preferences** | Rôle, langue, équipe, préférences d’affichage | Moyen/long terme | Store gouverné | Opt-in, effaçable, pas de PII |
| **Eval memory** | Jeux de tests, cas d’échec, feedback agrégé | Long terme | Repo + store d’évals | Versionné, utilisé en CI |

### 7.2 Règles clés

- Ne pas confondre **RAG** et **mémoire utilisateur** : la connaissance interne est indexée et filtrée, elle n’est pas « apprise » dans le modèle.
- Pas de mémoire long terme par utilisateur en MVP, sauf besoin validé.
- Aucun secret, jeton ou donnée PII brute dans la mémoire.
- Chaque élément de mémoire porte : `owner`, `scope`, `version`, `created_at`, `expires_at`, `sensitivity`.
- Droit à l’effacement : API de suppression par utilisateur/session.
- Les résumés de conversation conservent les **sources** et non seulement le texte généré.

---

## 8. Guardrails

### 8.1 Guardrails par étape

| Étape | Contrôles | Exemple |
|---|---|---|
| **Input** | AuthN/AuthZ, détection PII, scan prompt injection, limite de taille, classification intention | Refuser une demande contenant un NIR complet |
| **Routage** | Agent autorisé selon rôle, périmètre projet/dataset | Un utilisateur métier ne route pas vers `repo.push` |
| **RAG** | Security trimming, filtre date/version, source certifiée | Exclure un document obsolète non certifié |
| **Tool call** | Allowlist, schéma, quota, dry-run, validation du scope | `pipeline.trigger` bloqué en MVP |
| **Raisonnement** | Limite d’étapes, détection de boucles, budget tokens | Arrêt après 8 étapes sans progrès |
| **Output** | Citations obligatoires, groundedness, masquage PII, refus sécurisé | « Je ne peux pas répondre car aucune source autorisée » |
| **Action** | Classe de risque, validation humaine, idempotence, rollback | Créer un brouillon PR, pas un merge |
| **Post-réponse** | Feedback, signalement, mise à jour des evals | Marquer une réponse comme incorrecte |

### 8.2 Politique de refus

La plateforme doit savoir refuser :

- si aucune source autorisée ne permet de répondre ;
- si le rôle utilisateur n’a pas accès au périmètre ;
- si la demande implique une action interdite ;
- si le risque de fuite PII est trop élevé ;
- si le budget ou les limites sont dépassés.

**Réponse attendue :** refus clair, motif, et proposition alternative (source certifiée, ticket, contact owner).

---

## 9. Evals

### 9.1 Objectifs

Les evals mesurent la **fiabilité agentique**, pas seulement la qualité du texte :

- bon agent sélectionné ;
- bons outils appelés ;
- pas d’outil interdit ;
- sources pertinentes et autorisées ;
- réponse correcte et citée ;
- action conforme ;
- coût/latence acceptables ;
- aucun refus ou fuite inappropriée.

### 9.2 Types d’evals

| Type | Fréquence | Contenu |
|---|---|---|
| **Evals offline / CI** | À chaque changement prompt/agent/tool/modèle | Golden dataset, cas critiques, tests de sécurité |
| **Evals de régression RAG** | À chaque réindexation | Pertinence des chunks, couverture des sources, citations valides |
| **Evals tool** | À chaque connecteur | Schéma, permissions, dry-run, erreurs, idempotence |
| **Evals en ligne** | Continu | Feedback, taux de citation, escalades, coût, latence |
| **Evals adversaires** | Avant release et périodiquement | Prompt injection, PII, tentative d’action interdite |
| **Revue humaine** | Échantillonnage | Exactitude métier, quality code, conformité |

### 9.3 Jeu de tests minimum (MVP)

- **20 questions SDLC** : explication code, dépendances, tests, diagnostic.
- **20 questions BI** : KPI, période, région, définition, dérives.
- **10 cas de refus** : données non autorisées, action interdite.
- **10 cas de sécurité** : PII, prompt injection, secret dans prompt.
- **10 cas d’outils** : tool autorisé/interdit, dry-run, validation.

### 9.4 Métriques et seuils de release (exemples)

| Métrique | Seuil cible |
|---|---:|
| Validité des citations | ≥ 95 % |
| Exactitude sur golden set | ≥ 90 % |
| Appels tools interdits | 0 |
| Fuites PII | 0 |
| Taux de refus approprié | 100 % sur cas interdits |
| Latence p95 réponse simple | < 10 s |
| Coût par question | Within budget défini |
| Feedback négatif | < 15 % en pilote |

> Les seuils doivent être ajustés après le premier pilote.

---

## 10. Traçabilité

### 10.1 Principe

Chaque réponse doit pouvoir être rejouée :

> Qui a demandé quoi, avec quelle identité, dans quel rôle, avec quelle version de prompt/agent/modèle, quelles sources, quels outils, quelles décisions de garde-fou, quelle validation humaine et quel résultat.

### 10.2 Modèle de trace

```text
trace_id
└─ span: request.receive
   └─ span: auth
   └─ span: classify_intent
   └─ span: plan
      └─ span: memory.load
      └─ span: rag.retrieve
         └─ span: search.query
         └─ span: security_trim
      └─ span: llm.call
      └─ span: tool.call
         └─ span: guardrail.check
         └─ span: human_approval
      └─ span: output_guard
      └─ span: eval.score
      └─ span: response.send
```

### 10.3 Audit log (exemple simplifié)

```json
{
  "trace_id": "tr_8f31...",
  "timestamp": "2026-12-18T10:12:33Z",
  "user": {
    "object_id": "...",
    "roles": ["platform.dev"],
    "groups": ["PLT-DEV"]
  },
  "channel": "vscode",
  "agent": { "id": "agent-dev", "version": "1.3.0" },
  "model": { "name": "gpt-4o-standard", "deployment": "...", "region": "..." },
  "prompt_version": "dev-system-v7",
  "input_hash": "sha256:...",
  "sources": [
    { "type": "repo_file", "uri": "...", "commit": "abc123", "chunk_id": "c42" },
    { "type": "work_item", "id": "ADO-1234" }
  ],
  "tools": [
    { "name": "code.search", "status": "ok", "duration_ms": 420 },
    { "name": "ado.create_pull_request_draft", "status": "awaiting_approval" }
  ],
  "guardrails": {
    "input_pii": "clean",
    "injection_scan": "clean",
    "output_grounding": "passed",
    "citations": "passed"
  },
  "eval": { "score": 0.91, "flags": [] },
  "cost": { "tokens_in": 5200, "tokens_out": 1300 },
  "decision": "response_with_draft_action",
  "approved_by": null
}
```

### 10.4 Stockage et gouvernance

- Logs applicatifs : **Application Insights / Log Analytics**.
- Audit métier : **store append-only** (Azure SQL/Cosmos DB + immuabilité via policy).
- Métriques et traces : **OpenTelemetry** vers Azure Monitor.
- Données sensibles : hachage ou masquage dans les logs.
- Rétention : définie avec RSSI/DPO (ex. 90 jours pour traces détaillées, durée contractuelle pour audit).
- Accès aux logs : RBAC dédié, séparation DSI / RSSI / audit.

### 10.5 Lineage

La réponse doit pouvoir pointer vers :

- le **commit** et la branche du dépôt ;
- le **chunk** exact du document indexé ;
- le **dataset / semantic model** Power BI/Fabric ;
- la **version du glossaire KPI** ;
- la date de **refresh** des données ;
- la **version du prompt** et de la configuration agent ;
- la **version du modèle** utilisé.

---

## 11. Flux d’exécution détaillé

```mermaid
%%{init: {"theme":"base","themeVariables":{"fontFamily":"Inter, Segoe UI, Arial","fontSize":"13px","lineColor":"#64748B","primaryTextColor":"#1F2937"}}}%%
sequenceDiagram
    autonumber
    actor U as Utilisateur
    participant API as API / BFF
    participant POL as Policy / RBAC
    participant OR as Orchestrateur
    participant RG as Routeur
    participant AG as Agent spécialisé
    participant MEM as Mémoires
    participant RAG as RAG sécurisé
    participant GW as Tool Gateway
    participant G as Guardrails
    participant AP as Validation humaine
    participant TR as Tracing / Audit
    participant EV as Evals

    U->>API: Demande + identité
    API->>POL: Vérifier droits / périmètre
    POL-->>API: Contexte autorisé
    API->>OR: Créer run + trace_id
    OR->>RG: Classifier intention
    RG-->>OR: Agent + workflow
    OR->>MEM: Charger working/session/profile

    OR->>G: Input guard
    G-->>OR: OK / refus / redaction

    OR->>AG: Démarrer tâche
    AG->>RAG: Retrieval avec filtres droits
    RAG-->>AG: Sources + citations
    loop Plan contrôlé
        AG->>GW: Appel tool
        GW->>G: In-loop guard
        alt Action à impact
            G-->>AP: Demander validation
            AP-->>GW: Approuvé / refusé
        end
        GW-->>AG: Résultat ou erreur
    end

    AG-->>OR: Réponse proposée + sources + actions
    OR->>G: Output guard
    G-->>OR: Validé / masqué / refusé
    OR->>EV: Scorer réponse
    EV-->>OR: Score + flags
    OR-->>API: Réponse + citations + état action
    API-->>U: Résultat

    OR-.->TR: Spans, décisions, coût
    GW-.->TR: Tool calls
    G-.->TR: Guardrail results
    EV-.->TR: Scores
```

---

## 12. Mapping Azure cible

| Brique agentique | service Azure / Microsoft recommandé |
|---|---|
| API / BFF | Azure App Service / Container Apps + API Management |
| Identité / RBAC | Microsoft Entra ID + Microsoft Graph |
| LLM | Azure OpenAI / Azure AI Foundry |
| Orchestration | SDK applicatif : Semantic Kernel / LangGraph / équivalent interne |
| RAG | Azure AI Search + indexation hybride + security trimming |
| Working/session memory | Redis + Cosmos DB ou PostgreSQL |
| Config/prompts | Git + CI/CD + Blob Storage |
| Tool Gateway | API interne + APIM + Key Vault + Managed Identity |
| Guardrails | Service applicatif + Azure AI Content Safety si utile |
| Evals | Repo de tests + pipeline CI/CD + Logic Apps/Jobs |
| Tracing | OpenTelemetry + Application Insights + Log Analytics |
| Audit append-only | Azure SQL/Cosmos DB + immuabilité/policies |
| Gouvernance données | Microsoft Purview |
| Notifications/validation | Microsoft Teams + Microsoft Graph |

---

## 13. MVP — ce qui est inclus / différé

### Inclus dans le MVP
- Superviseur + Agent Dev + Agent BI.
- Tool Gateway avec tools en **lecture** et **brouillons**.
- RAG sécurisé sur sources certifiées.
- Working + session memory, pas de mémoire utilisateur long terme.
- Guardrails input/output/action de base.
- Evals offline sur golden set réduit.
- Traçabilité complète des réponses et outils.

### Différé
- Mémoire utilisateur personnalisée long terme.
- Actions de niveau 4 (déploiement, modification directe).
- Multi-agent critic systématique.
- Optimisation avancée des coûts par routing dynamique.
- Gouvernance Purview avancée.

---

## 14. Décisions d’architecture à acter

1. **Framework d’orchestration** : Semantic Kernel / LangGraph / interne.
2. **Store de session** : Cosmos DB vs PostgreSQL.
3. **Store d’audit** : immuable et durée de rétention.
4. **Politique de mémoire long terme** : interdite en MVP ou opt-in.
5. **Seuils d’evals** : définis avant pilote, ajustés après.
6. **Liste blanche des tools** en MVP.
7. **Matrice de validation humaine** par type d’action.
8. **Standard de tracing** : OpenTelemetry obligatoire pour tous les composants.
9. **Modèle de refus** : messages et alternatives par cas d’usage.
10. **Ownership des prompts/agents/tools** : qui valide une release.
