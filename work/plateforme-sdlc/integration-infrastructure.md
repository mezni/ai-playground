# Intégration avec l’infrastructure client — Plateforme agentique SDLC & BI

**Client :** Compagnie d’assurance  
**Date :** 2026-12-17  
**Statut :** Proposition de référence (v1)  
**Objectif :** Décrire comment intégrer la plateforme agentique dans l’infrastructure Microsoft/Azure du client, et comment configurer les accès **IDE développeur** et **Microsoft Teams**.

---

## 1. Objectifs d’intégration

- S’intégrer à l’écosystème existant (**Azure, Entra ID, Azure DevOps/GitHub, Power BI/Fabric, SharePoint**).
- Garantir un accès sécurisé par **SSO**, **RBAC** et isolation réseau.
- Permettre aux équipes IT d’utiliser la plateforme depuis leurs outils (**IDE, portail, Teams**).
- Permettre aux équipes métiers d’accéder aux usages BI via **Teams** et le portail web.
- Assurer la traçabilité, l’observabilité et la conformité (secteur assurance).

## 2. Principes d’intégration

| Principe | Application |
|---|---|
| **Azure-first** | Déploiement dans le tenant Azure du client ; utilisation des services managés Azure. |
| **Identity-first** | Authentification unique via Microsoft Entra ID (OIDC/SAML selon composant). |
| **Least privilege** | Accès par rôles/groupes Entra ; permissions minimales sur chaque connecteur. |
| **Private by default** | Exposition via API Management ; services internes en réseau privé (VNet/Private Endpoints) quand possible. |
| **Read-first / action assistée** | MVP en lecture sur les sources ; actions d’écriture avec validation humaine. |
| **Traçabilité** | Journalisation des accès, prompts, sources consultées, actions et résultats. |

## 3. Vue d’intégration avec l’infrastructure client

```mermaid
%%{init: {"theme":"base","themeVariables":{"fontFamily":"Inter, Segoe UI, Arial","primaryTextColor":"#1F2937","lineColor":"#64748B"}}}%%
flowchart TB
    classDef user fill:#E0F2FE,stroke:#0284C7,stroke-width:1.5px,color:#0F172A;
    classDef plat fill:#EDE9FE,stroke:#7C3AED,stroke-width:1.5px,color:#0F172A;
    classDef sec fill:#DBEAFE,stroke:#2563EB,stroke-width:1.5px,color:#0F172A;
    classDef src fill:#F1F5F9,stroke:#475569,stroke-width:1.5px,color:#0F172A;
    classDef obs fill:#FEF3C7,stroke:#D97706,stroke-width:1.5px,color:#0F172A;

    subgraph USERS["Utilisateurs & postes client"]
        direction LR
        DEV["Développeur<br/>(VS Code / JetBrains)"]
        OPS["Ops / Support"]
        MET["Utilisateur métier"]
        BROWSER["Navigateur<br/>(Portail Web)"]
        TEAMSCLIENT["Client Microsoft Teams"]
    end

    subgraph TENANT["Tenant Microsoft / Azure du client"]
        direction TB
        subgraph SEC["Identité & accès"]
            ENTRA["Microsoft Entra ID<br/>SSO, MFA, groupes, RBAC"]
            APIM["Azure API Management<br/>Gateway, quotas, politiques"]
        end

        subgraph PLATFORM["Plateforme agentique"]
            WEB["Portail Web"]
            BOT["Service Bot / API Teams"]
            API["API applicative / Orchestrateur"]
            AGENTS["Agents SDLC / BI"]
            RAG["RAG / AI Search"]
        end

        subgraph SOURCES["Systèmes sources"]
            direction LR
            ADO["Azure DevOps / GitHub"]
            SP["SharePoint / Wiki"]
            PBI["Power BI / Fabric"]
            DB["SQL / Synapse / Lake"]
            M365["Microsoft 365 / Graph"]
        end

        subgraph OPSOBS["Exploitation"]
            KV["Key Vault"]
            MON["Azure Monitor<br/>App Insights / Logs"]
        end
    end

    DEV -->|"HTTPS + SSO"| APIM
    BROWSER -->|"HTTPS + SSO"| WEB
    TEAMSCLIENT -->|"Teams SSO"| BOT

    WEB --> APIM
    BOT --> APIM
    APIM --> ENTRA
    APIM --> API
    API --> AGENTS
    AGENTS --> RAG
    AGENTS --> ADO
    AGENTS --> SP
    AGENTS --> PBI
    AGENTS --> DB
    AGENTS --> M365
    API --> KV
    API -. "télémétrie / audit" .-> MON
    ENTRA -. "groupes / rôles" .-> API

    class DEV,OPS,MET,BROWSER,TEAMSCLIENT user;
    class WEB,BOT,API,AGENTS,RAG plat;
    class ENTRA,APIM,KV sec;
    class ADO,SP,PBI,DB,M365 src;
    class MON obs;
```

