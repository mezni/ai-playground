# Agent Harness — Déploiement sur Microsoft Azure et intégration de GitHub Copilot

## Architecture Cloud, services Azure, dimensionnement et modèle opérationnel

**Présentation destinée au client, aux architectes, aux équipes Cloud, DevOps et sécurité**

---

# Partie 1 — Vision et stratégie de déploiement

## Slide 01 — Titre

# Agent Harness sur Microsoft Azure

### Une plateforme d'exécution et de gouvernance des agents IA intégrée à l'environnement de développement du client

Cette présentation couvre :

- L'architecture cible sur Azure.
- L'intégration avec GitHub Copilot et VS Code.
- Les services Azure nécessaires.
- Les environnements d'exécution des agents.
- Le dimensionnement des ressources.
- La sécurité et les réseaux.
- Le déploiement et le CI/CD.
- Les environnements PoC, pilote et production.

---

## Slide 02 — Objectif de l'architecture

Nous voulons déployer une plateforme permettant aux équipes de développement d'utiliser des agents IA pour réaliser des tâches techniques dans leurs projets.

Exemples :

- Ajouter une fonctionnalité à une application.
- Corriger un bug.
- Analyser un repository.
- Refactoriser un module.
- Générer des tests.
- Réaliser une revue de code.
- Préparer une Pull Request.
- Analyser une architecture existante.
- Automatiser des tâches DevOps.

La plateforme doit être :

- Sécurisée.
- Extensible.
- Multi-tenant.
- Scalable.
- Observable.
- Gouvernée.
- Intégrable dans le SI du client.

**Décision fondamentale :** Azure héberge la plateforme et ses environnements d'exécution. GitHub Copilot fournit une expérience de développement assistée dans VS Code. Agent Harness reste le moteur central de gouvernance et d'orchestration.

---

## Slide 03 — Positionnement de GitHub Copilot

GitHub Copilot et Agent Harness sont deux composants complémentaires, mais ils n'ont pas le même rôle.

| GitHub Copilot | Agent Harness |
|---|---|
| Assistant de développement | Plateforme d'agents d'entreprise |
| Intégré à VS Code | Service centralisé sur Azure |
| Comprend le contexte du workspace | Gère le contexte autorisé des projets |
| Peut proposer et modifier du code | Orchestre des agents spécialisés |
| Peut utiliser des outils MCP | Fournit des outils et intégrations gouvernés |
| Peut aider à exécuter des tâches | Gère les workflows durables |
| Aide le développeur | Gouverne les opérations des agents |

### Notre approche

Nous utilisons GitHub Copilot comme interface d'assistance au développeur.

Agent Harness fournit les capacités d'entreprise :

- Catalogue d'agents.
- Workflow Engine.
- Agent Runtime.
- Policy Engine.
- Enterprise Integration Layer.
- Observability.
- Audit.
- FinOps.

**GitHub Copilot n'est pas une dépendance technique obligatoire du backend Agent Harness.**

---

## Slide 04 — Architecture fonctionnelle cible

```mermaid
flowchart TB
    subgraph USER["Environnement développeur"]
        DEV["Développeur"]
        VSC["VS Code"]
        COP["GitHub Copilot"]
        MCP["Agent Harness MCP Server"]
    end

    subgraph AZURE["Microsoft Azure"]
        subgraph CONTROL["Control Plane"]
            API["Agent Harness API"]
            IAM["Identity & Access"]
            REG["Agent Registry"]
            WF["Workflow Engine"]
            POLICY["Policy Engine"]
        end

        subgraph EXEC["Execution Plane"]
            RUNTIME["Agent Runtime"]
            WORKERS["Agent Workers"]
            SANDBOX["Isolated Execution Workspaces"]
        end

        subgraph DATA["Data Services"]
            PG["PostgreSQL"]
            REDIS["Managed Redis"]
            BUS["Service Bus"]
            BLOB["Blob Storage"]
        end

        subgraph SECURITY["Security & Observability"]
            KV["Key Vault"]
            MON["Azure Monitor"]
            OTEL["OpenTelemetry"]
        end

        subgraph AI["AI Services"]
            LLM["Microsoft Foundry / Approved LLMs"]
        end

        subgraph INTEGRATION["Integration Layer"]
            GIT["GitHub / GitLab Connector"]
            EXT["Enterprise Connectors"]
        end
    end

    subgraph CLIENT["Systèmes du client"]
        REPO["Source Repositories"]
        JIRA["Jira / Azure DevOps"]
        SYS["Enterprise Systems"]
    end

    DEV --> VSC
    VSC --> COP
    COP --> MCP
    MCP --> API

    API --> IAM
    API --> REG
    API --> WF
    WF --> POLICY
    WF --> BUS
    BUS --> WORKERS
    WORKERS --> RUNTIME
    RUNTIME --> SANDBOX
    RUNTIME --> LLM

    API --> PG
    WORKERS --> PG
    WORKERS --> REDIS
    WORKERS --> BLOB
    WORKERS --> KV

    WORKERS --> GIT
    WORKERS --> EXT
    GIT --> REPO
    EXT --> JIRA
    EXT --> SYS

    API --> OTEL
    WORKERS --> OTEL
    OTEL --> MON
```

L'architecture sépare le plan de contrôle, le plan d'exécution, les données, les intégrations et les services IA.

