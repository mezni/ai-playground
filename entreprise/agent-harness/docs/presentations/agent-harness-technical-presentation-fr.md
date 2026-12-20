# Agent Harness
## Présentation technique — Architecture, concepts et décisions structurantes

**Public cible :** Architectes, développeurs, ingénieurs IA, DevOps, sécurité et équipes plateforme  
**Objectif :** Présenter l'architecture cible, expliquer les concepts fondamentaux et formaliser les décisions techniques avant le développement.  
**Version :** 1.0  
**Statut :** Baseline de conception technique

---

# Partie 1 — Vision technique et principes fondamentaux

## Slide 01 — Objectif de la présentation

Cette présentation vise à aligner l'équipe technique sur la conception de l'Agent Harness.

Nous allons couvrir :

- Les concepts fondamentaux d'une plateforme d'exécution d'agents IA.
- Les responsabilités des différents composants.
- L'architecture logique et technique.
- Les mécanismes d'exécution et d'orchestration.
- La sécurité, les guardrails et la gouvernance.
- L'observabilité, la traçabilité et l'explicabilité.
- L'évaluation et l'amélioration continue.
- La gestion des coûts et le FinOps.
- Les décisions technologiques et architecturales.
- La stratégie d'implémentation progressive.

**Résultat attendu :** une compréhension commune de l'architecture et des décisions qui guideront le développement.

---

## Slide 02 — Qu'est-ce que l'Agent Harness ?

L'Agent Harness est une plateforme permettant de définir, enregistrer, exécuter, orchestrer, gouverner et superviser des agents IA.

Il constitue une couche d'infrastructure commune entre :

- Les agents IA.
- Les modèles de langage (LLM).
- Les outils et services externes.
- Les workflows métier.
- Les utilisateurs.
- Les systèmes d'entreprise.

Il ne s'agit pas d'un simple chatbot ni d'une application construite autour d'un seul agent.

Il s'agit d'une **plateforme d'exécution et de gouvernance des agents IA**.

Ses responsabilités principales :

1. Définir les agents.
2. Contrôler leurs capacités.
3. Exécuter leurs tâches.
4. Orchestrer leurs interactions.
5. Contrôler leurs accès.
6. Tracer leurs opérations.
7. Mesurer leur qualité et leurs coûts.
8. Améliorer leur comportement de manière contrôlée.

---

## Slide 03 — Les problèmes techniques à résoudre

Les solutions agentiques présentent plusieurs difficultés structurelles.

| Problème | Réponse architecturale |
|---|---|
| Agents développés indépendamment | Registre et modèle commun de définition |
| Dépendance à un framework | Architecture avec adaptateurs |
| Accès non contrôlé aux outils | Tool Execution Gateway |
| Exécutions longues | Workers asynchrones et état durable |
| Perte de contexte après incident | Checkpoints et persistance |
| Difficulté à comprendre les décisions | Tracing et explainability |
| Risques liés aux instructions malveillantes | Guardrails et politiques d'exécution |
| Coûts imprévisibles | Metering, budgets et FinOps |
| Qualité difficile à mesurer | Evaluation Framework |
| Changements non maîtrisés | Versionnement et release management |

L'objectif est de traiter ces problèmes au niveau de la plateforme, plutôt que de les résoudre individuellement dans chaque agent.

---

## Slide 04 — Principes architecturaux

L'architecture repose sur dix principes.

1. **Separation of Concerns :** chaque composant possède une responsabilité clairement définie.
2. **Framework Independence :** le cœur de la plateforme ne dépend pas d'un framework agentique particulier.
3. **Configuration-driven Agents :** les définitions d'agents sont déclaratives.
4. **Code-driven Execution :** l'exécution et les contrôles sont implémentés dans du code déterministe.
5. **Security by Design :** la sécurité est intégrée à chaque frontière d'exécution.
6. **Asynchronous Execution :** les workflows longs ne bloquent pas les requêtes HTTP.
7. **Durable Execution :** l'état des workflows est persisté.
8. **Full Observability :** chaque opération importante est traçable.
9. **Controlled Adaptation :** les améliorations sont évaluées avant leur promotion.
10. **Cost Awareness :** les coûts sont mesurés et contrôlés pendant l'exécution.

---

# Partie 2 — Concepts fondamentaux

## Slide 05 — Les concepts du domaine

Il est important de distinguer les concepts suivants.