## 4. Prérequis infrastructure client

### 4.1 Azure / Microsoft 365
- Tenant Microsoft Entra ID disponible (SSO, MFA, Conditional Access).
- Abonnement Azure cible (Dev/Recette/Prod selon stratégie).
- Services autorisés : Azure OpenAI / AI Foundry, Azure AI Search, App Service ou Container Apps, API Management, Key Vault, Monitor.
- Accès réseau sortant contrôlé vers les endpoints Azure autorisés (ou Private Endpoints).

### 4.2 SDLC / BI / connaissance
- Source de code : **Azure DevOps** ou **GitHub** (à confirmer).
- Documentation : SharePoint / Confluence / Wiki / repos docs.
- Socle BI : Power BI / Fabric / SQL / Synapse (sources MVP à confirmer).
- Catalogue/glossaire KPI disponible (idéalement via Purview ou documentation certifiée).

### 4.3 Sécurité & exploitation
- Groupes Entra définis (ex. `PLT-DEV`, `PLT-OPS`, `PLT-BI-METIER`, `PLT-ADMIN`).
- Politique de classification des données (public interne, confidentiel, sensible/PII).
- Procédure d’enregistrement d’applications Entra (App Registrations).
- Processus d’approbation Teams (Teams Admin Center).

## 5. Intégration réseau et sécurité

### 5.1 Modèle réseau recommandé

| Flux | Source | Destination | Protocole | Remarque |
|---|---|---|---|---|
| Accès utilisateurs portail | Postes utilisateurs (réseau entreprise/VPN) | Front portail / APIM | HTTPS 443 | SSO Entra ID |
| Accès IDE à l’API | Poste développeur | APIM (endpoint API plateforme) | HTTPS 443 | OAuth2/OIDC |
| Accès Teams | Client Teams / Microsoft 365 | Bot/Teams endpoint + APIM | HTTPS 443 | App Teams approuvée |
| Plateforme → Azure OpenAI/Search | Backend plateforme (VNet) | Services Azure AI | HTTPS 443 | Private Endpoint recommandé |
| Plateforme → DevOps/GitHub | Backend plateforme | Azure DevOps / GitHub API | HTTPS 443 | Token/app gérée en Key Vault |
| Plateforme → BI | Backend plateforme | Power BI/Fabric/SQL | HTTPS 443/SQL | Identité managée / compte technique |
| Journaux | Services plateforme | Azure Monitor / Log Analytics | HTTPS | Centralisation audit |

### 5.2 Options de déploiement

- **Option A (recommandée)** : APIM public sécurisé + backends privés (Private Endpoints/VNet integration).
- **Option B (plus restrictive)** : APIM interne + accès uniquement via réseau privé/VPN/ExpressRoute.
- **Option C (MVP rapide)** : exposition publique contrôlée (WAF/APIM, IP allowlist, MFA/CA) puis migration vers privé.