---

## Slide 05 — Deux options de déploiement Azure

### Option A — Azure Container Apps

Adaptée à un PoC, un MVP ou une plateforme dont les besoins d'exploitation Kubernetes sont limités.

Avantages :

- Infrastructure Kubernetes non gérée directement par l'équipe.
- Exécution de conteneurs.
- Scaling automatique.
- Gestion des révisions.
- Jobs déclenchés à la demande.
- Réduction de la charge opérationnelle.

Composants :

- Container Apps Environment.
- Container Apps pour l'API et le frontend.
- Container Apps Jobs pour les tâches adaptées.
- Service Bus pour les messages.
- PostgreSQL Flexible Server.
- Azure Managed Redis.

### Option B — Azure Kubernetes Service (AKS)

Adaptée à une plateforme d'entreprise nécessitant un contrôle avancé des environnements d'exécution.

Avantages :

- Pools de nœuds indépendants.
- Scaling indépendant des workers.
- Contrôle des ressources CPU et mémoire.
- Isolation des workloads.
- Contrôle des politiques réseau.
- Déploiement de composants spécialisés.
- Gestion avancée des environnements de développement isolés.

Composants :

- AKS Private Cluster.
- Node pools dédiés.
- Kubernetes namespaces.
- Workload Identity.
- Network Policies.
- Autoscaling.
- Azure Container Registry.

### Recommandation

| Critère | Container Apps | AKS |
|---|---|---|
| PoC | Excellent | Possible |
| Simplicité opérationnelle | Élevée | Plus complexe |
| Contrôle des workers | Bon | Très élevé |
| Pools spécialisés | Limité | Oui |
| Isolation avancée | À valider selon le modèle | Plus flexible |
| Contrôle réseau | Bon | Très détaillé |
| Complexité d'exploitation | Faible | Élevée |

**Notre recommandation :** démarrer avec Container Apps pour valider le produit et les workflows. Passer à AKS pour la production lorsque les exigences d'isolation, de capacité et de gouvernance des environnements d'exécution le justifient.

Cette transition doit être facilitée par les contrats d'exécution indépendants de l'infrastructure.

---

# Partie 2 — Services Azure

## Slide 06 — Catalogue des services Azure

| Domaine | Service Azure | Utilisation |
|---|---|---|
| Compute | Azure Kubernetes Service | Exécution des services et workers |
| Compute alternatif | Azure Container Apps | API, services et jobs |
| Images | Azure Container Registry | Stockage des images Docker |
| Database | Azure Database for PostgreSQL Flexible Server | Métadonnées, workflows, agents |
| Cache | Azure Managed Redis | Cache et coordination transitoire |
| Messaging | Azure Service Bus Premium | Files d'exécution et messages |
| Storage | Azure Blob Storage | Artefacts, logs et fichiers |
| Secrets | Azure Key Vault | Secrets et certificats |
| Identity | Microsoft Entra ID | Authentification et SSO |
| API Gateway | Azure API Management | Publication et protection des APIs |
| WAF | Azure Application Gateway WAF v2 | Protection des accès web |
| AI | Microsoft Foundry | Accès aux modèles IA approuvés |
| Monitoring | Azure Monitor | Monitoring infrastructure |
| APM | Application Insights | Traces et performances |
| Security | Microsoft Defender for Cloud | Posture et sécurité cloud |
| Governance | Azure Policy | Gouvernance des ressources |
| Network | Azure Virtual Network | Segmentation réseau |
| Private Access | Azure Private Link | Accès privé aux services compatibles |

Les services sont sélectionnés en fonction des exigences du client, de la région Azure, des niveaux de service attendus et des contraintes de sécurité.

---

## Slide 07 — Services Compute

### Azure Kubernetes Service

AKS héberge les composants principaux de la plateforme :

- Frontend.
- API Gateway interne.
- Agent Harness API.
- Workflow Engine.
- Agent Runtime.
- Agent Workers.
- Integration Workers.
- Sandbox Controllers.
- OpenTelemetry Collector, si nécessaire.

### Organisation des workloads

```text
AKS Cluster
│
├── system-node-pool
│   ├── Kubernetes system components
│   └── Platform agents
│
├── application-node-pool
│   ├── Frontend
│   ├── FastAPI
│   └── Control Plane
│
├── orchestration-node-pool
│   ├── Workflow Engine
│   └── Workflow Workers
│
├── agent-node-pool
│   ├── Agent Runtime
│   └── Agent Workers
│
└── sandbox-node-pool
    ├── Development Workspaces
    ├── Build Containers
    └── Test Execution
```

Les workloads de développement ne doivent pas partager sans contrôle le même niveau de confiance que les services du Control Plane.

Les environnements sandbox doivent être isolés, éphémères et soumis à des limites de ressources et de réseau.

---

## Slide 08 — Azure Database for PostgreSQL

### Rôle

PostgreSQL est la base de données relationnelle principale de la plateforme.

Elle conserve notamment :

- Tenants.
- Users et memberships.
- Agent definitions et versions.
- Workflow definitions et versions.
- Execution metadata.
- Workflow states.
- Approvals.
- Policies.
- Integration configurations.
- Audit metadata.
- Usage metering.
- Cost records.

### Configuration recommandée

