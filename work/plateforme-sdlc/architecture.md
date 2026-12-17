# Architecture applicative — Plateforme agentique SDLC & BI

**Client :** Compagnie d’assurance  
**Date :** 2026-12-17  
**Statut :** Proposition cible (v1)  
**Périmètre :** Architecture applicative de la plateforme d’assistance agentique intégrée à l’écosystème Microsoft Azure

---

## 1. Objectif

Définir l’architecture applicative d’une plateforme d’IA agentique permettant :
- d’assister les **équipes IT** sur tout le cycle de vie des applications (analyse, conception, développement, test, déploiement, exploitation, documentation) ;
- d’assister les **équipes métiers et data** sur les usages BI (exploration des données, requêtes, rapports, explication des KPI) ;
- de s’intégrer de manière sécurisée au **patrimoine applicatif interne** et à l’environnement **Microsoft Azure** de la compagnie.

## 2. Périmètre applicatif

### Inclus
- Portail web et intégration Microsoft Teams
- Orchestration d’agents IA et catalogue d’outils
- Connecteurs aux systèmes SDLC, documentation et BI
- Base de connaissances (RAG) sur code/docs/données référentielles
- Gestion des sessions, prompts, actions, traçabilité et feedback
- Contrôles de sécurité applicative (RBAC, audit, garde-fous)

### Hors périmètre (cette version)
- Détail du dimensionnement infrastructure (sizing)
- Implémentation détaillée des pipelines data/ETL existants
- Refonte des applications métier du patrimoine
- Choix contractuel/licences Microsoft

## 3. Principes d’architecture

1. **Intégration Azure-first** : s’appuyer sur les services Microsoft déjà présents (Entra ID, Azure OpenAI, Azure DevOps/GitHub, Power BI/Fabric, Monitor).
2. **Agentique orchestrée** : des agents spécialisés avec outils explicites, plutôt qu’un chatbot monolithique.
3. **RAG avant génération** : ancrer les réponses sur les sources internes autorisées (code, docs, référentiels BI).
4. **Sécurité by design** : identité, RBAC, cloisonnement des données, journalisation et validation humaine.
5. **Actions contrôlées** : séparation claire entre réponse informative et action exécutée sur un système cible.
6. **Extensibilité** : ajout d’agents/connecteurs sans refonte du cœur de plateforme.
7. **Observabilité** : traçabilité des échanges, coûts, latence, qualité des réponses et usage.
8. **Humain dans la boucle** : validation obligatoire pour les actions à impact (déploiement, modification de données, ticketing sensible).

## 4. Vue d’ensemble applicative