### 5.3 DNS / certificats / proxy
- DNS interne pour les endpoints privés (zones privates Azure DNS).
- Certificats TLS gérés par l’entreprise (ou managés Azure) pour les domaines personnalisés.
- Postes développeurs derrière proxy : autoriser les domaines de la plateforme, Entra ID et services Microsoft nécessaires.
- Certificats racine entreprise installés sur les postes/IDE si inspection TLS.

## 6. Intégration identité (Entra ID)

### 6.1 App registrations (recommandées)

| Application | Type | Usage | Auth |
|---|---|---|---|
| `plateforme-agentique-web` | SPA / Web | Portail web | OIDC (Authorization Code + PKCE) |
| `plateforme-agentique-api` | API protégée | Backend/API | JWT Bearer (audience API) |
| `plateforme-agentique-ide` | Public client | Extension VS Code/JetBrains/CLI | OIDC (PKCE ou Device Code) |
| `plateforme-agentique-teams` | Bot/Teams app | Teams SSO + bot | OIDC + Bot registration |

### 6.2 Rôles applicatifs (exemple)

- `platform.user` : usage standard (chat, recherche).
- `platform.dev` : fonctions SDLC (code, PR, tickets).
- `platform.bi` : fonctions BI sur périmètre autorisé.
- `platform.ops` : diagnostic/exploitation.
- `platform.admin` : administration agents/connecteurs/politiques.

### 6.3 Mapping groupes Entra

| Groupe Entra client | Rôle plateforme | Périmètre |
|---|---|---|
| `PLT-DEV` | `platform.dev` | Repos/projets autorisés |
| `PLT-OPS` | `platform.ops` | Logs/pipelines/environnements autorisés |
| `PLT-BI-METIER` | `platform.bi` | Datasets/rapports certifiés |
| `PLT-ADMIN` | `platform.admin` | Configuration globale |

## 7. Intégration IDE développeur

L’objectif est de donner aux développeurs une assistance contextuelle sans quitter leur IDE, tout en passant par l’API sécurisée de la plateforme.

### 7.1 Modes d’accès

| Mode | Description | Recommandation |
|---|---|---|
| **Portail web** | Utilisation via navigateur, sans plugin | MVP immédiat |
| **Extension VS Code** | Chat/contextuel dans l’IDE, appels API plateforme | Cible principale |
| **Plugin JetBrains** | Même principe pour IntelliJ/PyCharm/WebStorm | Vague 2 |
| **CLI** | Scripts/automatisation locale (diagnostic, prompts) | Optionnel |

### 7.2 Architecture d’intégration IDE

```mermaid
%%{init: {"theme":"base","themeVariables":{"fontFamily":"Inter, Segoe UI, Arial","lineColor":"#64748B","primaryTextColor":"#1F2937"}}}%%
flowchart LR
    classDef ide fill:#E0F2FE,stroke:#0284C7,stroke-width:1.5px;
    classDef sec fill:#DBEAFE,stroke:#2563EB,stroke-width:1.5px;
    classDef plat fill:#EDE9FE,stroke:#7C3AED,stroke-width:1.5px;
    classDef src fill:#F1F5F9,stroke:#475569,stroke-width:1.5px;

    IDE["VS Code / JetBrains<br/>+ Extension Plateforme"]
    LOGIN["Entra ID<br/>OAuth2 PKCE / Device Code"]
    APIM["API Management<br/>https://api-plateforme.<domaine>"]
    API["API Plateforme<br/>/chat /agents /actions"]
    SRC["Connecteurs serveur<br/>Azure DevOps / GitHub / Docs"]

    IDE -->|"1. Sign-in"| LOGIN
    LOGIN -->|"2. Token JWT"| IDE
    IDE -->|"3. Requête + contexte"| APIM
    APIM --> API
    API --> SRC

    class IDE ide;
    class LOGIN,APIM sec;
    class API plat;
    class SRC src;
```

### 7.3 Configuration VS Code (référence)