- Azure Database for PostgreSQL Flexible Server.
- Private networking.
- Zone-redundant High Availability en production, lorsque disponible.
- Backups automatiques.
- Point-in-time recovery.
- Encryption at rest.
- Connexions TLS.
- Connection pooling.
- Monitoring des connexions et performances.

### Dimensionnement initial

| Environnement | Configuration indicative |
|---|---|
| PoC | 2 vCores, 8 GiB RAM |
| Pilote | 4 vCores, 16 GiB RAM |
| Production initiale | 4 à 8 vCores, 16 à 32 GiB RAM |
| Production étendue | À mesurer selon la charge |

La taille du stockage dépend du volume des exécutions, des checkpoints, des événements, de l'audit et de la politique de rétention.

Les gros fichiers et artefacts ne doivent pas être stockés directement dans PostgreSQL.

---

## Slide 09 — Azure Service Bus

### Pourquoi utiliser Service Bus ?

Les exécutions d'agents peuvent durer plusieurs minutes.

Une API HTTP ne doit pas conserver une requête ouverte pendant toute la durée d'un workflow.

Service Bus permet de découpler :

- La soumission d'une exécution.
- L'orchestration.
- Les workers.
- Les intégrations externes.

### Exemple de flux

```mermaid
sequenceDiagram
    participant UI as VS Code
    participant API as Agent Harness API
    participant DB as PostgreSQL
    participant SB as Azure Service Bus
    participant W as Agent Worker
    participant LLM as LLM Gateway

    UI->>API: POST /executions
    API->>DB: Create execution
    API->>SB: Publish execution request
    API-->>UI: execution_id

    SB->>W: Deliver message
    W->>DB: Load workflow state
    W->>LLM: Execute agent task
    LLM-->>W: Agent result
    W->>DB: Save checkpoint
    W->>SB: Publish next task
```

### Configuration

- Queues pour les commandes d'exécution.
- Topics et subscriptions pour les événements.
- Dead Letter Queues pour les messages non traitables.
- Duplicate detection lorsque pertinent.
- Sessions lorsque l'ordre des messages est requis.
- Retries bornés.
- Idempotency keys dans les opérations métier.

### Recommandation

Azure Service Bus Premium pour un environnement de production exigeant isolation, capacité prévisible et connectivité privée adaptée.

---

## Slide 10 — Azure Managed Redis

Redis est utilisé pour les données transitoires nécessitant un accès rapide.

Cas d'utilisation :

- Cache de données fréquemment utilisées.
- Rate limiting.
- Coordination de workers.
- Locks temporaires.
- Sessions temporaires.
- Cache de résultats.
- Coordination de certaines tâches.

### Attention

Redis ne doit pas devenir la seule source de vérité pour :

- Les exécutions.
- Les checkpoints durables.
- Les approbations.
- Les opérations financières.
- Les journaux d'audit.

PostgreSQL et le stockage durable restent les références.

### Dimensionnement indicatif

| Environnement | Capacité initiale |
|---|---|
| PoC | Petite instance de développement |
| Pilote | 1 à 3 GiB selon la charge |
| Production initiale | 3 à 6 GiB, à mesurer |

Le tier Balanced est un point de départ pertinent pour un usage général ; le tier doit être validé avec les besoins mémoire, throughput et haute disponibilité.

---

## Slide 11 — Azure Blob Storage

Blob Storage est destiné aux données volumineuses et aux artefacts.

Exemples :

- Rapports d'exécution.
- Fichiers générés par les agents.
- Documents de travail.
- Logs exportés.
- Rapports d'évaluation.
- Packages de preuves.
- Artefacts de build.

### Organisation logique

```text
agent-harness-storage/
│
├── tenants/
│   └── {tenant_id}/
│       ├── executions/
│       ├── artifacts/
│       ├── reports/
│       ├── evaluations/
│       └── evidence/
│
└── platform/
    ├── agent-packages/
    ├── workflow-packages/
    └── system-artifacts/
```

### Sécurité

- Private Endpoint.
- Managed Identity.
- Encryption.
- RBAC.
- Lifecycle policies.
- Versioning selon les besoins.
- Soft delete.
- Rétention contrôlée.
- Isolation des tenants.

Les chemins illustrent une organisation logique. L'autorisation ne doit jamais reposer uniquement sur la connaissance d'un nom de fichier ou d'une URL.

---

## Slide 12 — Azure Key Vault et Microsoft Entra ID

### Microsoft Entra ID

Responsable de l'identité :

- Authentification des utilisateurs.
- SSO.
- Groupes.
- App registrations.
- Workload identities.
- Intégration avec les identités d'entreprise.

### Azure Key Vault

Responsable de la gestion des secrets :

- GitHub credentials, si nécessaires.
- Certificats.
- Clés API.
- Credentials des connecteurs.
- Clés de chiffrement applicatives, selon le modèle retenu.

### Managed Identity

Les workloads Azure doivent utiliser des Managed Identities plutôt que des credentials statiques lorsque le service le permet.

Exemple :

```text
Agent Worker
    |
    | Managed Identity
    v
Microsoft Entra ID
    |
    v
Azure Key Vault
    |
    v
Credential Broker
    |
    v
Approved Enterprise Connector
```

Les secrets ne sont jamais ajoutés aux prompts, aux sorties des agents, aux traces ou aux checkpoints.

---