| Concept | Définition |
|---|---|
| Agent | Unité spécialisée qui réalise une tâche |
| Agent Definition | Description déclarative d'un agent |
| Agent Runtime | Composant qui exécute un agent |
| Model | Modèle de langage utilisé par l'agent |
| Tool | Capacité externe accessible à un agent |
| Tool Registry | Catalogue des outils disponibles |
| Workflow | Processus coordonnant plusieurs étapes |
| Orchestrator | Moteur de coordination du workflow |
| Execution | Instance concrète d'un workflow ou d'un agent |
| Context | Informations nécessaires à l'exécution |
| Checkpoint | État persistant permettant la reprise |
| Guardrail | Contrôle limitant les opérations autorisées |
| Policy | Règle déterminant si une opération est permise |
| Trace | Représentation structurée des opérations exécutées |
| Evaluation | Mesure de la qualité et du comportement |

Ces concepts doivent être représentés explicitement dans le modèle de domaine.

---

## Slide 06 — Agent : définition et responsabilités

Un agent est une unité d'exécution spécialisée.

Il possède :

- Une identité.
- Un nom et une version.
- Un rôle.
- Des instructions.
- Un modèle ou une stratégie de sélection du modèle.
- Une liste de capacités.
- Des outils autorisés.
- Des limites d'exécution.
- Un contrat d'entrée.
- Un contrat de sortie.
- Des règles de sécurité.

Exemple :

```yaml
name: code-reviewer
version: "1.0.0"
description: Reviews software changes

role: >
  Analyze code changes and identify defects,
  security issues and architectural concerns.

model:
  profile: default

tools:
  - repository.read
  - pull_request.read
  - pull_request.comment

limits:
  max_iterations: 10
  max_tool_calls: 20
  timeout_seconds: 300

input_schema:
  type: object
  required:
    - repository
    - pull_request_id

output_schema:
  type: object
  required:
    - findings
    - summary
```

La définition décrit ce que l'agent est autorisé à faire. Elle ne constitue pas, à elle seule, un mécanisme de sécurité.

---

## Slide 07 — Agent Definition : Markdown + YAML

**Décision architecturale :** utiliser Markdown avec un frontmatter YAML pour les définitions d'agents.

Structure :

```text
agents/
└── software-engineering/
    ├── developer/
    │   ├── agent.md
    │   └── schemas/
    └── reviewer/
        ├── agent.md
        └── schemas/
```

Le YAML décrit les métadonnées structurées :

- Identité.
- Version.
- Modèle.
- Outils.
- Limites.
- Contrats d'entrée et de sortie.
- Capacités autorisées.

Le Markdown décrit :

- Le rôle.
- Les responsabilités.
- Les instructions.
- Les contraintes fonctionnelles.
- Les comportements attendus.

Le Harness doit valider les définitions avant leur publication.

Une définition publiée doit être immuable et versionnée. Une nouvelle modification crée une nouvelle version.

---

## Slide 08 — Agent Runtime

L'Agent Runtime est responsable de l'exécution effective d'un agent.

Cycle d'exécution :

1. Charger la définition de l'agent.
2. Vérifier sa version et son statut.
3. Construire le contexte d'exécution.
4. Vérifier les autorisations.
5. Sélectionner le modèle.
6. Construire la requête LLM.
7. Exécuter l'appel LLM.
8. Interpréter la réponse.
9. Détecter un éventuel appel d'outil.
10. Autoriser ou refuser cet appel.
11. Exécuter l'outil si autorisé.
12. Ajouter le résultat au contexte.
13. Continuer jusqu'à la fin ou l'atteinte d'une limite.
14. Valider la sortie.
15. Enregistrer les résultats et les métriques.

Le Runtime ne doit pas gérer directement les connexions aux systèmes d'entreprise.

Il délègue les opérations externes à la couche d'intégration.

---

## Slide 09 — Tool : une capacité contrôlée

Un Tool représente une capacité technique exposée à un agent.

Exemples :

- Lire un repository.
- Créer une pull request.
- Interroger une base de données.
- Exécuter une requête SQL.
- Lire un document.
- Déclencher un pipeline.
- Envoyer une notification.

Chaque outil doit posséder :

- Un identifiant unique.
- Une description.
- Un schéma d'entrée.
- Un schéma de sortie.
- Une classification de risque.
- Des permissions requises.
- Des règles de validation.
- Des limites d'exécution.
- Une stratégie de retry.
- Une stratégie d'idempotence.

**Décision importante :** un agent ne peut jamais appeler directement un système externe en contournant le Tool Execution Gateway.

MCP peut standardiser l'exposition et la découverte des outils, mais ne remplace pas les contrôles de sécurité du Harness.

---

## Slide 10 — Workflow et Orchestration

Un workflow représente un processus composé de plusieurs étapes.

Il peut inclure :

- Des agents.
- Des outils.
- Des activités déterministes.
- Des conditions.
- Des branches.
- Des traitements parallèles.
- Des validations humaines.
- Des mécanismes de retry.
- Des checkpoints.

Exemple :

