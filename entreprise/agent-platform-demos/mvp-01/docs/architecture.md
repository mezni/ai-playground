# Enterprise Agent Platform — Architecture cible

## 1. Style et frontières
Architecture hybride : **Modular Monolith + Clean/Hexagonal Architecture** pour le Control Plane ; exécution distribuée et isolée pour les agents. Contrats API-first, Agent as Code, Workflow as Code, Rules/Policies as Code. Les dépendances métier pointent vers des ports ; les adaptateurs implémentent les ports.

## 2. Diagramme logique
```mermaid
flowchart TB
  DEV[Équipes / VS Code / GitHub Copilot] --> MCP[MCP Gateway]
  PORTAL[Enterprise Agent Portal] --> API[Platform API]
  MCP --> API
  subgraph CP[Control Plane - Modular Monolith]
    TEAM[Team Registry]
    CAT[Agent Catalog / Lifecycle]
    ENV[Environment Management]
    POL[Policy Engine]
    STD[Standards Resolver]
    KNOW[Knowledge Service]
    WF[Workflow Orchestrator]
    APP[Approval Manager]
    EM[Execution Manager]
    EVAL[Evaluation / Quality Gates]
    AUD[Audit Service]
  end
  API --> TEAM & CAT & POL & WF & EM
  WF --> APP & EM
  EM --> STD & CAT & POL
  EM --> DISP[Execution Dispatcher]
  DISP --> RUN[Agent Executor / OCI Jobs]
  RUN --> SHARED[Agents partagés]
  RUN --> SPEC[Agents spécialisés]
  SHARED --> TOOL[Tool Gateway]
  SPEC --> TOOL
  SHARED --> MODEL[Model Gateway]
  SPEC --> MODEL
  TOOL --> CONN[Enterprise Connectors]
  CONN --> SI[SI client : APIs / DB / Events / GED / GitHub]
  MODEL --> LLM[Modèles approuvés]
  EM --> PG[(PostgreSQL / Outbox)]
  APP --> PG
  RUN --> ART[Artifact Storage]
  RUN --> OTEL[OpenTelemetry / AgentOps]
  OTEL --> FIN[FinOps / SecurityOps]
  AUD --> PG
  EVAL --> RUN
  KNOW --> STD
```

## 3. Modules du Control Plane
| Module | Responsabilité | Entités clés |
|---|---|---|
| catalog | Identité, manifeste, versions, capacités, ownership | Agent, AgentVersion, Artifact |
| teams | Équipes et rattachement IAM | Team, Membership, AccessGrant |
| environments | Déploiements et promotions | Environment, AgentDeployment, Promotion |
| governance | Autorisations et politiques | Policy, Decision, PermissionGrant |
| standards | Versions de règles applicables | Standard, StandardsSnapshot |
| knowledge | Référencement, recherche, ACL documentaires | Document, DocumentVersion, Source |
| executions | Cycle de vie et tentatives | Execution, ExecutionAttempt, OutboxEvent |
| workflows | DAG, dépendances, checkpoints | WorkflowDefinition, WorkflowRun, StepRun |
| approvals | Demandes et décisions humaines | ApprovalRequest, Decision, Evidence |
| evaluations | Suites, datasets et Quality Gates | EvaluationSuite, Run, Report |
| integrations | Connecteurs et capacités exposées | Connector, Capability, Invocation |
| artifacts | Références et rétention des résultats | ArtifactReference |
| audit/agentops | Événements, mesures et allocation | AuditEvent, UsageEvent, CostAllocation |

## 4. Flux d'exécution
1. Copilot invoque un outil MCP ; Gateway relaie à Platform API.
2. Authentification du sujet ; résolution équipe/environnement/ressource.
3. Agent Registry résout une version approuvée ; Policy Engine autorise.
4. Standards Resolver fige un snapshot des règles ; Execution Manager enregistre la demande et un événement Outbox dans une transaction.
5. Dispatcher choisit un runtime ; Executor démarre un agent isolé et transmet un contexte limité.
6. L'agent appelle Tool Gateway/Model Gateway ; permissions et données sont filtrées ; résultats structurés et artefacts référencés.
7. Execution Manager persiste les statuts, résultats, audit et mesures ; MCP retourne un identifiant puis les résultats consultables.