## Slide 13 — Azure API Management et Application Gateway

Ces deux services ne remplissent pas la même fonction.

### Azure Application Gateway WAF v2

Responsabilités :

- Entrée HTTP/HTTPS.
- TLS termination selon l'architecture.
- Routage applicatif.
- Protection WAF.
- Filtrage des requêtes web.

### Azure API Management

Responsabilités :

- Publication des APIs.
- Gestion des routes.
- Validation des tokens.
- Quotas.
- Rate limiting.
- Versionnement des APIs.
- Policies d'API.
- Observabilité des appels.

### Architecture d'entrée

```mermaid
flowchart LR
    USER["Developers / VS Code"]
    WAF["Application Gateway WAF v2"]
    APIM["Azure API Management"]
    API["Agent Harness API"]
    INT["Internal Services"]

    USER --> WAF
    WAF --> APIM
    APIM --> API
    API --> INT
```

Pour un environnement entièrement privé, les points d'entrée doivent être adaptés au modèle de réseau retenu.

Il n'est pas nécessaire de déployer les deux services systématiquement : la décision dépend des besoins de publication, de protection et de gouvernance des APIs.

---

## Slide 14 — Services IA sur Azure

Agent Harness doit utiliser une abstraction LLM.

Cette abstraction permet de connecter différents fournisseurs sans modifier le cœur du produit.

### Option Azure

Utiliser Microsoft Foundry et les modèles approuvés et disponibles dans la région du client.

### Architecture

```text
Agent Runtime
     |
     v
LLM Gateway
     |
     v
Model Router
     |
     +---- Approved Model A
     |
     +---- Approved Model B
     |
     +---- Approved Model C
```

### Responsabilités du LLM Gateway

- Authentification.
- Sélection du modèle.
- Gestion des quotas.
- Rate limiting.
- Comptabilisation des tokens.
- Calcul des coûts.
- Contrôle de la classification des données.
- Journalisation.
- Gestion des erreurs.
- Fallback autorisé.

### Point important

Le dimensionnement GPU n'est pas nécessaire si nous consommons des modèles managés à la demande.

Si le client exige l'hébergement de modèles sur une infrastructure dédiée, il faudra prévoir un dimensionnement GPU spécifique, dépendant du modèle, de sa taille, de la longueur du contexte et du débit attendu.

---

# Partie 3 — GitHub Copilot et VS Code

## Slide 15 — Comment GitHub Copilot s'intègre à Agent Harness

Le développeur reste dans VS Code.

GitHub Copilot l'assiste dans son travail et peut utiliser un serveur MCP exposant les capacités autorisées d'Agent Harness.

### Principe d'intégration

```mermaid
flowchart TB
    DEV["Developer"]
    VSC["VS Code"]
    COP["GitHub Copilot Agent"]
    MCP["Agent Harness MCP Server"]
    API["Agent Harness API"]

    subgraph AH["Agent Harness"]
        WF["Workflow Engine"]
        REG["Agent Registry"]
        POLICY["Policy Engine"]
        EXEC["Execution Service"]
    end

    DEV --> VSC
    VSC --> COP
    COP --> MCP
    MCP --> API
    API --> POLICY
    API --> REG
    API --> WF
    WF --> EXEC
```

### Exemple d'utilisation

Le développeur demande à Copilot :

> Je souhaite ajouter une fonctionnalité de téléchargement PDF dans l'application de facturation. Utilise le workflow de développement Agent Harness pour analyser le repository, proposer une conception, implémenter la fonctionnalité, exécuter les tests et préparer une Pull Request.

Copilot peut aider à construire et soumettre cette demande via les outils exposés.

Agent Harness exécute ensuite son propre workflow.

---

## Slide 16 — Quelles capacités exposer à Copilot ?

Nous pouvons exposer un ensemble de capacités MCP contrôlées.

| Outil MCP | Fonction |
|---|---|
| `agent_harness.list_agents` | Consulter les agents autorisés |
| `agent_harness.list_workflows` | Consulter les workflows |
| `agent_harness.create_execution` | Soumettre une exécution |
| `agent_harness.get_execution` | Lire le statut |
| `agent_harness.get_execution_events` | Consulter les événements |
| `agent_harness.cancel_execution` | Annuler une exécution |
| `agent_harness.get_artifacts` | Consulter les artefacts autorisés |
| `agent_harness.request_approval` | Soumettre une demande d'approbation |

Les outils exposés à Copilot doivent rester limités.

Nous ne devons pas exposer un outil générique permettant d'exécuter n'importe quelle commande sur l'infrastructure.

Les permissions sont contrôlées par Agent Harness, même si l'appel provient de Copilot.

---

## Slide 17 — Exemple de configuration MCP dans VS Code

Un fichier de configuration MCP peut être utilisé pour connecter VS Code à un serveur Agent Harness.

Exemple conceptuel :

```json
{
  "servers": {
    "agent-harness": {
      "type": "http",
      "url": "https://agent-harness.example.com/mcp"
    }
  }
}
```

Le transport, le mécanisme d'authentification et la configuration exacte doivent être adaptés au serveur MCP déployé.

### Parcours développeur