```mermaid
flowchart TD
    A[Start] --> B[Developer Agent]
    B --> C[Run Tests]
    C --> D{Tests Passed?}
    D -->|No| E[Fix Issues]
    E --> C
    D -->|Yes| F[Create Pull Request]
    F --> G[Review Agent]
    G --> H{Review Passed?}
    H -->|No| E
    H -->|Yes| I[Human Approval]
    I --> J{Approved?}
    J -->|No| K[Rejected]
    J -->|Yes| L[Merge]
    L --> M[Completed]
```

Le workflow doit contrôler les transitions et les autorisations.

Un agent ne doit pas pouvoir modifier arbitrairement l'état du workflow.

---

# Partie 3 — Architecture cible

## Slide 11 — Vue d'ensemble de l'architecture

L'architecture est organisée en couches et composants spécialisés.

```mermaid
flowchart TB
    U[Users and Administrators]

    FE[React Frontend]

    CP[Control Plane<br/>FastAPI]
    IAM[IAM and Authorization]
    REG[Agent and Workflow Registry]
    POL[Policy and Guardrails]

    CORE[Agent Harness Core]
    RT[Agent Runtime]
    ORCH[Workflow Orchestrator]
    TR[Tool Registry]
    CTX[Context and State Manager]
    ADP[Framework Adapters]

    MQ[Message Broker]
    WK[Execution Workers]

    IG[Enterprise Integration Layer]
    LLM[LLM Gateway]

    DB[(PostgreSQL)]
    REDIS[(Redis)]
    OBJ[(Object Storage)]
    OTEL[OpenTelemetry]

    EXT[Enterprise Systems]
    MODELS[LLM Providers]

    U --> FE
    FE --> CP
    CP --> IAM
    CP --> REG
    CP --> POL
    CP --> CORE

    CORE --> RT
    CORE --> ORCH
    CORE --> TR
    CORE --> CTX
    CORE --> ADP

    ORCH --> MQ
    MQ --> WK
    WK --> RT
    RT --> LLM
    RT --> IG

    IG --> EXT
    LLM --> MODELS

    CP --> DB
    CORE --> DB
    CORE --> REDIS
    CORE --> OBJ

    CP --> OTEL
    CORE --> OTEL
    WK --> OTEL
```

Les composants peuvent être déployés séparément à mesure que les besoins de charge et d'isolation évoluent.

---

## Slide 12 — Control Plane et Data Plane

**Décision architecturale : séparer le Control Plane du Data Plane.**

### Control Plane

Responsable de la configuration et de l'administration :

- Gestion des agents.
- Gestion des workflows.
- Gestion des utilisateurs.
- IAM et autorisation.
- Gestion des politiques.
- Gestion des configurations.
- Gestion des versions.
- API frontend.
- Admission et soumission des exécutions.

### Data Plane

Responsable de l'exécution :

- Workers.
- Agent Runtime.
- Workflow Engine.
- Appels LLM.
- Appels d'outils.
- Gestion des checkpoints.
- Exécution des tâches.
- Collecte des événements d'exécution.

```mermaid
flowchart LR
    subgraph CP[Control Plane]
        API[API Gateway]
        IAM[IAM]
        CAT[Catalog]
        POLICY[Policy Management]
    end

    subgraph DP[Data Plane]
        QUEUE[Message Broker]
        WORKERS[Workers]
        RUNTIME[Agent Runtime]
        TOOLS[Tool Gateway]
    end

    API --> QUEUE
    QUEUE --> WORKERS
    WORKERS --> RUNTIME
    RUNTIME --> TOOLS
    API --> IAM
    API --> CAT
    API --> POLICY
```

Cette séparation permet de faire évoluer indépendamment les API et les capacités d'exécution.

---

## Slide 13 — Agent Harness Core

Le Core représente le cœur métier et technique de la plateforme.

Ses responsabilités :

| Module | Responsabilité |
|---|---|
| Agent Registry | Enregistrement et résolution des agents |
| Definition Loader | Chargement et validation des définitions |
| Agent Runtime | Exécution des agents |
| Workflow Manager | Gestion du cycle de vie des workflows |
| Orchestrator | Coordination des étapes |
| Tool Registry | Catalogue des outils |
| Context Manager | Gestion du contexte |
| State Manager | Gestion de l'état d'exécution |
| Policy Enforcement | Application des politiques |
| Framework Adapter | Isolation des frameworks |
| Hooks and Middleware | Extension et instrumentation |

Le Core doit rester indépendant des frameworks agentiques.

Il ne doit pas importer directement les modules spécifiques de LangGraph ou d'un autre moteur.

---

## Slide 14 — Framework Independence

**Décision architecturale : commencer avec LangGraph, mais isoler cette dépendance derrière des interfaces.**

Le Harness doit contrôler ses propres contrats.