#### Prérequis
- VS Code installé (version d’entreprise supportée).
- Accès réseau à l’endpoint API plateforme (direct/VPN/proxy).
- Compte Entra ID membre d’un groupe autorisé (`PLT-DEV` ou équivalent).
- Extension « Plateforme Agentique » publiée (Marketplace interne ou package VSIX).

#### Étapes de configuration
1. **Installer l’extension**
   - Depuis le catalogue interne d’extensions, ou via un fichier `.vsix` fourni par l’équipe plateforme.
2. **Ouvrir les paramètres de l’extension** (`Settings > Extensions > Plateforme Agentique`) :
   - `platform.apiBaseUrl` = `https://api-plateforme.<domaine-client>`
   - `platform.tenantId` = `<tenant-id-entra>`
   - `platform.clientId` = `<app-registration-ide-client-id>`
   - `platform.scopes` = `api://<api-app-id>/.default` (ou scopes délégués définis)
   - `platform.defaultAgent` = `agent-dev` (optionnel)
3. **Se connecter (SSO)**
   - Commande : `Plateforme: Sign in`
   - Flux navigateur (PKCE) ou *device code* si contraintes proxy/navigateur.
   - Validation MFA/Conditional Access selon politique client.
4. **Sélectionner le contexte projet**
   - Ouvrir le workspace/repo concerné.
   - L’extension envoie uniquement le contexte nécessaire (fichier actif, sélection, métadonnées repo) selon paramètres.
   - Le backend résout le repo distant (Azure DevOps/GitHub) via connecteurs serveur.
5. **Tester**
   - Commande : `Plateforme: Ask Agent`
   - Exemple : « Explique ce service et propose des tests unitaires. »

#### Exemple de configuration (settings JSON)

```json
{
  "plateforme.apiBaseUrl": "https://api-plateforme.assurance-client.fr",
  "plateforme.tenantId": "00000000-0000-0000-0000-000000000000",
  "plateforme.clientId": "11111111-1111-1111-1111-111111111111",
  "plateforme.scopes": [
    "api://22222222-2222-2222-2222-222222222222/platform.access"
  ],
  "plateforme.authMode": "pkce",
  "plateforme.defaultAgent": "agent-dev",
  "plateforme.sendSelectionOnly": true,
  "plateforme.telemetry.enabled": false
}
```

### 7.4 Configuration JetBrains (référence)

- Installer le plugin depuis le dépôt de plugins interne.
- Renseigner les mêmes paramètres : API URL, Tenant ID, Client ID, scopes.
- S’authentifier via navigateur (PKCE) ou device code.
- Vérifier le proxy IDE (`Appearance & Behavior > System Settings > HTTP Proxy`) et les certificats.
- Tester depuis la fenêtre outil « Plateforme Agentique ».

### 7.5 Bonnes pratiques IDE

- Ne jamais stocker de clé API statique dans les settings utilisateur ; utiliser Entra ID.
- Limiter le contexte envoyé (sélection/fichier) plutôt que tout le workspace.
- Activer la validation humaine pour toute action (création PR, ticket, commentaire).
- Désactiver l’envoi de fichiers sensibles via politique d’extension (si applicable).
- En environnement réglementé, distribuer l’extension via canal interne validé.

## 8. Intégration Microsoft Teams

L’objectif est de rendre la plateforme accessible dans Teams pour les usages quotidiens (IT et métiers), avec SSO et contrôle d’accès.

### 8.1 Composants Teams

| Composant | Rôle |
|---|---|
| **Teams App (manifest)** | Package d’application Teams (icônes, onglets, bot, message extension). |
| **Bot / Backend Teams** | Reçoit les messages Teams, appelle l’API plateforme, renvoie les réponses. |
| **Azure Bot / Bot registration** | Enregistrement canal Teams et identité du bot. |
| **Entra ID SSO** | Authentification utilisateur Teams sans ressaisie de mot de passe. |
| **API plateforme** | Orchestration, agents, RAG, connecteurs, audit. |