1. Installer l'extension GitHub Copilot dans VS Code.
2. Se connecter avec le compte GitHub de l'entreprise.
3. Activer les politiques Copilot approuvées par l'administrateur.
4. Configurer ou connecter le serveur MCP Agent Harness.
5. S'authentifier auprès du service.
6. Vérifier les outils disponibles.
7. Utiliser Copilot Agent pour soumettre une demande.
8. Suivre le workflow et ses résultats.

### Gouvernance

Les administrateurs doivent contrôler les serveurs MCP autorisés, les extensions, les outils et les permissions. Un serveur MCP installé n'obtient pas automatiquement le droit d'exécuter toutes les opérations.

---

## Slide 18 — Exemple concret : ajouter une fonctionnalité de facturation

Le développeur demande depuis VS Code :

> Ajoute une fonctionnalité permettant de télécharger les factures au format PDF. Respecte l'architecture existante. Analyse le repository, propose la conception, implémente le code, ajoute les tests et prépare une Pull Request. Ne fusionne pas la Pull Request.

### Workflow

```mermaid
flowchart TD
    A["Demande dans VS Code"]
    B["Copilot transmet la demande"]
    C["Agent Harness crée l'exécution"]
    D["Requirements Agent"]
    E["Architecture Agent"]
    F{"Validation humaine"}
    G["Developer Agent"]
    H["Testing Agent"]
    I{"Tests réussis"}
    J["Correction"]
    K["Security & Code Review Agents"]
    L["Git Connector"]
    M["Pull Request créée"]
    N["Revue humaine"]

    A --> B --> C --> D --> E --> F
    F -->|Oui| G --> H --> I
    F -->|Non| N
    I -->|Non| J --> G
    I -->|Oui| K --> L --> M --> N
```

Le développeur ne perd pas le contrôle du processus.

Copilot est le point d'interaction ; Agent Harness gère le workflow et ses règles.

---

# Partie 4 — Sécurité et réseau Azure

## Slide 19 — Architecture réseau cible

Nous recommandons une architecture avec réseau virtuel dédié, sous-réseaux séparés et connectivité privée.

```mermaid
flowchart TB
    INTERNET["Internet / Corporate Network"]

    subgraph VNET["Azure Virtual Network"]
        subgraph EDGE["Edge Subnet"]
            WAF["Application Gateway WAF v2"]
        end

        subgraph APP["Application Subnet"]
            APIM["API Management"]
            AKS["AKS Private Cluster"]
        end

        subgraph DATA["Private Data Subnet"]
            PG["PostgreSQL"]
            REDIS["Managed Redis"]
            SB["Service Bus"]
        end

        subgraph PRIVATE["Private Endpoints"]
            KV["Key Vault"]
            BLOB["Blob Storage"]
            ACR["Container Registry"]
            AI["Foundry Endpoint"]
        end
    end

    INTERNET --> WAF
    WAF --> APIM
    APIM --> AKS
    AKS --> PG
    AKS --> REDIS
    AKS --> SB
    AKS --> KV
    AKS --> BLOB
    AKS --> ACR
    AKS --> AI
```

Les ressources et leurs points de terminaison privés doivent être placés selon les contraintes propres à chaque service Azure.

### Principes

- Pas d'accès public direct aux bases de données.
- Accès privé aux services compatibles.
- DNS privé correctement configuré.
- Egress contrôlé.
- Segmentation des environnements.
- Firewall et règles réseau documentés.
- Connexion hybride via VPN ou ExpressRoute lorsque nécessaire.

---

## Slide 20 — Sécurité des environnements d'exécution

Les agents peuvent analyser du code, installer des dépendances, exécuter des tests et lancer des commandes.

Ces activités doivent être isolées.

### Architecture de sécurité

- Un workspace par exécution ou groupe de confiance.
- Images de base contrôlées.
- Pas de privilèges root inutiles.
- Pas de mode privileged.
- Limites CPU et mémoire.
- Limites de durée.
- Filesystem contrôlé.
- Egress réseau limité.
- Accès aux secrets via un mécanisme contrôlé.
- Nettoyage après exécution.
- Traçabilité des commandes.

### Exemple de séparation

```text
Control Plane
    |
    +---- Agent Worker
              |
              +---- Workspace Execution A
              |         |
              |         +---- Repository A
              |         +---- Tests A
              |
              +---- Workspace Execution B
                        |
                        +---- Repository B
                        +---- Tests B
```

Une séparation par namespace Kubernetes seule ne constitue pas une frontière de sécurité suffisante pour du code arbitraire non fiable.

Selon le niveau de menace, utiliser des mécanismes de sandboxing renforcés, des pools de nœuds dédiés et des contrôles réseau indépendants.

---

# Partie 5 — Dimensionnement matériel

## Slide 21 — Hypothèses de dimensionnement

Les chiffres présentés sont des hypothèses de planification, pas des garanties de capacité.

Pour construire un premier sizing, nous considérons :

| Paramètre | PoC | Pilote | Production initiale |
|---|---:|---:|---:|
| Tenants | 1 | 3 | 10 |
| Utilisateurs | 5 | 30 | 100 |
| Agents enregistrés | 10 | 30 | 50 |
| Workflows | 5 | 15 | 25 |
| Exécutions simultanées | 3 | 15 | 50 |
| Durée moyenne d'une exécution | 3 min | 5 min | 5 min |
| Workers actifs | 2–3 | 5–10 | 15–30 |

Ces valeurs servent à illustrer les ordres de grandeur.