Exemple conceptuel :

```python
from typing import Protocol

class AgentExecutor(Protocol):
    async def execute(
        self,
        request: "AgentExecutionRequest",
    ) -> "AgentExecutionResult":
        ...

class WorkflowEngine(Protocol):
    async def start(
        self,
        request: "WorkflowStartRequest",
    ) -> "WorkflowExecution":
        ...

    async def resume(
        self,
        execution_id: str,
        input_data: dict,
    ) -> "WorkflowExecution":
        ...
```

Structure proposée :

```text
frameworks/
├── contracts/
│   ├── agent_executor.py
│   └── workflow_engine.py
├── langgraph/
│   ├── agent_executor.py
│   └── workflow_engine.py
└── microsoft_agent_framework/
    ├── agent_executor.py
    └── workflow_engine.py
```

Les frameworks sont des détails d'implémentation.

Le Core ne doit pas dépendre de leurs objets internes, formats de checkpoint ou mécanismes propriétaires.

Un changement de moteur ne doit jamais modifier silencieusement une exécution déjà démarrée.

---

## Slide 15 — Couche d'intégration d'entreprise

L'Enterprise Integration Layer isole les agents des systèmes externes.

Responsabilités :

- Catalogue des connecteurs.
- Clients MCP.
- Adaptateurs REST et SDK.
- Gestion des identités techniques.
- Credential Broker.
- Autorisation des opérations.
- Validation des paramètres.
- Rate limiting.
- Audit.
- Isolation réseau.
- Gestion des erreurs et des retries.

Exemples de systèmes intégrés :

- GitHub et GitLab.
- Jira et Confluence.
- PostgreSQL.
- Plateformes de données.
- Services cloud.
- SharePoint.
- Power BI.

**Règle fondamentale :** les agents ne possèdent pas directement les secrets des systèmes d'entreprise.

Les credentials sont gérés par des composants dédiés et utilisés selon une identité et une autorisation contrôlées.

---

## Slide 16 — LLM Gateway

Le LLM Gateway constitue le point d'accès central aux fournisseurs de modèles.

Responsabilités :

- Abstraction des fournisseurs.
- Routage des modèles.
- Gestion des clés et credentials.
- Application des politiques d'utilisation.
- Contrôle des modèles autorisés.
- Gestion des quotas.
- Limitation de débit.
- Collecte des tokens.
- Calcul des coûts estimés.
- Gestion des timeouts.
- Stratégies de fallback contrôlées.

Exemple :

```text
Agent Runtime
     |
     v
  LLM Gateway
     |
     +---- OpenAI
     |
     +---- Azure OpenAI
     |
     +---- Anthropic
     |
     +---- Local Models
```

Le Runtime ne doit pas être fortement couplé à un fournisseur particulier.

Un fallback de modèle doit respecter les contraintes de sécurité, de qualité, de résidence des données et de coût.

---

## Slide 17 — Architecture de persistance

La plateforme utilise plusieurs types de stockage, chacun avec une responsabilité précise.

| Technologie | Utilisation |
|---|---|
| PostgreSQL | Données métier, configurations, exécutions et métadonnées |
| Redis | Cache, coordination transitoire et données temporaires |
| Object Storage | Artefacts, documents et résultats volumineux |
| Message Broker | Communication asynchrone et distribution des tâches |
| Vector Store | Recherche sémantique si nécessaire |

**Décisions :**

- PostgreSQL constitue la source de vérité pour les données métier.
- Redis ne doit jamais être l'unique stockage d'un état durable.
- Les gros artefacts sont stockés dans l'Object Storage.
- Les événements et messages doivent être corrélables avec les exécutions.
- Les checkpoints doivent permettre la reprise contrôlée des workflows.

Le stockage vectoriel n'est pas obligatoire pour le premier MVP : il sera introduit lorsqu'un cas d'usage de recherche sémantique sera défini.

---

# Partie 4 — Exécution et résilience

## Slide 18 — Cycle d'une exécution asynchrone

Une exécution longue ne doit pas rester attachée à une requête HTTP.

Séquence :

```mermaid
sequenceDiagram
    actor User
    participant UI as Frontend
    participant API as FastAPI
    participant DB as PostgreSQL
    participant MQ as Broker
    participant Worker
    participant Agent as Agent Runtime

    User->>UI: Start workflow
    UI->>API: POST /executions
    API->>DB: Create execution
    API->>MQ: Publish execution request
    API-->>UI: 202 Accepted + execution_id

    MQ->>Worker: Consume message
    Worker->>Agent: Execute workflow
    Agent->>DB: Persist state and checkpoints
    Agent-->>Worker: Execution events
    Worker->>DB: Update execution status

    UI->>API: GET /executions/{id}
    API-->>UI: Current status
```