```mermaid
%%{init: {
  "theme": "base",
  "themeVariables": {
    "fontFamily": "Inter, Segoe UI, Arial, sans-serif",
    "fontSize": "14px",
    "primaryTextColor": "#1F2937",
    "lineColor": "#64748B",
    "tertiaryColor": "#F8FAFC"
  }
}}%%
flowchart TB
    classDef channel fill:#E0F2FE,stroke:#0284C7,stroke-width:1.5px,color:#0F172A;
    classDef api fill:#DBEAFE,stroke:#2563EB,stroke-width:1.5px,color:#0F172A;
    classDef core fill:#EDE9FE,stroke:#7C3AED,stroke-width:1.5px,color:#0F172A;
    classDef agent fill:#DCFCE7,stroke:#16A34A,stroke-width:1.5px,color:#0F172A;
    classDef tool fill:#FEF3C7,stroke:#D97706,stroke-width:1.5px,color:#0F172A;
    classDef data fill:#FCE7F3,stroke:#DB2777,stroke-width:1.5px,color:#0F172A;
    classDef source fill:#F1F5F9,stroke:#475569,stroke-width:1.5px,color:#0F172A;

    subgraph U["Canaux utilisateurs"]
        direction LR
        TW["Portail Web<br/>SPA"]
        TM["Microsoft Teams<br/>App"]
        TI["Extension IDE<br/>Plugin DevOps"]
    end

    subgraph P["Accès & API"]
        direction LR
        APIGW["API Gateway<br/>Azure API Management"]
        AUTH["SSO / RBAC<br/>Microsoft Entra ID"]
        BFF["API applicative<br/>BFF / Backend"]
    end

    subgraph O["Orchestration IA"]
        direction TB
        ORCH["Orchestrateur d'agents"]
        ROUTER["Routeur d'intention<br/>& politiques"]
        subgraph O2["Services de contrôle"]
            direction LR
            PROMPT["Prompts<br/>& politiques"]
            MEM["Mémoire<br/>de session"]
            GUARD["Garde-fous<br/>& validation humaine"]
        end
    end

    subgraph A["Agents spécialisés"]
        direction LR
        ADEV["Agent Dev<br/>Code & doc technique"]
        AQA["Agent QA / Test<br/>Qualité & tests"]
        AOPS["Agent DevOps<br/>Support & exploitation"]
        ABI["Agent BI<br/>Data & KPI"]
        AKB["Agent Connaissance<br/>Recherche interne"]
    end

    subgraph T["Couche intégration & connecteurs"]
        direction LR
        TDEV["Connecteurs SDLC<br/>Repos · PR · Tickets · Pipelines"]
        TBI["Connecteurs BI<br/>Requêtes · Métadonnées · Rapports"]
        TDOC["Connecteurs documentation<br/>Recherche · Indexation"]
        TRUN["Runner d'actions<br/>Jobs asynchrones / validations"]
    end

    subgraph D["Données applicatives"]
        direction LR
        RAG["Service RAG<br/>Retrieval & grounding"]
        VDB[("Azure AI Search<br/>Index vectoriel / hybride")]
        META[("Base config<br/>& métadonnées")]
        HIST[("Sessions, traces<br/>& audit")]
        CACHE[("Cache<br/>Redis")]
    end

    subgraph S["Systèmes sources Microsoft / internes"]
        direction LR
        ADO["Azure DevOps<br/>GitHub"]
        SRC["Repos code<br/>& documentation"]
        PBI["Power BI<br/>Microsoft Fabric"]
        DWH["SQL / Synapse<br/>Data Lake"]
        SP["SharePoint<br/>Wiki / Confluence"]
        M365["Microsoft 365"]
        OBS["Azure Monitor<br/>Application Insights"]
    end

    TW --> APIGW
    TM --> APIGW
    TI --> APIGW
    APIGW --> AUTH --> BFF
    BFF --> ORCH

    ORCH --> ROUTER
    ORCH --> PROMPT
    ORCH --> MEM
    ORCH --> GUARD

    ROUTER --> ADEV
    ROUTER --> AQA
    ROUTER --> AOPS
    ROUTER --> ABI
    ROUTER --> AKB

    ADEV --> TDEV
    AQA --> TDEV
    AOPS --> TDEV
    ABI --> TBI
    AKB --> TDOC

    TDEV --> TRUN
    TBI --> TRUN
    TDOC --> RAG
    TDEV --> RAG
    TBI --> RAG

    RAG --> VDB
    RAG --> CACHE
    BFF --> META
    BFF --> HIST
    ORCH -. "journalisation / audit" .-> HIST

    TDEV --> ADO
    TDEV --> SRC
    TBI --> PBI
    TBI --> DWH
    TDOC --> SP
    TDOC --> M365
    TRUN -. "télémétrie" .-> OBS

    class TW,TM,TI channel;
    class APIGW,AUTH,BFF api;
    class ORCH,ROUTER,PROMPT,MEM,GUARD core;
    class ADEV,AQA,AOPS,ABI,AKB agent;
    class TDEV,TBI,TDOC,TRUN tool;
    class RAG,VDB,META,HIST,CACHE data;
    class ADO,SRC,PBI,DWH,SP,M365,OBS source;
```

## 5. Composants applicatifs

### 5.1 Canaux utilisateurs

| Composant | Rôle | Utilisateurs principaux |
|---|---|---|
| **Portail web SPA** | Interface riche pour conversations, historique, tableaux de bord, administration, feedback | IT, Data, Métiers |
| **App Microsoft Teams** | Point d’entrée quotidien, questions rapides, notifications, validation d’actions | Métiers, IT, Support |
| **Extension IDE / DevOps** | Assistance contextuelle dans l’IDE ou dans les PR/pipelines (phase ultérieure) | Développeurs, DevOps |