### 8.2 Flux d’accès Teams

```mermaid
%%{init: {"theme":"base","themeVariables":{"fontFamily":"Inter, Segoe UI, Arial","lineColor":"#64748B","primaryTextColor":"#1F2937"}}}%%
sequenceDiagram
    autonumber
    actor U as Utilisateur
    participant T as Microsoft Teams
    participant B as Bot / Backend Teams
    participant E as Entra ID
    participant API as API Plateforme
    participant AG as Agent (Dev/BI/Connaissance)

    U->>T: Message / commande
    T->>B: Activité Teams
    B->>E: SSO / validation token (OBO si nécessaire)
    E-->>B: Token valide + identité / rôles
    B->>API: Requête utilisateur + contexte
    API->>AG: Routage vers agent adapté
    AG-->>API: Réponse + sources + actions possibles
    API-->>B: Réponse structurée
    B-->>T: Carte/réponse Teams
    T-->>U: Affiche résultat
```

### 8.3 Configuration côté Azure / plateforme (équipe technique)

1. **Créer l’App Registration Entra ID** pour Teams (`plateforme-agentique-teams`).
   - Configurer redirect URI Teams SSO.
   - Exposer l’API (`Application ID URI`) et définir les scopes délégués.
   - Autoriser les clients Teams (desktop/web/mobile) selon la configuration Microsoft.
2. **Configurer les rôles applicatifs** (`platform.dev`, `platform.bi`, etc.) et mapper les groupes Entra.
3. **Déployer le backend bot/API Teams** (App Service/Container Apps).
   - Endpoint public HTTPS sécurisé (ou via APIM).
   - Secrets/certificats stockés dans Key Vault.
4. **Enregistrer le bot** (Azure Bot / Developer Portal) et connecter le canal **Microsoft Teams**.
5. **Configurer l’API Management** :
   - route `/teams/*` ou endpoint bot dédié ;
   - validation JWT, rate limiting, CORS/policies si nécessaire ;
   - journalisation vers Monitor.
6. **Créer le package Teams App** (manifest).
   - Nom, icônes, description.
   - Capacités : **personal bot** (MVP), onglet portail (option), message extension (option).
   - Permissions minimales requises.
7. **Tester en environnement de pilote** (tenant de test ou groupe restreint).

### 8.4 Configuration côté Teams Admin (client)

1. **Recevoir le package Teams** (`.zip` manifest) et la fiche de sécurité.
2. **Vérifier l’application** dans Teams Admin Center :
   - éditeur interne, permissions, URLs, politique de données.
3. **Autoriser l’application** (catalogue d’organisation / app approuvée).
4. **Définir les policies d’accès** :
   - qui peut installer l’app (groupes pilotes, puis tous utilisateurs ciblés) ;
   - politiques par département (IT, Data, Métiers sinistres, etc.).
5. **Épingler l’app** (optionnel) pour les populations pilotes.
6. **Valider le SSO / Conditional Access** :
   - MFA conforme ;
   - accès conditionnel (localisation, device compliant) selon politique client.

### 8.5 Exemple de paramètres manifest (à adapter)

> Exemple indicatif (les IDs/URLs doivent être remplacés par les valeurs du tenant client).

```json
{
  "$schema": "https://developer.microsoft.com/json-schemas/teams/v1.17/MicrosoftTeams.schema.json",
  "manifestVersion": "1.17",
  "id": "00000000-0000-0000-0000-000000000000",
  "name": { "short": "Plateforme Agentique", "full": "Plateforme Agentique SDLC & BI" },
  "description": {
    "short": "Assistant IA pour IT et BI",
    "full": "Assistant agentique intégré à Azure pour le SDLC et la BI."
  },
  "bots": [
    {
      "botId": "11111111-1111-1111-1111-111111111111",
      "scopes": ["personal"],
      "supportsFiles": false,
      "isNotificationOnly": false
    }
  ],
  "validDomains": ["api-plateforme.assurance-client.fr", "portal-plateforme.assurance-client.fr"],
  "webApplicationInfo": {
    "id": "22222222-2222-2222-2222-222222222222",
    "resource": "api://api-plateforme.assurance-client.fr/22222222-2222-2222-2222-222222222222"
  }
}
```