L'API retourne un identifiant d'exécution.

Le frontend utilise ensuite les API de consultation et un flux d'événements pour suivre la progression.

---

## Slide 19 — Durabilité et reprise

Les workflows peuvent durer plusieurs minutes, voire plusieurs heures.

Ils doivent survivre :

- À un redémarrage de worker.
- À une interruption réseau.
- À un timeout.
- À une indisponibilité temporaire d'un fournisseur LLM.
- À une demande d'approbation humaine.
- À un déploiement de la plateforme.

Mécanismes :

- Durable checkpoints.
- Persisted workflow state.
- Worker leases.
- Retry policies.
- Idempotency keys.
- Execution recovery.
- Dead Letter Queue.
- Reconciliation des opérations externes.

Attention : un timeout ne signifie pas nécessairement que l'opération distante a échoué.

Une opération non idempotente ne doit jamais être rejouée aveuglément.

---

## Slide 20 — Stratégie de résilience

| Mécanisme | Objectif |
|---|---|
| Timeout | Limiter les opérations bloquées |
| Retry | Récupérer les erreurs temporaires |
| Exponential Backoff | Éviter les nouvelles tentatives agressives |
| Circuit Breaker | Isoler un service indisponible |
| Bulkhead | Limiter l'impact d'une défaillance |
| Backpressure | Contrôler la charge |
| Dead Letter Queue | Isoler les messages non traitables |
| Idempotency | Éviter les effets secondaires dupliqués |
| Checkpoint | Permettre une reprise contrôlée |
| Graceful Degradation | Préserver les fonctionnalités essentielles |

Les retries doivent être bornés et réservés aux erreurs réellement réessayables.

---

# Partie 5 — Sécurité, guardrails et gouvernance

## Slide 21 — Modèle de sécurité

La sécurité repose sur Zero Trust et Defense in Depth.

Quatre identités doivent être distinguées :

1. **Human Identity :** utilisateur qui initie une opération.
2. **Agent Identity :** identité logique de l'agent.
3. **Workload Identity :** identité du service ou du worker.
4. **Connector Identity :** identité utilisée pour accéder à un système externe.

Une opération est autorisée selon le contexte complet :

```text
Tenant
  + User
  + Agent
  + Workload
  + Connector
  + Resource
  + Operation
  = Authorization Decision
```

Les décisions d'autorisation doivent être évaluées au moment de l'opération, pas uniquement lors de la création de l'agent.

Principes :

- Least Privilege.
- Default Deny.
- RBAC + ABAC.
- Secret Management.
- Tenant Isolation.
- Separation of Duties.
- Audit des opérations sensibles.

---

## Slide 22 — Guardrails : les contrôles d'exécution

Les guardrails ne doivent pas se limiter à des instructions dans les prompts.

Ils doivent être appliqués par des composants déterministes.

Huit catégories :

1. Input Guardrails.
2. Agent Guardrails.
3. Tool Guardrails.
4. Data Guardrails.
5. LLM Guardrails.
6. Output Guardrails.
7. Workflow Guardrails.
8. Operational Guardrails.

Architecture de décision :

```mermaid
flowchart TD
    A[Agent requests operation]
    B[Tool Execution Gateway]
    C[Policy Decision Point]
    D{Allowed?}
    E[Execute operation]
    F[Reject operation]
    G[Audit decision]

    A --> B
    B --> C
    C --> D
    D -->|Yes| E
    D -->|No| F
    E --> G
    F --> G
```

Le Policy Decision Point (PDP) évalue la politique.

Le Policy Enforcement Point (PEP) applique la décision.

Le Policy Administration Point (PAP) gère les politiques et leurs versions.

Un agent ne peut pas contourner ces contrôles en modifiant ses instructions.

---

## Slide 23 — Human-in-the-Loop

Certaines opérations nécessitent une validation humaine.

Exemples :

- Merge d'une Pull Request.
- Déploiement en production.
- Suppression de ressources.
- Modification de permissions.
- Exécution d'une opération financière.
- Accès à des données sensibles.

Une approbation doit être liée à une opération précise.

Elle doit inclure :

- Identité de l'approbateur.
- Tenant et projet.
- Ressource concernée.
- Opération demandée.
- Version ou commit concerné.
- Date de création.
- Date d'expiration.
- Décision.
- Identifiant d'exécution.

Une modification du commit ou de la ressource doit invalider l'approbation si elle change le périmètre de l'opération.

**Décision :** APPROVED et EXECUTED sont deux états distincts.

---

# Partie 6 — Observabilité, explicabilité et évaluation

## Slide 24 — Observabilité et traçabilité

Chaque exécution doit être observable de bout en bout.

Trois concepts doivent être distingués :