### 5.2 Couche API & accès

| Composant | Responsabilité |
|---|---|
| **API Gateway / APIM** | Point d’entrée unique, routage, quotas, throttling, politiques de sécurité, exposition contrôlée des API |
| **BFF / API applicative** | API orientée cas d’usage (chat, sessions, agents, actions, feedback, administration), agrégation des services |
| **AuthN/AuthZ (Entra ID)** | Authentification SSO, récupération des groupes/rôles, propagation d’identité, contrôle d’accès par ressource |

### 5.3 Couche orchestration IA

| Composant | Responsabilité |
|---|---|
| **Orchestrateur d’agents** | Pilote le cycle de traitement : compréhension, sélection d’agent, appels outils, synthèse, réponse |
| **Routeur d’intention/politique** | Détermine l’agent/outil adapté selon intention, rôle utilisateur, contexte et sensibilité |
| **Gestion des prompts & politiques** | Templates de prompts, instructions système, politiques par agent, versioning des prompts |
| **Service mémoire/session** | Contexte conversationnel, état de tâche, références aux sources consultées |
| **Garde-fous** | Filtrage entrée/sortie, règles PII, limites d’actions, validation humaine, redaction des données sensibles |

### 5.4 Agents spécialisés

| Agent | Mission | Exemples d’actions |
|---|---|---|
| **Agent Dev** | Comprendre et modifier du code | Expliquer du code legacy, proposer patch, générer doc technique |
| **Agent QA/Test** | Améliorer la qualité | Générer tests unitaires/intégration, cas de test, analyse de couverture |
| **Agent DevOps/Support** | Aider à l’exploitation | Diagnostiquer incident, analyser logs, proposer correctif, assister pipeline |
| **Agent BI** | Aider à l’analyse de données | Générer SQL/DAX/KQL, expliquer KPI, préparer synthèse de rapport |
| **Agent Connaissance** | Retrouver l’information interne | Rechercher normes, procédures, architecture, décisions, runbooks |

> Les agents partagent le même socle d’orchestration mais disposent de prompts, outils et permissions spécifiques.

### 5.5 Outils & connecteurs

| Domaine | Outils (exemples) | Mode |
|---|---|---|
| **SDLC** | Lire repo, chercher code, créer branche, proposer PR, lire ticket, créer ticket, lire pipeline | Lecture par défaut ; écriture avec contrôle |
| **BI** | Découvrir dataset, lire schéma, exécuter requête en lecture, récupérer définition KPI, lister rapports | Lecture seule en MVP |
| **Documentation** | Recherche documentaire, récupération de passage, citation de source | Lecture |
| **Actions transverses** | Création de résumé, export, notification Teams, ouverture de demande | Selon politique |

### 5.6 Services de données applicatives

| Composant | Contenu | Technologie cible (Azure) |
|---|---|---|
| **Index de recherche/RAG** | Chunks de code, docs, procédures, métadonnées BI indexés | Azure AI Search |
| **Base métadonnées & config** | Agents, connecteurs, permissions, catalogues de sources, paramètres | Azure SQL / Cosmos DB |
| **Base sessions & audit** | Sessions, messages, actions, sources citées, feedback, traces | Azure SQL / Cosmos DB + Log Analytics |
| **Stockage documents** | Documents source ingérés, artefacts générés | Azure Storage / SharePoint source |
| **Cache** | Réponses intermédiaires, résultats de recherche, quotas | Azure Cache for Redis |

## 6. Modèle applicatif des agents

### 6.1 Définition d’un agent

Chaque agent est défini par une configuration versionnée :

```yaml
id: agent-dev
nom: Agent Dev
objectif: Assister les développeurs sur le code et la documentation technique
model_profile: gpt-4o-standard
instructions: >
  Répondre en s'appuyant sur les sources internes autorisées.
  Citer les fichiers/sources utilisés. Ne pas exécuter d'action destructive.
outils_autorises:
  - repo.search
  - repo.read_file
  - ado.get_work_item
  - ado.create_pull_request_draft
sources_autorisees:
  - azure-devops/*
  - github/*
  - sharepoint/architecture/*
politiques:
  ecriture: validation_humaine
  donnees_sensibles: masquer
  journalisation: complete
```