Le nombre d'exécutions simultanées ne signifie pas que chaque exécution consomme un worker dédié pendant toute sa durée. Le dimensionnement dépend du modèle d'exécution, des appels LLM, des opérations I/O et du temps passé dans les environnements de test.

---

## Slide 22 — Dimensionnement AKS

### Configuration de départ pour un pilote évolutif

| Node Pool | Nombre initial | VM indicative | Utilisation |
|---|---:|---|---|
| System | 3 | 4 vCPU / 16 GiB | Services Kubernetes |
| Application | 3 | 4 vCPU / 16 GiB | API et frontend |
| Orchestration | 2 | 4 vCPU / 16 GiB | Workflow Engine |
| Agent Workers | 2 | 8 vCPU / 32 GiB | Agents |
| Sandbox | 0–2 | 8 vCPU / 32 GiB | Workspaces isolés |

### Configuration de production initiale

| Node Pool | Min | Max | VM indicative |
|---|---:|---:|---|
| System | 3 | 3 | 4 vCPU / 16 GiB |
| Application | 3 | 6 | 8 vCPU / 32 GiB |
| Orchestration | 2 | 5 | 8 vCPU / 32 GiB |
| Agent Workers | 3 | 10 | 8 vCPU / 32 GiB |
| Sandbox | 0 | 15 | 16 vCPU / 64 GiB |

### Recommandations

- Séparer les pools selon le type de workload.
- Utiliser des Availability Zones lorsque disponibles.
- Activer le Cluster Autoscaler.
- Utiliser HPA pour les workloads adaptés.
- Définir requests et limits.
- Réserver de la capacité pour les opérations système.
- Ne pas laisser les environnements sandbox consommer toutes les ressources du cluster.

Les VM présentées sont des profils indicatifs. Les tailles exactes doivent être choisies selon les SKU disponibles dans la région Azure et les benchmarks du workload.

---

## Slide 23 — Dimensionnement des composants applicatifs

### Ressources par composant

| Composant | Réplicas initiaux | CPU par réplique | RAM par réplique |
|---|---:|---:|---:|
| Frontend | 2 | 0.5 vCPU | 1 GiB |
| FastAPI Control Plane | 2–3 | 1–2 vCPU | 2–4 GiB |
| Workflow API | 2 | 1–2 vCPU | 2–4 GiB |
| Workflow Workers | 2–5 | 2 vCPU | 4–8 GiB |
| Agent Runtime | 2–5 | 2–4 vCPU | 4–8 GiB |
| Integration Workers | 2–4 | 1–2 vCPU | 2–4 GiB |
| Sandbox Worker | Variable | 4–8 vCPU | 8–16 GiB |

Les ressources par composant sont des points de départ. Les environnements d'exécution de code peuvent avoir des profils beaucoup plus élevés selon les langages, les dépendances et les builds.

### Mise à l'échelle

- API : CPU, mémoire, latence et débit.
- Workflow Workers : profondeur et âge des files.
- Agent Workers : concurrence, durée et consommation mémoire.
- Integration Workers : limites des systèmes externes.
- Sandbox : nombre de tâches, CPU, mémoire et durée.

La capacité doit être pilotée par la charge réelle, pas uniquement par le nombre de pods.

---

## Slide 24 — Dimensionnement des services managés

| Service | PoC | Pilote | Production initiale |
|---|---|---|---|
| PostgreSQL | 2 vCore / 8 GiB | 4 vCore / 16 GiB | 4–8 vCore / 16–32 GiB |
| Redis | Petite instance | 1–3 GiB | 3–6 GiB, selon cache |
| Service Bus | Standard pour tests | Premium à valider | Premium |
| Blob Storage | LRS si acceptable | Selon rétention | ZRS/GRS selon exigences |
| Container Registry | Standard | Standard/Premium selon réseau | Premium si Private Link requis |
| Key Vault | 1 instance | 1 instance | Architecture de disponibilité à valider |
| Application Insights | Baseline | Baseline | Capacité selon volume de télémétrie |

### Points d'attention

- Les besoins PostgreSQL dépendent du volume d'historique et des checkpoints.
- Redis dépend du taux de réutilisation du cache et de la taille des clés.
- Service Bus dépend du débit, de la taille des messages et du nombre de consommateurs.
- Blob Storage dépend de la rétention des artefacts.
- La télémétrie peut devenir un poste de coût important.

Ne pas surdimensionner les services managés avant d'avoir collecté des métriques représentatives.

---

## Slide 25 — Le dimensionnement LLM et GPU

Il faut distinguer deux modèles.

### Modèle A — Consommation de modèles managés

Nous utilisons les modèles disponibles via Microsoft Foundry ou un autre fournisseur approuvé.

Dans ce cas :

- Pas de GPU à provisionner pour l'inférence dans notre cluster.
- Coût principalement lié à la consommation.
- Quotas et limites de débit à vérifier.
- Capacité réservée à envisager si les volumes le justifient.

### Modèle B — Hébergement de modèles privés

Si le client veut héberger ses propres modèles :

- Des GPU deviennent nécessaires.
- Le choix dépend du nombre de paramètres.
- La mémoire GPU dépend aussi du contexte et de la quantification.
- Le débit dépend du nombre de requêtes concurrentes.
- Le nombre de réplicas dépend des objectifs de disponibilité.