| Concept | Question |
|---|---|
| Tracing | Quelles opérations ont été exécutées ? |
| Explainability | Pourquoi cette action a-t-elle été sélectionnée ? |
| Auditability | Qui a initié ou autorisé l'opération ? |

Structure logique d'une trace :

```text
Workflow Execution
│
├── Agent Invocation
│   ├── LLM Call
│   ├── Tool Call
│   └── LLM Call
│
├── Agent Invocation
│   ├── LLM Call
│   └── Tool Call
│
├── Human Approval
│
└── Workflow Completion
```

Chaque opération importante possède :

- Trace ID.
- Span ID.
- Parent Span ID.
- Execution ID.
- Tenant ID.
- Agent ID.
- Timestamp.
- Duration.
- Status.
- Model et Provider.
- Token Usage.
- Cost.
- Tool Information.
- Error Information.

OpenTelemetry constitue le standard d'instrumentation.

Les traces ne doivent pas exposer les secrets, les credentials ou des données sensibles non autorisées.

---

## Slide 25 — Explainability sans Chain-of-Thought

L'explicabilité ne signifie pas exposer le raisonnement interne complet du LLM.

La plateforme doit fournir des informations structurées et vérifiables :

- Action sélectionnée.
- Outil utilisé.
- Paramètres validés.
- Résultat obtenu.
- Règle de politique appliquée.
- Motif d'autorisation ou de refus.
- Sources utilisées.
- Éléments de preuve.
- Décision de routage.
- Erreur ou limitation rencontrée.

Exemple :

```json
{
  "decision": "tool_execution_allowed",
  "tool": "repository.read",
  "resource": "project-123",
  "policy": "repository-read-policy",
  "policy_version": "2.1",
  "reason_code": "PERMISSION_GRANTED",
  "evidence": [
    "user_has_project_access",
    "agent_has_read_capability"
  ]
}
```

L'objectif est de rendre les opérations compréhensibles, auditables et vérifiables sans divulguer de chain-of-thought.

---

## Slide 26 — Evaluation Framework

La qualité d'un agent doit être mesurée à plusieurs niveaux.

| Niveau | Exemples de mesures |
|---|---|
| Agent | Exactitude, pertinence, complétude |
| LLM | Qualité et conformité de la réponse |
| Tool | Sélection et exécution correctes |
| Workflow | Taux de réussite de bout en bout |
| Security | Respect des politiques |
| Performance | Latence et fiabilité |
| Cost | Coût par exécution réussie |
| Business | Résultat métier obtenu |

Méthodes d'évaluation :

- Deterministic Evaluation.
- Reference-based Evaluation.
- LLM-as-a-Judge.
- Human Evaluation.
- Simulation.
- Regression Testing.
- Adversarial Testing.
- Online Evaluation.

Un score global unique ne doit pas masquer une violation de sécurité critique.

---

## Slide 27 — Continuous Improvement

L'amélioration continue doit être contrôlée.

Cycle proposé :

```mermaid
flowchart TD
    A[Production Execution]
    B[Trace and Metrics]
    C[Failure Analysis]
    D[Evaluation]
    E[Improvement Recommendation]
    F[Candidate Agent Version]
    G[Regression and Security Tests]
    H{Quality Gates Passed?}
    I[Human Review]
    J[Staging / Canary]
    K[Production Release]
    L[Monitoring and Rollback]

    A --> B --> C --> D --> E --> F --> G --> H
    H -->|No| E
    H -->|Yes| I --> J --> K --> L
```

Trois niveaux de maturité :

1. Assisted Improvement : recommandations validées par un humain.
2. Controlled Optimization : génération et évaluation automatisées de candidats.
3. Advanced Adaptation : optimisation continue sous contraintes strictes.

**Décision :** commencer par le niveau 1 et concevoir l'architecture pour évoluer vers le niveau 2.

Aucun agent ne peut modifier seul les politiques de sécurité, ses permissions ou les configurations de production.

---

# Partie 7 — FinOps et exploitation

## Slide 28 — Cost Management et FinOps

Les coûts doivent être mesurés au niveau de chaque exécution.

Sources de coûts :

- Tokens LLM en entrée.
- Tokens LLM en sortie.
- Tokens mis en cache.
- Embeddings.
- Requêtes vectorielles.
- Appels d'outils.
- Appels aux systèmes externes.
- Temps CPU et mémoire.
- Stockage.
- Durée des workers.
- Retries et exécutions échouées.

Chaque événement de consommation doit être attribuable :

```text
Tenant
  └── Project
      └── Workflow
          └── Execution
              └── Agent
                  └── LLM / Tool / Infrastructure Usage
```

Fonctionnalités :