### 6.2 Typologie d’actions

| Type | Exemple | Contrôle |
|---|---|---|
| **Lecture** | Rechercher code, lire un KPI, consulter un ticket | Autorisé selon RBAC |
| **Proposition** | Générer patch, brouillon de PR, requête SQL | Sans effet de bord |
| **Action assistée** | Créer brouillon PR/ticket, envoyer notification | Validation utilisateur |
| **Action contrôlée** | Déclencher pipeline, modifier ressource | Validation + rôle autorisé + audit |

## 7. Flux applicatifs clés

### 7.1 Flux SDLC — assistance au développement

```mermaid
%%{init: {"theme":"base","themeVariables":{"fontFamily":"Inter, Segoe UI, Arial","primaryColor":"#EEF2FF","primaryTextColor":"#1F2937","primaryBorderColor":"#6366F1","lineColor":"#64748B","secondaryColor":"#F8FAFC","tertiaryColor":"#FFFFFF"}}}%%
sequenceDiagram
    autonumber
    actor Dev as Développeur
    participant UI as Teams / Portail
    participant API as API applicative
    participant OR as Orchestrateur
    participant AG as Agent Dev
    participant RAG as RAG / Azure AI Search
    participant ADO as Azure DevOps / GitHub
    participant LLM as Azure OpenAI

    rect rgba(224,242,254,0.45)
    Note over Dev,API: Demande utilisateur
    Dev->>UI: « Explique le module sinistre et propose des tests »
    UI->>API: Requête + identité Entra ID
    API->>OR: Créer session / transmettre contexte
    end

    rect rgba(237,233,254,0.45)
    Note over OR,RAG: Routage et récupération de contexte
    OR->>AG: Router vers Agent Dev
    AG->>RAG: Recherche code / docs pertinents
    RAG-->>AG: Extraits + sources autorisées
    AG->>ADO: Lire fichiers / tickets liés (si autorisé)
    ADO-->>AG: Code / métadonnées
    end

    rect rgba(220,252,231,0.45)
    Note over AG,LLM: Génération de la réponse
    AG->>LLM: Prompt + contexte + instructions
    LLM-->>AG: Analyse + proposition de tests
    AG-->>OR: Réponse structurée + sources + actions possibles
    OR-->>API: Réponse validée par garde-fous
    API-->>UI: Afficher réponse, sources et action « Créer brouillon PR »
    end

    rect rgba(254,243,199,0.45)
    Note over Dev,ADO: Action assistée (validation humaine)
    Dev->>UI: Valider la création du brouillon
    UI->>API: Demande d'action assistée
    API->>ADO: Créer brouillon PR / ticket
    ADO-->>UI: Confirmation + lien
    end
```

### 7.2 Flux BI — requête en langage naturel

```mermaid
%%{init: {"theme":"base","themeVariables":{"fontFamily":"Inter, Segoe UI, Arial","primaryColor":"#ECFDF5","primaryTextColor":"#1F2937","primaryBorderColor":"#10B981","lineColor":"#64748B","secondaryColor":"#F8FAFC","tertiaryColor":"#FFFFFF"}}}%%
sequenceDiagram
    autonumber
    actor Met as Utilisateur métier
    participant UI as Teams / Portail
    participant API as API applicative
    participant OR as Orchestrateur
    participant AG as Agent BI
    participant CAT as Catalogue BI / Purview
    participant DWH as Source BI (Fabric / SQL)
    participant LLM as Azure OpenAI

    rect rgba(224,242,254,0.45)
    Note over Met,API: Demande en langage naturel
    Met->>UI: « Taux de sinistralité auto par région sur 12 mois »
    UI->>API: Requête + identité
    API->>OR: Contexte utilisateur / rôle
    end

    rect rgba(237,233,254,0.45)
    Note over OR,CAT: Résolution sémantique & droits
    OR->>AG: Router vers Agent BI
    AG->>CAT: Résoudre KPI / datasets autorisés
    CAT-->>AG: Définitions, tables, règles d'accès
    end

    rect rgba(220,252,231,0.45)
    Note over AG,DWH: Génération et exécution contrôlée
    AG->>LLM: Générer requête (SQL / DAX) + plan
    LLM-->>AG: Requête proposée
    AG->>DWH: Exécuter requête en lecture (bornée)
    DWH-->>AG: Résultats
    end

    rect rgba(254,243,199,0.45)
    Note over AG,UI: Restitution explicable
    AG->>LLM: Synthèse métier + anomalies
    LLM-->>AG: Réponse explicative
    AG-->>UI: Résultat + définition KPI + sources + requête générée
    end
```

