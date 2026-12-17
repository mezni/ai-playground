# Présentation (v2) — Plateforme agentique d’assistance au développement logiciel et à la BI

**Client :** Compagnie d’assurance  
**Date :** 2026-12-17  
**Objet :** Proposition de mise en place d’une plateforme d’IA agentique intégrée à l’écosystème Microsoft Azure — architecture et intégration

---

## Slide 1 — Page de titre

**Titre :** Plateforme agentique d’assistance au développement logiciel et à la Business Intelligence  
**Sous-titre :** Accélérer la livraison IT, fiabiliser les applications et démocratiser l’accès à la donnée  
**Présenté par :** [Nom / Équipe]  
**Date :** [Date]

**Message clé :** Une plateforme d’assistants IA spécialisés, intégrée à Azure, pour accompagner les équipes IT et métiers sur tout le cycle de vie applicatif et BI.

---

## Slide 2 — Contexte

- Patrimoine applicatif important, développé et maintenu en interne
- Environnement technologique structuré autour de **Microsoft Azure**
- Besoin d’accélérer les cycles de livraison tout en maîtrisant qualité, sécurité et coûts
- Forte demande des équipes métiers pour un accès plus rapide et autonome aux insights BI
- Secteur assurance : exigences élevées en matière de **sécurité, conformité, traçabilité et protection des données (PII)**

**Message clé :** Le contexte est favorable à une solution IA intégrée, sécurisée et orientée valeur métier.

---

## Slide 3 — Enjeux

| IT / SDLC | Métiers / BI |
|---|---|
| Charge de maintenance et dette technique | Délais pour obtenir analyses et rapports |
| Applications legacy peu documentées | Dépendance aux équipes data pour requêtes courantes |
| Délais de développement et de mise en production | Difficulté à explorer les données en langage naturel |
| Transfert de connaissance dépendant d’experts clés | Besoin de fiabiliser la définition des KPI |

**Message clé :** Les équipes ont besoin d’assistants fiables intégrés à leurs outils, pas d’un chatbot isolé.

---

## Slide 4 — Vision et objectifs

**Vision :** Mettre en place une plateforme d’IA agentique intégrée à Microsoft Azure, qui assiste les équipes IT et métiers sur tout le cycle de vie des applications et des solutions BI.

### Objectifs
1. **Accélérer le développement** (code, tests, documentation, revue)
2. **Réduire le temps de maintenance** (compréhension legacy, diagnostic, correctifs)
3. **Démocratiser la BI** (langage naturel, requêtes, explication des KPI)
4. **Capitaliser la connaissance** (code, procédures, référentiels BI)
5. **Garantir la confiance** (RBAC, audit, validation humaine, données dans le tenant)

---

## Slide 5 — Cas d’usage prioritaires

### SDLC (IT)
- Expliquer un module legacy et ses dépendances
- Générer tests unitaires / cas de test
- Assister la revue de code et la documentation
- Diagnostiquer un incident à partir des logs et tickets
- Préparer un brouillon de PR / ticket (action assistée)

### BI (Métiers / Data)
- Poser une question en langage naturel sur un KPI
- Générer une requête SQL/DAX contrôlée
- Expliquer la définition et l’origine d’un indicateur
- Produire une synthèse de tendances/anomalies
- Retrouver un rapport Power BI / dataset certifié

---

## Slide 6 — Architecture applicative (vue cible)