Le sizing GPU doit faire l'objet d'une étude séparée.

**Recommandation initiale :** utiliser des modèles managés et maintenir une abstraction LLM pour préserver la flexibilité du produit.

---

# Partie 6 — CI/CD, exploitation et coûts

## Slide 26 — Architecture CI/CD sur Azure

Nous recommandons GitHub Actions ou Azure DevOps Pipelines selon les standards du client.

### Pipeline

```mermaid
flowchart TD
    A["Developer Push"]
    B["Pull Request"]
    C["Unit Tests"]
    D["Security & Dependency Scan"]
    E["Build Docker Images"]
    F["Publish to Azure Container Registry"]
    G["Deploy to Dev"]
    H["Integration Tests"]
    I["Deploy to Staging"]
    J["Approval Gate"]
    K["Deploy to Production"]
    L["Monitoring"]

    A --> B --> C --> D --> E --> F --> G
    G --> H --> I --> J --> K --> L
```

### Contrôles

- Tests automatisés.
- Lint et type checking.
- SAST.
- Dependency scanning.
- Container image scanning.
- SBOM.
- Image signing.
- Policy checks.
- Approval gates.
- Deployment verification.

### Authentification CI/CD

Utiliser OIDC / Workload Federation pour éviter les secrets statiques dans les pipelines, lorsque le fournisseur CI/CD le permet.

Les images doivent être immuables et promues entre les environnements.

---

## Slide 27 — Environnements Azure

Nous recommandons trois environnements distincts.

| Environnement | Objectif |
|---|---|
| Development | Développement et tests rapides |
| Staging | Validation technique et sécurité |
| Production | Exécution des workloads client |

### Séparation recommandée

Pour une plateforme d'entreprise, privilégier des subscriptions ou des frontières de déploiement distinctes selon les exigences de gouvernance.

Chaque environnement doit avoir :

- Son réseau.
- Ses identités.
- Ses secrets.
- Ses bases de données.
- Ses quotas.
- Ses règles de rétention.
- Ses ressources de monitoring.

Les données de production ne doivent pas être copiées vers les environnements de développement sans autorisation et traitement adaptés.

---

## Slide 28 — Monitoring et observabilité

### Azure Monitor et Application Insights

Ils permettent de suivre :

- La disponibilité des APIs.
- La latence.
- Les erreurs.
- Les performances.
- Les ressources Kubernetes.
- Les dépendances externes.

### Observabilité Agent Harness

Nous devons également mesurer les indicateurs spécifiques aux agents :

- Nombre d'exécutions.
- Durée par agent.
- Durée par workflow.
- Nombre d'itérations.
- Nombre d'appels LLM.
- Tokens consommés.
- Coût par exécution.
- Nombre d'appels aux outils.
- Taux de réussite.
- Échecs de politiques.
- Temps d'attente des files.
- Résultats des évaluations.

### Architecture

```text
Agent Runtime
    |
    v
OpenTelemetry SDK
    |
    v
OpenTelemetry Collector
    |
    v
Azure Monitor / Application Insights
    |
    v
Dashboards / Alerts / Diagnostics
```

Les traces doivent être corrélées par execution_id, workflow_id, tenant_id et trace_id.

Les prompts et les contenus sensibles ne doivent pas être collectés systématiquement.

---

## Slide 29 — Sécurité et gouvernance Azure

### Contrôles essentiels

| Domaine | Contrôle |
|---|---|
| Identity | Microsoft Entra ID |
| Workload Identity | Managed Identity |
| Secrets | Azure Key Vault |
| Network | Private Endpoints |
| Ingress | WAF et API Gateway |
| Compute | Container isolation |
| Registry | Image scanning et signature |
| Data | Encryption et tenant isolation |
| Governance | Azure Policy |
| Security Posture | Defender for Cloud |
| Audit | Logs centralisés |
| AI Governance | Modèles approuvés et politiques LLM |

### Règles non négociables

1. Aucun accès direct non contrôlé aux systèmes du client.
2. Aucun secret dans les prompts.
3. Aucun accès inter-tenant.
4. Aucun merge automatique non autorisé.
5. Aucun accès public aux bases de données.
6. Aucune exécution de code non fiable dans le Control Plane.
7. Aucune autorisation fondée uniquement sur les instructions de l'agent.
8. Toute opération sensible doit être autorisée côté plateforme.

---

## Slide 30 — Estimation des coûts : postes à analyser

Le coût Azure ne peut pas être correctement estimé sans connaître :

- La région.
- Les volumes d'exécution.
- La concurrence.
- Les modèles IA.
- Les tokens.
- La rétention.
- Les objectifs de disponibilité.
- Les exigences réseau.

### Principaux postes de coût

| Poste | Facteur de coût |
|---|---|
| AKS | VM, disques, réseau et services associés |
| PostgreSQL | vCores, stockage, HA, sauvegardes |
| Service Bus | Niveau de service et capacité |
| Managed Redis | Tier, capacité et HA |
| Blob Storage | Volume, opérations et redondance |
| Application Gateway | Capacité et trafic |
| API Management | Tier et capacité |
| Monitoring | Volume de logs et de traces |
| Foundry / LLM | Tokens et capacité de modèle |
| Network | Egress et connectivité |

### Stratégie FinOps