- Usage Metering.
- Cost Calculation.
- Cost Allocation.
- Budgets.
- Quotas.
- Alerts.
- Forecasting.
- Optimization Recommendations.

Les contrôles budgétaires doivent intervenir pendant l'exécution, pas uniquement après.

---

## Slide 29 — Architecture opérationnelle et déploiement

Le déploiement initial doit rester simple et modulaire.

Composants :

- Frontend React.
- Backend FastAPI.
- Worker d'exécution.
- PostgreSQL.
- Redis.
- Message Broker.
- Object Storage.
- LLM Gateway.
- OpenTelemetry Collector.

Évolution possible :

**Phase 1 — Modular Deployment**

Un service API, un ou plusieurs workers, des composants de stockage partagés.

**Phase 2 — Independent Scaling**

Séparation des pools de workers selon les profils de charge.

**Phase 3 — Enterprise Scale**

Haute disponibilité, isolation avancée, autoscaling et déploiement multi-environnements.

Kubernetes sera introduit lorsque les besoins d'exploitation et de mise à l'échelle le justifieront.

---

# Partie 8 — Décisions d'architecture

## Slide 30 — Architecture Decision Records (ADR)

Les décisions structurantes doivent être documentées sous forme d'ADR.

Chaque ADR comprend :

- Contexte.
- Problème à résoudre.
- Options évaluées.
- Décision.
- Justification.
- Conséquences.
- Risques.
- Alternatives rejetées.

Exemple de statut :

- Proposed.
- Accepted.
- Deprecated.
- Superseded.

Les décisions majeures doivent être traçables et révisables lorsque les hypothèses évoluent.

---

## Slide 31 — Synthèse des décisions techniques

| Domaine | Décision | Justification |
|---|---|---|
| Backend | Python + FastAPI | Écosystème IA et API asynchrones |
| Python management | uv | Gestion reproductible des dépendances |
| Frontend | React + TypeScript + Vite | Écosystème mature et typage |
| Package manager | pnpm | Gestion efficace des packages |
| UI | Tailwind + shadcn/ui | Design system flexible |
| Agent framework initial | LangGraph | Orchestration et état des workflows |
| Architecture agentique | Framework adapters | Limiter le couplage |
| Agent definitions | Markdown + YAML | Déclaratif et versionnable |
| Workflow execution | Asynchrone | Éviter les requêtes HTTP longues |
| Database | PostgreSQL | Persistance transactionnelle |
| Cache | Redis | Cache et coordination transitoire |
| Messaging | RabbitMQ ou broker managé | Découplage des exécutions |
| Artifact storage | S3-compatible | Stockage des artefacts |
| LLM access | LLM Gateway | Abstraction et gouvernance |
| Identity | OIDC | Authentification standardisée |
| Authorization | RBAC + ABAC | Autorisation contextuelle |
| Integration | Integration Layer + MCP | Accès externe contrôlé |
| Observability | OpenTelemetry | Standard ouvert |
| Evaluation | Evaluation Framework interne | Mesure de qualité indépendante |
| Deployment | Docker, Kubernetes si justifié | Simplicité puis scalabilité |

Les choix RabbitMQ versus broker managé, les fournisseurs LLM et le mécanisme exact de persistance des workflows nécessitent une validation détaillée avant leur implémentation.

---

## Slide 32 — Décisions architecturales non négociables

Les règles suivantes doivent être respectées pendant le développement.

1. Le Core ne dépend pas directement de LangGraph.
2. Les agents ne gèrent pas directement les credentials.
3. Les agents ne peuvent pas contourner le Tool Execution Gateway.
4. Les opérations sensibles sont autorisées au moment de leur exécution.
5. Les workflows longs sont asynchrones.
6. Les états importants sont persistés.
7. Les retries sont bornés et les effets secondaires contrôlés.
8. Les événements d'exécution sont corrélables.
9. Les données des tenants sont isolées.
10. Les décisions de sécurité sont auditables.
11. Les guardrails ne reposent pas uniquement sur les prompts.
12. Les modifications de production passent par un processus de validation.
13. Les coûts sont attribués aux exécutions.
14. Les versions des agents et workflows sont immuables après publication.
15. Les données sensibles sont protégées dans les logs, traces et artefacts.

---

# Partie 9 — Stratégie de réalisation

## Slide 33 — Stratégie d'implémentation

Le développement doit suivre une progression verticale.

### Phase 1 — Platform Foundation

- Initialisation du repository.
- Structure backend et frontend.
- Configuration et environnements.
- Base de données.
- Authentification.
- Logging et observabilité de base.
- CI et tests.

### Phase 2 — Agent Management

- Agent Registry.
- Agent Definition Loader.
- Validation des définitions.
- Versionnement.
- Catalogue des agents.

### Phase 3 — Execution Engine