```mermaid
%%{init: {"theme":"base","themeVariables":{"fontFamily":"Inter, Segoe UI, Arial","fontSize":"14px","primaryTextColor":"#1F2937","lineColor":"#64748B"}}}%%
flowchart TB
    classDef channel fill:#E0F2FE,stroke:#0284C7,stroke-width:1.5px;
    classDef api fill:#DBEAFE,stroke:#2563EB,stroke-width:1.5px;
    classDef core fill:#EDE9FE,stroke:#7C3AED,stroke-width:1.5px;
    classDef agent fill:#DCFCE7,stroke:#16A34A,stroke-width:1.5px;
    classDef integ fill:#FEF3C7,stroke:#D97706,stroke-width:1.5px;
    classDef data fill:#FCE7F3,stroke:#DB2777,stroke-width:1.5px;
    classDef src fill:#F1F5F9,stroke:#475569,stroke-width:1.5px;

    subgraph U["Canaux utilisateurs"]
        TW["Portail Web"]
        TM["Microsoft Teams"]
        TI["IDE (VS Code / JetBrains)"]
    end

    subgraph P["Accès & API"]
        APIM["Azure API Management"]
        AUTH["Entra ID (SSO / RBAC)"]
        API["API applicative / BFF"]
    end

    subgraph O["Orchestration IA"]
        ORCH["Orchestrateur d'agents"]
        GUARD["Garde-fous & validation humaine"]
    end

    subgraph A["Agents spécialisés"]
        ADEV["Agent Dev"]
        AQA["Agent QA/Test"]
        AOPS["Agent DevOps/Support"]
        ABI["Agent BI"]
        AKB["Agent Connaissance"]
    end

    subgraph I["Couche d'intégration & connecteurs"]
        CDEV["Connecteur SDLC<br/>Repos · PR · Tickets · Pipelines"]
        CBI["Connecteur BI<br/>Datasets · Requêtes · KPI"]
        CDOC["Connecteur Connaissance<br/>Indexation · Recherche"]
        CRUN["Runner d'actions<br/>Jobs asynchrones / validations"]
    end

    subgraph D["Données & connaissances"]
        RAG["Service RAG"]
        AIS["Azure AI Search"]
        STORE["Sessions / Audit / Config"]
    end

    subgraph S["Sources Microsoft / internes"]
        ADO["Azure DevOps / GitHub"]
        DOCS["SharePoint / Wiki / Docs"]
        PBI["Power BI / Fabric / SQL"]
        M365["M365 / Azure Monitor"]
    end

    TW --> APIM
    TM --> APIM
    TI --> APIM
    APIM --> AUTH --> API --> ORCH
    ORCH --> GUARD
    ORCH --> ADEV & AQA & AOPS & ABI & AKB

    ADEV --> CDEV
    AQA --> CDEV
    AOPS --> CDEV
    ABI --> CBI
    AKB --> CDOC

    CDEV --> CRUN
    CBI --> CRUN
    CDEV --> RAG
    CBI --> RAG
    CDOC --> RAG

    RAG --> AIS
    API --> STORE
    ORCH -. audit .-> STORE

    CDEV --> ADO
    CDOC --> DOCS
    CBI --> PBI
    CRUN -. notifications / télémétrie .-> M365

    class TW,TM,TI channel;
    class APIM,AUTH,API api;
    class ORCH,GUARD core;
    class ADEV,AQA,AOPS,ABI,AKB agent;
    class CDEV,CBI,CDOC,CRUN integ;
    class RAG,AIS,STORE data;
    class ADO,DOCS,PBI,M365 src;
```

**Lecture :** un point d’entrée unique (API Management) sécurise les accès ; l’orchestrateur route la demande vers l’agent adapté ; la **couche d’intégration** expose des connecteurs normalisés vers les systèmes du client (SDLC, BI, documentation) et un runner d’actions contrôlées ; les réponses sont ancrées sur les sources internes via RAG.

---

## Slide 7 — Composants d’architecture (synthèse)

| Couche | Rôle | Composants cibles |
|---|---|---|
| **Canaux** | Expérience utilisateur | Portail Web, Microsoft Teams, Extension IDE |
| **Accès & API** | Sécurité, routage, exposition | Azure API Management, Entra ID, API/BFF |
| **Orchestration IA** | Routage intention, contexte, contrôle | Orchestrateur, prompts/politiques, mémoire session, garde-fous |
| **Agents** | Traitement spécialisé | Dev, QA/Test, DevOps/Support, BI, Connaissance |
| **Intégration & connecteurs** | Accès normalisé aux systèmes client et exécution d'actions | Connecteurs SDLC/BI/Docs, API internes, runner d'actions asynchrones, webhooks |
| **RAG & données** | Contexte fiable et traçable | Azure AI Search, stockage config, sessions/audit, cache |
| **Sources** | Systèmes existants | Azure DevOps/GitHub, SharePoint/Wiki, Power BI/Fabric/SQL, M365 |
| **Observabilité** | Pilotage et conformité | Azure Monitor, Application Insights, Log Analytics |

---

## Slide 8 — Flux type (exemple SDLC)

1. Le développeur pose une question depuis **VS Code / Teams / portail**.
2. L’API authentifie l’utilisateur via **Entra ID** et applique le **RBAC**.
3. L’orchestrateur sélectionne l’**Agent Dev**.
4. L’agent passe par la **couche d’intégration** (connecteur SDLC) pour récupérer le contexte pertinent (code, docs, tickets) selon les droits.
5. Le service RAG/LLM génère une réponse **sourcée** (explication, plan de tests, proposition de correctif).
6. Les garde-fous valident la réponse ; l’audit est journalisé.
7. Si une action est demandée (ex. brouillon PR), le **runner d’actions** l’exécute en mode **assisté** après validation humaine.

**Bénéfice :** réponse utile, contextualisée, traçable, sans exposition non autorisée des données.

---

## Slide 9 — Intégration avec l’infrastructure client (Azure)

### Principe d’intégration
- Déploiement dans le **tenant Azure du client** (subscription Dev/Recette/Prod).
- Accès utilisateur via **HTTPS** et **SSO Entra ID** (MFA / Conditional Access).
- Exposition centralisée via **Azure API Management**.
- Services internes en **réseau privé** (VNet / Private Endpoints) selon politique client.
- Secrets en **Key Vault**, identités managées, journaux dans **Azure Monitor**.

### Intégrations systèmes
| Système | Usage | Mode MVP |
|---|---|---|
| Azure DevOps / GitHub | Repos, PR, tickets, pipelines | Lecture, écriture assistée |
| SharePoint / Wiki / Docs | Procédures, normes, connaissance | Lecture / indexation |
| Power BI / Fabric / SQL | Datasets, KPI, requêtes analytiques | Lecture seule |
| Microsoft Teams / M365 | Canal utilisateur, notifications | SSO + bot/app |
| Purview (option/phase 2) | Catalogue, classification, lineage | Gouvernance data |