## 8. Modèle de données applicatif (conceptuel)

| Entité | Description | Champs clés (exemples) |
|---|---|---|
| **Utilisateur** | Utilisateur authentifié Entra ID | id, nom, email, rôles, groupes |
| **Conversation** | Fil d’échanges utilisateur/plateforme | id, utilisateur_id, canal, date_creation, statut |
| **Message** | Message utilisateur ou assistant | id, conversation_id, rôle, contenu, horodatage, sources |
| **Tâche agentique** | Exécution d’un agent sur une demande | id, agent_id, intention, statut, latence, coût |
| **Action** | Action proposée/exécutée | id, type, outil, paramètres, statut, validateur |
| **Source** | Référence citée dans une réponse | id, type, uri, extrait, score, droits |
| **Document indexé** | Élément ingéré dans le RAG | id, source_system, chemin, version, hash, date_indexation |
| **Feedback** | Retour utilisateur | id, message_id, note, commentaire, motif |
| **Configuration agent** | Paramétrage versionné d’un agent | id, version, prompts, outils, politiques |

## 9. Intégrations applicatives

| Système | Usage | Mode d’intégration | Priorité MVP |
|---|---|---|---|
| **Microsoft Entra ID** | SSO, groupes, RBAC | OIDC / Microsoft Graph | Haute |
| **Azure DevOps / GitHub** | Repos, PR, work items, pipelines | REST API / webhooks | Haute |
| **SharePoint / Wiki interne** | Documentation, procédures, normes | Microsoft Graph / connecteur indexation | Haute |
| **Power BI / Fabric** | Rapports, datasets, semantic models | API Power BI / Fabric / XMLA (lecture) | Haute |
| **Azure SQL / Synapse / Lake** | Requêtes analytiques contrôlées | Connecteurs SQL en lecture, accès via identité | Moyenne |
| **Microsoft Teams** | Canal conversationnel et notifications | Bot/Teams App | Moyenne |
| **Azure Monitor / App Insights** | Logs, traces, métriques, alertes | SDK / export logs | Haute |
| **Microsoft Purview** | Catalogue, lineage, classification | API Purview | Phase 2 (ou MVP léger) |

## 10. Sécurité applicative

### 10.1 Contrôles

- **Authentification** : SSO obligatoire via Microsoft Entra ID.
- **Autorisation** : RBAC basé sur rôles applicatifs et groupes Entra (ex. `dev`, `ops`, `bi-reader`, `metier-sinistres`, `admin`).
- **Filtrage documentaire** : un utilisateur ne récupère que les documents/chunks autorisés (security trimming au niveau index/RAG).
- **Isolation des environnements** : séparation Dev / Recette / Prod, clés et secrets dans Key Vault.
- **Protection des secrets** : aucun secret dans les prompts/logs ; utilisation d’identités managées.
- **Journalisation** : traçabilité des requêtes, sources consultées, actions proposées/exécutées, identité de l’appelant.
- **Protection données sensibles** : règles de détection/masquage PII (NIR, numéro contrat, etc.) avant envoi au modèle si nécessaire.
- **Validation humaine** : obligatoire pour actions à effet de bord.

### 10.2 Matrice d’actions (exemple)

| Action | Dev | Ops | Métier | Admin |
|---|---:|---:|---:|---:|
| Poser une question SDLC | Oui | Oui | Non | Oui |
| Lire code source autorisé | Oui | Oui | Non | Oui |
| Créer brouillon PR | Oui | Limité | Non | Oui |
| Déclencher pipeline | Non | Oui (validé) | Non | Oui |
| Question BI sur données autorisées | Limité | Non | Oui | Oui |
| Exporter résultat BI | Non | Non | Oui (selon politique) | Oui |
| Administrer agents/connecteurs | Non | Non | Non | Oui |