## 5. Orchestration et validation humaine
- DAG versionné ; étapes parallèles, séquentielles et conditionnelles.
- `waiting_approval` est un état persistant ; aucune ressource de calcul ne reste bloquée durant l'attente.
- Approval Manager authentifie l'approbateur, vérifie son périmètre et lie la décision à un contenu immuable (hash, commit, ressource).
- Après approbation, revalider droits, ressource et version avant écriture ; rejet/expiration empêchent l'action.
- `asyncio` pour le prototype ; Temporal seulement si reprises durables complexes requises ; LangGraph optionnel à l'intérieur d'un agent.

## 6. Multi-équipes et environnements
- Visibilités `enterprise`, `shared`, `private`, distinctes des droits effectifs.
- Déploiements distincts LOCAL/DEV/TEST/PROD ; identités, secrets et bases séparés pour PROD.
- Même digest OCI promu DEV → TEST → PROD après évaluations et approbations.
- Le portail et les APIs filtrent les ressources par équipe, environnement et classification ; aucun `teamId` fourni par le client n'est considéré comme preuve d'autorisation.

## 7. Intégration au SI
- Tool Gateway : contrôle d'accès, validation des opérations, quotas et audit.
- Connectors : GitHub, REST/GraphQL, SQL, messagerie, SharePoint/GED. Préférer API métier à SQL direct ; si SQL, requêtes paramétrées et droits minimaux.
- Connector Registry décrit capacités et versions sans stocker de secrets.
- Entra ID / OAuth-OIDC, identités de workload, Key Vault, accès réseau privés selon SI.
- Knowledge Service : ingestion avec ACL, classification, versions, index textuel puis pgvector si justifié. Un document RAG n'est jamais une politique exécutable.

## 8. Données, événements et artefacts
- PostgreSQL : catalogues, états, approbations, audit et Outbox.
- Stockage objet : rapports JSON/SARIF, snapshots, preuves ; OCI Registry : images immuables.
- Identifiants communs : `executionId`, `workflowExecutionId`, `teamId`, `environment`, `agentVersion`, `correlationId`.
- États : `queued`, `running`, `waiting_approval`, `succeeded`, `failed`, `cancelled`, `timed_out` ; tentatives séparées des exécutions logiques.
- Outbox + consommateurs idempotents ; pas de garantie de traitement exactement une fois sans mécanismes additionnels.

## 9. Sécurité et observabilité
- Défense en profondeur : IAM, Policy Engine, Tool Gateway, isolation runtime, contrôle réseau, secrets hors manifestes.
- Entrées documentaires et code source considérés non fiables ; protections prompt injection et validation des sorties.
- Audit des décisions sensibles durable ; télémétrie OpenTelemetry pour traces, métriques, latence, tokens et consommation.
- FinOps : coûts LLM + compute + outils + stockage + allocation partagée, avec distinction estimé/réel.
- SecurityOps : événements de refus, alertes et export SIEM ; éviter les données sensibles dans les logs.

## 10. Déploiement de référence
FastAPI/Python 3.12, React/TypeScript/Vite/Fluent UI, PostgreSQL, GitHub Actions, Azure Container Apps Jobs ou Kubernetes Jobs, Azure Blob Storage/OCI Registry, Entra ID, OpenTelemetry. Ces choix restent à valider avec le SI du client.

## 11. Repositories et structure
- `agent-platform` : Control Plane, MCP, API, workers, infra, portail éventuellement séparé.
- `agent-sdk-python` : contrats publics, tests de compatibilité, outils de développement.
- `code-review-agent` : code, manifeste, tests et image du pilote.
- `enterprise-ai-standards` : standards et politiques versionnés.

```text
agent-platform/src/agent_platform/
  catalog/{domain,application,adapters}/
  executions/{domain,application,adapters}/
  governance/{domain,application,adapters}/
  workflows/{domain,application,adapters}/
  approvals/{domain,application,adapters}/
  standards/{domain,application,adapters}/
  integrations/{domain,application,adapters}/
  evaluations/{domain,application,adapters}/
  shared/
  entrypoints/{api,mcp,worker}/
```

## 12. ADR à formaliser
ADR-001 Modular Monolith ; ADR-002 Control/Execution Plane ; ADR-003 Agent as Code et SDK ; ADR-004 MCP ; ADR-005 tenancy ; ADR-006 IAM et délégation ; ADR-007 stockage et Outbox ; ADR-008 runtime OCI ; ADR-009 workflow/HITL ; ADR-010 connecteurs SI ; ADR-011 évaluation ; ADR-012 Build vs Buy vs Extend.

## 13. Limites du prototype
La démo locale Python/MCP/SQLite est synchrone et ne garantit ni authentification forte, ni isolation multi-tenant, ni persistance durable, ni conformité production. Ne pas la connecter à des données réelles sensibles sans industrialisation.