## 9. Connecteurs aux systèmes du client

| Système | Données utilisées | Mode | Configuration |
|---|---|---|---|
| **Azure DevOps / GitHub** | Repos, PR, work items, pipelines | Lecture (MVP), écriture assistée (V2) | App OAuth / PAT géré Key Vault / Managed Identity selon scénario |
| **SharePoint / Wiki** | Procédures, normes, docs | Lecture/indexation | Microsoft Graph, permissions de lecture dédiées |
| **Power BI / Fabric** | Datasets, rapports, définitions KPI | Lecture | Service principal / identité gérée, accès aux workspaces autorisés |
| **SQL/Synapse** | Données analytiques | Lecture seule | Compte technique minimal ou accès via identité, requêtes bornées |
| **Azure Monitor** | Logs applicatifs/infra | Écriture logs | Application Insights / Diagnostic settings |

## 10. Checklist de mise en œuvre

### Côté client (prérequis)
- [ ] Valider le tenant Entra ID et les groupes de rôles.
- [ ] Valider les domaines réseau/DNS/proxy autorisés.
- [ ] Créer/valider les App Registrations (web, api, ide, teams).
- [ ] Autoriser les services Azure requis.
- [ ] Identifier les sources MVP (repos, docs, datasets BI).
- [ ] Valider la politique Teams (catalogue d’apps, pilotes).

### Côté plateforme
- [ ] Déployer APIM + API + portail + backend Teams.
- [ ] Configurer SSO, RBAC, scopes et rôles.
- [ ] Configurer Key Vault, secrets, identités managées.
- [ ] Connecter les sources (DevOps/GitHub, SharePoint, Power BI).
- [ ] Activer logs/audit/alerting dans Azure Monitor.
- [ ] Tester les parcours IDE, Teams et portail.

### Tests d’acceptation (UAT)
- [ ] Un développeur s’authentifie depuis VS Code et obtient une réponse sourcée.
- [ ] Un utilisateur métier s’authentifie dans Teams et obtient un KPI explicité.
- [ ] Un utilisateur non autorisé ne peut pas accéder à une source restreinte.
- [ ] Une action d’écriture crée uniquement un brouillon après validation.
- [ ] Les traces d’audit sont visibles dans Log Analytics.

## 11. Risques d’intégration et mitigations

| Risque | Impact | Mitigation |
|---|---|---|
| Contraintes proxy/SSL sur postes dev | Échec connexion IDE | Device code flow, allowlist domaines, certificats internes |
| Permissions Entra trop larges | Risque sécurité | Scopes minimaux, rôles applicatifs, revues d’accès |
| App Teams bloquée par policy | Retard adoption | Validation préalable Teams Admin + pilote restreint |
| Sources BI mal gouvernées | Réponses incohérentes | Démarrer sur datasets certifiés + glossaire KPI |
| Connecteurs en écriture trop tôt | Risque opérationnel | MVP lecture seule, puis actions assistées validées |
| Hétérogénéité des repos legacy | Qualité RAG variable | Prioriser repos pilotes, métadonnées et chunking adapté |

## 12. Hypothèses à valider

- Le canal MVP inclut portail web ; Teams et extension IDE peuvent être en vague 1 ou 2 selon priorité.
- Le client autorise les App Registrations et le SSO Entra ID pour les usages internes.
- Les politiques réseau permettent l’accès aux endpoints plateforme depuis les postes développeurs.
- Les connecteurs BI MVP seront en lecture seule.
- Les actions SDLC en écriture (PR/ticket) seront en mode brouillon/assisté.
- L’outillage IDE standard est VS Code (JetBrains à confirmer).