## 11. Cartographie Azure (cible)

| Besoin applicatif | Service Azure / Microsoft recommandé |
|---|---|
| Portail web | Azure App Service / Azure Static Web Apps |
| API & orchestration | Azure App Service / AKS / Azure Container Apps |
| Gateway API | Azure API Management |
| Identité | Microsoft Entra ID |
| LLM & embeddings | Azure OpenAI (ou modèles Azure AI Foundry) |
| Orchestration agentique | SDK applicatif (Semantic Kernel / LangGraph / framework interne) |
| Recherche RAG | Azure AI Search |
| Stockage fichiers | Azure Blob Storage |
| Base config/métadonnées | Azure SQL Database ou Cosmos DB |
| Cache | Azure Cache for Redis |
| Secrets | Azure Key Vault |
| Observabilité | Azure Monitor, Application Insights, Log Analytics |
| BI | Power BI, Microsoft Fabric, Synapse, Azure SQL |
| Gouvernance data | Microsoft Purview |
| Intégration messagerie/collab | Microsoft Teams, Microsoft Graph |

> Le choix App Service vs Container Apps vs AKS dépendra des standards internes de la compagnie (préférence : Container Apps/App Service pour le MVP).

## 12. Exigences non fonctionnelles

| Catégorie | Exigence cible |
|---|---|
| **Performance** | Réponse chat < 10 s pour requêtes simples ; traitements longs en asynchrone |
| **Disponibilité** | Cible MVP : heures ouvrées ; cible industrielle : haute disponibilité selon criticité |
| **Scalabilité** | Montée en charge horizontale des API/workers ; indexation asynchrone |
| **Traçabilité** | 100 % des actions et appels outils journalisés |
| **Qualité** | Réponses avec sources ; taux de feedback négatif suivi par cas d’usage |
| **Maintenabilité** | Agents/configurations versionnés, connecteurs modulaires, CI/CD |
| **Coût** | Suivi consommation tokens/requêtes par équipe et par cas d’usage |

## 13. Découpage de livraison applicative

### MVP (prioritaire)
- Portail web + API applicative + SSO Entra ID
- Orchestrateur + 2 agents : **Agent Dev** et **Agent BI**
- RAG sur 2–3 sources (repos sélectionnés, documentation, catalogue BI)
- Connecteurs lecture : Azure DevOps/GitHub, SharePoint, Power BI/Fabric
- Journalisation, feedback, dashboard d’usage basique

### Vague 2
- Agent QA/Test et Agent DevOps/Support
- Intégration Teams
- Actions assistées (brouillon PR, ticket, notification)
- Gouvernance Purview renforcée

### Vague 3
- Automatisations contrôlées (workflows)
- Extension multi-applications patrimoine
- Optimisation coûts/qualité (évaluation continue, routing modèles)

## 14. Hypothèses et points à valider

- Le client dispose d’Azure OpenAI (ou l’autorisera) dans son tenant.
- Les sources prioritaires MVP sont identifiables (repos, docs, datasets BI).
- Les droits d’accès aux données BI sont déjà structurés (ou à formaliser).
- Azure DevOps ou GitHub est le standard SDLC (à confirmer).
- Power BI/Fabric est le socle BI cible (à confirmer).
- Les actions en écriture seront limitées au mode assisté en MVP.
- Les contraintes de données sensibles (PII assurance) imposent un filtrage/masking.

## 15. Décisions d’architecture à acter

1. **Canal MVP** : portail web uniquement, ou portail + Teams ?
2. **Moteur d’orchestration** : Semantic Kernel, LangGraph, ou service maison léger ?
3. **Stockage applicatif** : Azure SQL (relationnel) vs Cosmos DB (document) pour sessions/config.
4. **Stratégie RAG code** : indexation par fichier/module + métadonnées repo/branche.
5. **Stratégie BI** : requête directe sur sources en lecture vs couche sémantique certifiée uniquement.
6. **Niveau d’automatisation** : conseil uniquement vs actions assistées en MVP.