- Agent Runtime.
- Framework Adapter.
- LLM Gateway.
- Tool Registry.
- Tool Execution Gateway.
- Exécution asynchrone.

### Phase 4 — Workflow Orchestration

- Workflow Registry.
- Workflow Engine.
- Durable State.
- Checkpoints.
- Retry et recovery.
- Human-in-the-Loop.

### Phase 5 — Governance and Observability

- Guardrails.
- Policy Engine.
- Audit.
- Trace Explorer.
- Explainability.
- Security monitoring.

### Phase 6 — Evaluation and FinOps

- Usage Metering.
- Cost Calculation.
- Budgets and Quotas.
- Evaluation Datasets.
- Regression Evaluation.
- Improvement Recommendations.

---

## Slide 34 — MVP technique : périmètre recommandé

Le MVP doit démontrer une chaîne d'exécution complète et sécurisée.

### Inclus dans le MVP

- Authentification et gestion des tenants.
- Agent Registry.
- Définitions Markdown + YAML.
- Un Agent Runtime.
- Un framework adapter LangGraph.
- Un LLM Gateway initial.
- Tool Registry.
- Un Tool Execution Gateway.
- Un workflow simple.
- Exécution asynchrone.
- Persistance des états.
- Checkpoints et reprise de base.
- Guardrails fondamentaux.
- Human approval pour une opération sensible.
- Tracing de bout en bout.
- Metering des tokens et des coûts LLM.
- Frontend d'administration et d'exécution.

### Hors MVP initial

- Optimisation autonome des agents.
- Marketplace publique d'agents.
- Multi-framework avancé.
- Multi-région.
- Chargeback financier complet.
- Forecasting avancé.
- Fine-tuning automatisé.
- Kubernetes obligatoire.
- Catalogue exhaustif de connecteurs.

Le MVP doit privilégier une chaîne verticale complète plutôt qu'une accumulation de fonctionnalités isolées.

---

## Slide 35 — Scénario de démonstration technique

Le scénario recommandé est un workflow de développement logiciel.

**Objectif :** démontrer la capacité de la plateforme à exécuter plusieurs agents tout en conservant le contrôle humain.

Étapes :

1. Un utilisateur démarre un workflow.
2. Le Harness vérifie son identité et ses permissions.
3. Le workflow est créé et envoyé au broker.
4. Le Developer Agent analyse le repository.
5. L'agent utilise les outils autorisés.
6. Le code est modifié et testé.
7. Une Pull Request est créée.
8. Le Review Agent analyse les modifications.
9. Les résultats sont enregistrés dans les traces.
10. Une approbation humaine est demandée.
11. L'opération sensible est autorisée ou rejetée.
12. Le workflow termine et les coûts sont calculés.

**Démonstration attendue :**

- Agent Definition.
- Agent Runtime.
- Workflow Orchestration.
- Tool Authorization.
- Human Approval.
- Trace Explorer.
- Audit Trail.
- Cost Attribution.

---

## Slide 36 — Critères de réussite technique

Le MVP sera considéré comme techniquement réussi lorsque :

- Un agent peut être défini et versionné.
- Une définition invalide est rejetée.
- Un agent peut être exécuté via le Harness.
- Un workflow peut coordonner plusieurs étapes.
- Les exécutions sont asynchrones.
- Un worker peut reprendre une exécution persistée.
- Les outils sont contrôlés par une politique d'autorisation.
- Un accès non autorisé est refusé.
- Les opérations sensibles peuvent nécessiter une validation humaine.
- Les traces permettent de reconstruire le déroulement d'une exécution.
- Les données sensibles ne sont pas exposées dans les traces.
- Les coûts LLM sont attribués à une exécution.
- Les erreurs et retries sont observables.
- Les tests de sécurité et d'isolation des tenants passent.

---

## Slide 37 — Conclusion : construire une plateforme, pas une collection d'agents

L'Agent Harness doit devenir une fondation technique réutilisable pour les applications agentiques de l'entreprise.

Sa valeur repose sur cinq capacités :

1. **Execute :** exécuter des agents et des workflows de manière fiable.
2. **Integrate :** connecter les agents aux systèmes d'entreprise de manière contrôlée.
3. **Govern :** appliquer les politiques, permissions et guardrails.
4. **Observe :** comprendre, tracer et auditer chaque exécution.
5. **Improve :** mesurer et améliorer la qualité, la fiabilité et les coûts.

La priorité n'est pas de construire immédiatement tous les modules.

La priorité est de créer un socle cohérent, sécurisé, extensible et testable, puis de l'enrichir progressivement.

**Principe directeur :**

> L'agent apporte l'intelligence spécialisée.  
> Le Harness apporte le contrôle, la sécurité, l'orchestration, la fiabilité et la gouvernance.