---

## Slide 10 — Configuration IDE développeur (VS Code / JetBrains)

### Objectif
Permettre aux développeurs d’utiliser la plateforme dans l’IDE, avec le contexte du code, sans clé API statique.

### Configuration type (VS Code)
1. **Installer** l’extension « Plateforme Agentique » (catalogue interne / VSIX).
2. **Configurer** les paramètres :
   - `apiBaseUrl` : `https://api-plateforme.<domaine-client>`
   - `tenantId` : ID tenant Entra ID
   - `clientId` : App Registration IDE (public client)
   - `scopes` : scope API exposé par la plateforme
3. **Se connecter** via `Plateforme: Sign in` (OAuth2 **PKCE** ou *device code*).
4. **Utiliser** le chat/contextuel (fichier actif/sélection) : « explique ce code », « génère des tests », « prépare un brouillon PR ».

### Contrôles
- SSO Entra ID + MFA / Conditional Access
- App Registration dédiée (`plateforme-agentique-ide`)
- Contexte envoyé limité (sélection/fichier) selon politique
- Actions d’écriture uniquement en mode assisté (validation humaine)

---

## Slide 11 — Configuration Microsoft Teams

### Objectif
Donner un accès simple aux équipes IT et métiers dans Teams, avec authentification SSO et gouvernance.

### Étapes de mise en place
**Côté plateforme (équipe technique)**
1. Créer l’App Registration Entra ID Teams (`plateforme-agentique-teams`) + rôles/scopes.
2. Déployer le backend bot / endpoint Teams (sécurisé HTTPS, Key Vault).
3. Enregistrer le bot (Azure Bot / Developer Portal) et activer le canal Teams.
4. Configurer l’API Management (auth JWT, quotas, audit).
5. Générer le package Teams (manifest : bot personnel, onglet portail optionnel).

**Côté client (Teams Admin)**
1. Valider l’app (sécurité, permissions, domaines).
2. Publier dans le catalogue d’applications interne.
3. Autoriser les groupes pilotes (`PLT-DEV`, `PLT-OPS`, `PLT-BI-METIER`).
4. Appliquer les policies Teams / Conditional Access.
5. Épingler l’app pour le pilote et accompagner les utilisateurs.

**Résultat :** l’utilisateur ouvre Teams, s’authentifie automatiquement (SSO), interroge l’agent adapté et reçoit une réponse sourcée.

---

## Slide 12 — Sécurité, conformité et gouvernance

- **Identité & accès** : Entra ID SSO, MFA, RBAC par groupes/rôles, séparation Dev/Ops/Métier/Admin
- **Isolation** : déploiement tenant client, VNet/Private Endpoints (cible), environnements Dev/Rec/Prod
- **Confidentialité** : données non utilisées pour entraîner les modèles publics ; masquage PII si nécessaire
- **RAG sécurisé** : filtrage documentaire selon droits utilisateur (security trimming)
- **Traçabilité** : logs prompts/réponses/sources/actions dans Azure Monitor / Log Analytics
- **Gouvernance IA** : actions à impact en validation humaine, garde-fous, évaluation qualité
- **Conformité** : alignement RGPD, politiques internes assurance, revue de sécurité

---

## Slide 13 — Roadmap de mise en œuvre

| Phase | Durée indicative | Livrables clés |
|---|---:|---|
| **0. Cadrage** | 2–4 sem. | Cas d’usage MVP, sources, sécurité, KPI, gouvernance |
| **1. MVP** | 6–10 sem. | Socle Azure + SSO + RAG + Agent Dev + Agent BI + portail web |
| **2. Intégration outils** | 4–8 sem. | Extension IDE, app Teams, connecteurs ADO/GitHub/Power BI renforcés |
| **3. Industrialisation** | 8–12 sem. | Agents QA/DevOps, actions assistées, Purview, monitoring coûts/qualité |

**MVP recommandé :** 1 cas d’usage SDLC + 1 cas d’usage BI, sur périmètre restreint et données certifiées.

---

## Slide 14 — Prérequis & prochaines étapes

### Prérequis client
- Validation tenant/souscription Azure et services AI autorisés
- Groupes Entra ID et politiques d’accès (MFA/Conditional Access)
- Sources MVP identifiées : repos, docs, datasets BI certifiés
- Validation réseau (DNS, proxy, certificats, Private Endpoints)
- Approbation Teams Admin pour le pilote

### Prochaines étapes
1. Atelier de cadrage (1/2 journée) : périmètre, acteurs, sources, contraintes
2. Choisir 2 cas d’usage MVP (1 SDLC + 1 BI)
3. Valider l’architecture & le modèle d’intégration (IDE/Teams/réseau)
4. Lancer le MVP sur groupe pilote (IT + métier)
5. Mesurer l’adoption et décider l’industrialisation

**Décision attendue :** valider le périmètre MVP, l’architecture cible et le mode d’intégration (portail + IDE + Teams).