- Mesurer le coût par exécution.
- Mesurer le coût par agent.
- Attribuer les coûts aux tenants et projets.
- Contrôler les quotas.
- Limiter les boucles d'agents.
- Utiliser le cache lorsque pertinent.
- Réduire les logs inutiles.
- Ajuster les workers à la demande.

Une estimation financière détaillée devra être réalisée avec Azure Pricing Calculator après validation du sizing.

---

# Partie 7 — Plan de mise en œuvre

## Slide 31 — Roadmap de déploiement Azure

### Phase 1 — Foundation

- Azure Subscription.
- Resource Groups.
- Networking.
- Microsoft Entra ID.
- Key Vault.
- Azure Container Registry.
- CI/CD.
- Infrastructure as Code.

### Phase 2 — Core Platform

- PostgreSQL.
- Redis.
- Service Bus.
- Blob Storage.
- Agent Harness API.
- Workflow Engine.
- Agent Runtime.

### Phase 3 — AI & Integration

- LLM Gateway.
- Foundry model deployment.
- GitHub Connector.
- MCP Server.
- Integration Layer.
- Credential Broker.

### Phase 4 — Developer Experience

- VS Code configuration.
- GitHub Copilot integration.
- Agent catalog.
- Workflow invocation.
- Execution tracking.

### Phase 5 — Production Readiness

- Security validation.
- Performance tests.
- Resilience tests.
- Backup and recovery.
- Monitoring.
- Alerting.
- Cost governance.

---

## Slide 32 — Responsabilités des équipes

| Équipe | Responsabilité |
|---|---|
| Client Cloud Team | Subscription, réseau, ressources Azure |
| Client Security Team | IAM, politiques, sécurité |
| Client DevOps Team | CI/CD, repositories, pipelines |
| Application Team | Accès et compréhension des applications |
| Agent Harness Team | Plateforme, agents, orchestration |
| AI Team | Modèles, quotas, LLM governance |
| Architecture Team | Architecture cible et intégration |
| Operations Team | Monitoring, support, incidents |

La responsabilité des ressources Azure et celle de la plateforme doivent être clairement séparées.

---

## Slide 33 — Informations nécessaires auprès du client

Avant le déploiement, nous devons obtenir :

### Azure

- Tenant ID.
- Subscription(s).
- Région cible.
- Landing Zone existante.
- Convention de nommage.
- Tags et policies.
- Quotas disponibles.

### Réseau

- Architecture VNet.
- Subnets.
- DNS.
- Firewall.
- Private DNS Zones.
- VPN ou ExpressRoute.
- Restrictions de sortie Internet.

### Sécurité

- Microsoft Entra ID.
- Modèle RBAC.
- Managed Identity.
- Key Vault.
- Exigences de chiffrement.
- Exigences de résidence.

### GitHub

- GitHub Enterprise ou organisation.
- Repositories concernés.
- Copilot Business ou Enterprise.
- Politiques Copilot.
- Autorisations MCP.
- GitHub Actions ou autre CI/CD.

### IA

- Modèles autorisés.
- Région et capacité.
- Quotas.
- Restrictions de traitement des données.
- Besoin éventuel de modèles privés.

---

## Slide 34 — Architecture cible recommandée

Pour une première production d'entreprise, nous recommandons :

| Couche | Choix |
|---|---|
| Frontend | React + TypeScript |
| API | FastAPI |
| Compute | AKS Private Cluster |
| Orchestration | Workflow Engine + Agent Runtime |
| Agent Framework | LangGraph via adapter |
| Database | PostgreSQL Flexible Server |
| Messaging | Azure Service Bus Premium |
| Cache | Azure Managed Redis |
| Object Storage | Azure Blob Storage |
| Secrets | Azure Key Vault |
| Identity | Microsoft Entra ID |
| Container Registry | Azure Container Registry |
| API Gateway | Azure API Management selon besoin |
| Web Protection | Application Gateway WAF v2 selon exposition |
| AI | Microsoft Foundry / approved providers |
| Monitoring | Azure Monitor + Application Insights |
| Tracing | OpenTelemetry |
| Developer Experience | VS Code + GitHub Copilot |
| Integration | Agent Harness Enterprise Integration Layer |

Cette architecture constitue une cible de référence, pas une liste de ressources à provisionner systématiquement dès le premier jour.

---

## Slide 35 — Conclusion

### Une plateforme d'agents IA intégrée à l'écosystème Microsoft Azure

Agent Harness peut être déployé sur Azure pour fournir une infrastructure centralisée permettant :

- De concevoir et gérer des agents.
- D'orchestrer des workflows.
- D'exécuter du code dans des environnements isolés.
- D'intégrer GitHub et les systèmes d'entreprise.
- De contrôler les permissions.
- D'utiliser les modèles IA approuvés.
- De suivre les exécutions.
- De mesurer les coûts.
- De garantir la traçabilité.

GitHub Copilot permet aux développeurs d'interagir naturellement avec l'IA dans VS Code.

Agent Harness apporte la gouvernance et l'industrialisation nécessaires pour passer d'une utilisation individuelle des assistants IA à une plateforme d'agents d'entreprise.

**Notre objectif : permettre aux équipes de développement d'accélérer leurs livraisons sans compromettre la sécurité, la qualité et la gouvernance de l'entreprise.**
