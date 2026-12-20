# Agent Harness
## Atelier de découverte du système d'information et des besoins d'intégration

**Support d'entretien client — Discovery & Integration Assessment**

**Objectif :** Comprendre le système d'information du client, identifier les systèmes à connecter et définir les conditions techniques, fonctionnelles et sécuritaires nécessaires à l'intégration de la plateforme Agent Harness.

---

# Slide 01 — Introduction

## Pourquoi cet atelier ?

L'objectif de cette rencontre est de comprendre votre environnement informatique afin de préparer l'intégration de la plateforme Agent Harness dans votre écosystème.

Nous souhaitons notamment :

- Comprendre votre architecture informatique actuelle.
- Identifier les applications et systèmes concernés.
- Comprendre les flux de données et les échanges entre systèmes.
- Identifier les interfaces et mécanismes d'intégration disponibles.
- Comprendre vos exigences de sécurité et de conformité.
- Identifier les contraintes d'infrastructure et d'exploitation.
- Définir une architecture d'intégration cible.

**Résultat attendu :** disposer d'une vision suffisamment précise de votre système d'information pour élaborer une architecture d'intégration et un plan de réalisation.

---

# Slide 02 — Présentation de la solution Agent Harness

## Qu'est-ce que l'Agent Harness ?

Agent Harness est une plateforme permettant de concevoir, exécuter, orchestrer et gouverner des agents d'intelligence artificielle capables d'interagir avec les systèmes d'information de l'entreprise.

La plateforme permet notamment de :

- Déployer des agents spécialisés.
- Orchestrer des workflows impliquant plusieurs agents.
- Connecter les agents aux applications d'entreprise.
- Exécuter des opérations sur des systèmes autorisés.
- Contrôler les accès et les permissions.
- Soumettre certaines opérations à une validation humaine.
- Tracer et auditer les exécutions.
- Mesurer les performances et les coûts.
- Évaluer la qualité et la fiabilité des agents.

L'objectif n'est pas de remplacer vos applications existantes, mais de permettre aux agents d'interagir avec elles de manière contrôlée.

---

# Slide 03 — Principe d'intégration

## Comment la plateforme s'intègre-t-elle à votre SI ?

L'Agent Harness utilise une couche d'intégration dédiée pour communiquer avec les systèmes d'entreprise.

```mermaid
flowchart LR
    U[Utilisateurs]
    H[Agent Harness]
    A[Agents IA]
    O[Workflow Orchestrator]
    P[Policy Engine]
    G[Enterprise Integration Layer]
    S1[Applications métier]
    S2[Data Platforms]
    S3[Cloud Services]
    S4[Outils collaboratifs]

    U --> H
    H --> A
    A --> O
    O --> P
    P --> G
    G --> S1
    G --> S2
    G --> S3
    G --> S4
```

**Principe fondamental :**

Les agents ne se connectent pas directement aux systèmes d'entreprise avec des identifiants techniques non contrôlés.

Les interactions passent par une couche d'intégration qui applique les règles d'authentification, d'autorisation, de sécurité, de traçabilité et de gouvernance.

---

# Slide 04 — Vue globale de votre système d'information

## Première étape : comprendre votre écosystème

Nous souhaitons obtenir une vue globale de votre SI.

### Questions à poser

1. Comment décririez-vous votre système d'information actuel ?
2. Disposez-vous d'une cartographie applicative à jour ?
3. Votre SI est-il principalement on-premise, cloud ou hybride ?
4. Quelles sont les principales applications utilisées par vos équipes ?
5. Quels sont les systèmes considérés comme critiques ?
6. Existe-t-il une architecture d'entreprise documentée ?
7. Avez-vous une équipe responsable de l'architecture et des intégrations ?
8. Quels sont les principaux fournisseurs technologiques de votre environnement ?

### Informations à collecter

- Cartographie du SI.
- Architecture applicative.
- Architecture technique.
- Inventaire des applications.
- Principaux fournisseurs et technologies.
- Organisation des équipes IT.

**Livrable :** vue globale de l'écosystème informatique.

---

# Slide 05 — Architecture d'infrastructure

## Comprendre où sont hébergés vos systèmes

Nous devons comprendre les infrastructures qui hébergeront la plateforme et les systèmes auxquels elle devra accéder.

### Questions à poser

**Hébergement**

1. Quels environnements cloud utilisez-vous ?
2. Utilisez-vous AWS, Azure, Google Cloud ou plusieurs fournisseurs ?
3. Disposez-vous d'un datacenter interne ?
4. Certaines applications sont-elles exclusivement on-premise ?
5. Avez-vous des contraintes de résidence ou de localisation des données ?

**Infrastructure**

6. Utilisez-vous Kubernetes ?
7. Disposez-vous d'une infrastructure Docker ?
8. Comment gérez-vous les environnements DEV, TEST, UAT et PROD ?
9. Disposez-vous d'une plateforme d'hébergement standardisée ?
10. Quelles sont les contraintes réseau entre les différents environnements ?

**Exploitation**

11. Qui est responsable de l'exploitation de l'infrastructure ?
12. Quels outils utilisez-vous pour superviser vos infrastructures ?

### Informations à collecter

- Diagrammes d'infrastructure.
- Environnements disponibles.
- Fournisseurs cloud.
- Réseaux et zones de sécurité.
- Standards de déploiement.
- Contraintes d'hébergement.

**Livrable :** architecture d'infrastructure et options de déploiement.

---

# Slide 06 — Cartographie des applications métier

## Identifier les applications à connecter

C'est une étape centrale de l'atelier.

Nous devons identifier les applications avec lesquelles les agents devront interagir.

### Questions à poser

1. Quelles applications métier sont concernées par le projet ?
2. Quels sont les processus métier que vous souhaitez automatiser ?
3. Quelles applications sont impliquées dans ces processus ?
4. Qui est propriétaire de chaque application ?
5. Ces applications sont-elles développées en interne ou fournies par des éditeurs ?
6. Existe-t-il une documentation technique de leurs interfaces ?
7. Certaines applications sont-elles en cours de remplacement ou de modernisation ?

### Exemples de systèmes

| Domaine | Exemples |
|---|---|
| ERP | SAP, Oracle ERP, Dynamics |
| CRM | Salesforce, Dynamics CRM |
| ITSM | ServiceNow, Jira Service Management |
| Gestion de projet | Jira, Azure DevOps |
| Collaboration | SharePoint, Teams |
| Gestion documentaire | SharePoint, OpenText |
| Data & BI | Snowflake, Databricks, Power BI |
| Développement | GitHub, GitLab, Azure DevOps |
| Finance | SAP Finance, Oracle Financials |
| RH | Workday, SuccessFactors |

### Informations à collecter

Pour chaque application :

- Nom.
- Domaine métier.
- Éditeur.
- Version.
- Hébergement.
- Propriétaire fonctionnel.
- Responsable technique.
- Criticité.
- Environnements disponibles.

**Livrable :** inventaire des applications candidates à l'intégration.

---

# Slide 07 — Analyse détaillée des systèmes prioritaires

## Fiche d'identification par application

Pour chaque application identifiée, nous devons collecter les informations suivantes.

| Information | Description |
|---|---|
| Nom du système | Nom de l'application. |
| Fonction métier | Rôle dans l'entreprise. |
| Éditeur | Interne ou externe. |
| Technologie | Langage, plateforme, version. |
| Hébergement | Cloud, on-premise, SaaS. |
| Propriétaire | Responsable fonctionnel. |
| Responsable technique | Équipe de support. |
| Criticité | Faible, moyenne, élevée, critique. |
| Environnements | DEV, TEST, UAT, PROD. |
| Documentation | Documentation technique disponible. |

### Questions complémentaires

- L'application est-elle accessible depuis le réseau où sera déployé l'Agent Harness ?
- Existe-t-il des restrictions d'accès spécifiques ?
- Dispose-t-elle d'un environnement de test ?
- Les APIs sont-elles documentées ?
- Les accès techniques peuvent-ils être créés pour la plateforme ?

---

# Slide 08 — Interfaces et mécanismes d'intégration

## Comment vos applications communiquent-elles aujourd'hui ?

Nous devons identifier les mécanismes techniques permettant à la plateforme d'interagir avec vos systèmes.

### Questions à poser

1. Disposez-vous d'APIs REST ?
2. Certaines applications exposent-elles des APIs SOAP ?
3. Utilisez-vous GraphQL ?
4. Disposez-vous de connecteurs natifs ou de SDK ?
5. Utilisez-vous des mécanismes d'échange de fichiers ?
6. Existe-t-il des interfaces SFTP ?
7. Utilisez-vous des files de messages ?
8. Disposez-vous d'une architecture événementielle ?
9. Utilisez-vous des webhooks ?
10. Existe-t-il des interfaces spécifiques développées en interne ?

### Technologies à identifier

| Catégorie | Exemples |
|---|---|
| API Management | Azure API Management, Apigee, Kong |
| API | REST, SOAP, GraphQL |
| Messaging | RabbitMQ, Kafka, Azure Service Bus |
| Event Streaming | Kafka, Event Hubs |
| File Transfer | SFTP, FTPS |
| Integration Platforms | MuleSoft, Boomi, Informatica |
| Enterprise Service Bus | IBM ACE, autres ESB |
| Connectivité | SDK, JDBC, ODBC |

### Informations à collecter

- Spécifications OpenAPI.
- WSDL.
- Documentation des APIs.
- Contrats d'événements.
- Documentation des connecteurs.
- Architecture des flux d'intégration.

**Livrable :** catalogue des interfaces disponibles.

---

# Slide 09 — Architecture d'intégration existante

## Comprendre votre architecture d'échanges

Nous souhaitons savoir si les échanges entre applications sont centralisés ou distribués.

### Questions à poser

1. Disposez-vous d'une plateforme d'intégration centrale ?
2. Utilisez-vous un ESB ou une plateforme iPaaS ?
3. Existe-t-il un API Gateway central ?
4. Qui gère les interfaces entre applications ?
5. Comment sont gérés les flux synchrones et asynchrones ?
6. Comment gérez-vous les erreurs d'intégration ?
7. Disposez-vous de mécanismes de retry et de réconciliation ?
8. Comment suivez-vous les échanges entre systèmes ?
9. Existe-t-il des règles de gouvernance des APIs ?
10. La plateforme Agent Harness doit-elle passer obligatoirement par votre infrastructure d'intégration existante ?

### Point architectural important

Nous devons déterminer si l'Agent Harness doit :

- Consommer directement les APIs autorisées.
- Passer par votre API Management.
- Réutiliser votre ESB ou iPaaS.
- Utiliser vos mécanismes événementiels.
- Combiner plusieurs mécanismes selon les applications.

**Livrable :** architecture d'intégration existante et stratégie de réutilisation.

---

# Slide 10 — Identité, authentification et gestion des accès

## Comment les utilisateurs et les applications s'authentifient-ils ?

La sécurité des accès est un prérequis fondamental.

### Questions à poser

**Identité utilisateur**

1. Quel est votre fournisseur d'identité ?
2. Utilisez-vous Microsoft Entra ID, Okta, Keycloak ou un autre IdP ?
3. Disposez-vous d'un annuaire Active Directory ?
4. Utilisez-vous SSO ?
5. Quels protocoles sont supportés : OIDC, OAuth 2.0, SAML ?

**Identité applicative**

6. Comment gérez-vous les identités des applications ?
7. Utilisez-vous des Service Principals ou des Managed Identities ?
8. Existe-t-il un mécanisme de délégation d'identité ?
9. Utilisez-vous des certificats ou du mTLS ?
10. Comment gérez-vous les comptes de service ?

**Gestion des permissions**

11. Utilisez-vous RBAC ?
12. Disposez-vous de règles ABAC ?
13. Les permissions sont-elles gérées par application ?
14. Comment gérez-vous les accès temporaires ?
15. Existe-t-il une séparation entre les rôles d'administration et d'exécution ?

### Informations à collecter

- Architecture IAM.
- Fournisseur d'identité.
- Protocoles d'authentification.
- Modèle de rôles et permissions.
- Processus de création des identités applicatives.
- Standards de gestion des comptes de service.

**Livrable :** modèle d'identité et d'authentification cible.

---

# Slide 11 — Sécurité des intégrations et gestion des secrets

## Comment protégez-vous les accès aux systèmes ?

### Questions à poser

1. Disposez-vous d'un coffre-fort centralisé pour les secrets ?
2. Utilisez-vous Azure Key Vault, HashiCorp Vault, AWS Secrets Manager ou un équivalent ?
3. Comment sont gérés les secrets des applications ?
4. Quelle est la fréquence de rotation des credentials ?
5. Existe-t-il des règles de révocation d'accès ?
6. Comment les applications sont-elles autorisées à accéder aux données ?
7. Disposez-vous de politiques de filtrage réseau ?
8. Les communications internes nécessitent-elles du mTLS ?
9. Avez-vous des exigences de chiffrement spécifiques ?
10. Existe-t-il des restrictions concernant l'utilisation d'agents IA pour accéder aux systèmes ?

### Contrôles à confirmer

- Least Privilege.
- Zero Trust.
- RBAC / ABAC.
- Secret Management.
- Credential Rotation.
- Encryption at Rest.
- Encryption in Transit.
- Audit des accès.
- Séparation des environnements.

**Livrable :** exigences de sécurité pour les connecteurs et les accès techniques.

---

# Slide 12 — Architecture des données

## Comprendre les données que les agents devront utiliser

Nous devons identifier les sources de données, leur nature et leurs règles d'accès.

### Questions à poser

1. Quelles sont les principales bases de données utilisées ?
2. Utilisez-vous PostgreSQL, SQL Server, Oracle, MySQL ou d'autres technologies ?
3. Disposez-vous d'un Data Warehouse ?
4. Utilisez-vous un Data Lake ou une plateforme Lakehouse ?
5. Utilisez-vous Snowflake, Databricks ou Microsoft Fabric ?
6. Disposez-vous d'une architecture de données centralisée ?
7. Comment les données sont-elles exposées aux applications ?
8. Les données sont-elles accessibles via API ou SQL ?
9. Disposez-vous de catalogues de données ?
10. Comment gérez-vous la qualité et la traçabilité des données ?

### Informations à collecter

- Cartographie des bases de données.
- Architecture Data Warehouse / Data Lake.
- Catalogues de données.
- Modèles de données pertinents.
- Sources de données prioritaires.
- Mécanismes d'accès.
- Contraintes de performance.

**Livrable :** cartographie des sources de données et des mécanismes d'accès.

---

# Slide 13 — Classification et sensibilité des données

## Quelles données peuvent être utilisées par les agents ?

Toutes les données ne peuvent pas être exposées aux agents ou aux fournisseurs de modèles IA.

### Questions à poser

1. Disposez-vous d'une politique de classification des données ?
2. Quelles catégories de données utilisez-vous ?
3. Traitez-vous des données personnelles ou sensibles ?
4. Certaines données sont-elles confidentielles ou réglementées ?
5. Existe-t-il des restrictions concernant les transferts de données vers des services cloud ?
6. Certaines données doivent-elles rester exclusivement dans votre environnement ?
7. Quelles sont les règles de conservation et de suppression ?
8. Disposez-vous de mécanismes de masquage ou de pseudonymisation ?
9. Existe-t-il des règles de DLP ?
10. Qui autorise l'utilisation des données dans des traitements IA ?

### Exemple de classification

| Classification | Exemple de contrôle |
|---|---|
| Public | Accès selon les règles générales. |
| Interne | Accès réservé aux utilisateurs autorisés. |
| Confidentiel | Accès restreint et journalisé. |
| Très sensible | Accès fortement contrôlé, traitement spécifique. |

**Livrable :** matrice de classification et règles d'utilisation des données.

---

# Slide 14 — Intelligence artificielle et modèles LLM

## Quel est votre environnement IA actuel ?

L'intégration doit respecter votre stratégie et vos contraintes en matière d'intelligence artificielle.

### Questions à poser

1. Utilisez-vous déjà des modèles LLM ?
2. Quels fournisseurs sont autorisés ?
3. Utilisez-vous Azure OpenAI, OpenAI, Anthropic, Google ou des modèles open source ?
4. Disposez-vous d'une infrastructure IA interne ?
5. Utilisez-vous des modèles hébergés dans votre cloud privé ?
6. Existe-t-il une plateforme interne de gestion des modèles ?
7. Disposez-vous d'un AI Gateway ?
8. Existe-t-il des règles de gouvernance des prompts et des modèles ?
9. Les données peuvent-elles être envoyées à des fournisseurs externes ?
10. Existe-t-il des exigences de résidence des données ?
11. Comment évaluez-vous la qualité des réponses ?
12. Avez-vous déjà mis en production des agents IA ?

### Informations à collecter

- Fournisseurs LLM autorisés.
- Modèles autorisés.
- Environnements disponibles.
- Contraintes de résidence.
- Règles de sécurité IA.
- Standards de gouvernance.
- Processus d'approbation des modèles.

**Livrable :** stratégie d'intégration LLM.

---

# Slide 15 — Réseau et connectivité

## Comment la plateforme pourra-t-elle accéder à vos systèmes ?

### Questions à poser

1. Quels réseaux hébergeront la plateforme ?
2. Existe-t-il des zones réseau isolées ?
3. Les applications sont-elles accessibles via Internet ou uniquement en réseau privé ?
4. Utilisez-vous VPN ou ExpressRoute / Direct Connect ?
5. Existe-t-il des règles de filtrage sortant ?
6. Les flux entre environnements sont-ils contrôlés ?
7. Existe-t-il un proxy d'entreprise obligatoire ?
8. Comment sont gérés les certificats ?
9. Quels ports et protocoles sont autorisés ?
10. Qui est responsable de l'ouverture des flux réseau ?

### Informations à collecter

- Diagramme réseau.
- Zones de sécurité.
- Règles de firewall.
- Proxy.
- VPN.
- DNS.
- Certificats.
- Matrice des flux.

**Livrable :** matrice de connectivité réseau.

---

# Slide 16 — Processus métier et cas d'utilisation

## Quels processus souhaitez-vous améliorer avec les agents ?

L'intégration technique doit être guidée par les besoins métier.

### Questions à poser

1. Quels processus métier souhaitez-vous automatiser ?
2. Quelles tâches sont aujourd'hui manuelles ?
3. Quels systèmes sont impliqués dans chaque processus ?
4. Quelles opérations sont uniquement consultatives ?
5. Quelles opérations nécessitent une modification des données ?
6. Quelles opérations nécessitent une validation humaine ?
7. Quels sont les volumes de transactions ?
8. Quelle est la fréquence d'exécution ?
9. Quels sont les délais attendus ?
10. Quels indicateurs permettront de mesurer la valeur apportée ?

### Exemple de cas d'utilisation

**Processus : traitement d'une demande de changement IT**

1. Un utilisateur soumet une demande.
2. Un agent analyse la demande.
3. Un agent consulte les informations dans ServiceNow.
4. Un agent analyse les dépendances techniques.
5. Un workflow vérifie les politiques.
6. Une validation humaine est demandée si nécessaire.
7. Une opération est exécutée dans le système cible.
8. Le résultat est enregistré et audité.

**Livrable :** catalogue des cas d'utilisation et des applications impliquées.

---

# Slide 17 — Volumétrie et performances

## Quels volumes et quelles contraintes de performance ?

### Questions à poser

1. Combien d'utilisateurs pourraient utiliser la plateforme ?
2. Combien d'agents pourraient être exécutés simultanément ?
3. Quel est le volume moyen de transactions ?
4. Quels sont les pics d'activité ?
5. Existe-t-il des fenêtres de maintenance ?
6. Quels sont les temps de réponse attendus ?
7. Certaines APIs ont-elles des quotas spécifiques ?
8. Existe-t-il des limites de concurrence ?
9. Quelles sont les contraintes de disponibilité ?
10. Quels sont les objectifs de reprise après incident ?

### Informations à collecter

- Utilisateurs estimés.
- Nombre d'applications.
- Volume d'appels API.
- Concurrence.
- Volumétrie des données.
- Temps de réponse.
- SLO / SLA.
- RTO / RPO.

**Livrable :** hypothèses de dimensionnement et exigences de performance.

---

# Slide 18 — Supervision, audit et exploitation

## Comment exploitez-vous vos systèmes aujourd'hui ?

### Questions à poser

1. Quels outils de supervision utilisez-vous ?
2. Utilisez-vous Splunk, Datadog, Dynatrace, Azure Monitor ou Grafana ?
3. Disposez-vous d'une plateforme centralisée de logs ?
4. Comment gérez-vous les incidents ?
5. Disposez-vous d'un SOC ?
6. Comment les accès aux applications sont-ils audités ?
7. Existe-t-il des exigences de conservation des logs ?
8. Comment suivez-vous les performances des APIs ?
9. Avez-vous des mécanismes d'alerting ?
10. Comment gérez-vous les changements en production ?

### Informations à collecter

- Outils de monitoring.
- Plateforme de logs.
- SIEM.
- Processus ITSM.
- Politiques de rétention.
- Procédures d'incident.
- Modèle de support.

**Livrable :** architecture d'observabilité et d'exploitation cible.

---

# Slide 19 — Gouvernance, conformité et contraintes réglementaires

## Quelles exigences doivent être respectées ?

### Questions à poser

1. Quelles normes et politiques de sécurité doivent être respectées ?
2. Êtes-vous soumis à des exigences réglementaires particulières ?
3. Existe-t-il une politique interne d'utilisation de l'IA ?
4. Les données doivent-elles rester dans une région spécifique ?
5. Existe-t-il des exigences de chiffrement ou de conservation ?
6. Certaines opérations nécessitent-elles une approbation humaine ?
7. Disposez-vous d'un processus d'évaluation des fournisseurs ?
8. Un audit de sécurité est-il requis avant la mise en production ?
9. Existe-t-il des exigences de traçabilité des décisions automatisées ?
10. Qui valide la conformité de la solution ?

### Parties prenantes à identifier

- RSSI / CISO.
- DPO / Responsable protection des données.
- Architecte d'entreprise.
- Responsable infrastructure.
- Responsable applications.
- Responsable Data.
- Responsable IA.
- Responsable conformité.
- Propriétaire métier.

**Livrable :** registre des exigences de gouvernance et de conformité.

---

# Slide 20 — Environnements et stratégie de déploiement

## Comment intégrer la plateforme dans votre cycle de vie applicatif ?

### Questions à poser

1. Quels environnements sont disponibles ?
2. Disposez-vous d'environnements de développement et de test représentatifs ?
3. Existe-t-il un environnement UAT ?
4. Comment les applications sont-elles déployées ?
5. Utilisez-vous des pipelines CI/CD ?
6. Quels outils de gestion du code source utilisez-vous ?
7. Existe-t-il des contraintes de conteneurisation ?
8. Qui autorise les déploiements en production ?
9. Comment les changements de configuration sont-ils gérés ?
10. Existe-t-il des procédures de rollback ?

### Informations à collecter

- Stratégie de déploiement.
- Pipelines CI/CD.
- Registres de conteneurs.
- Environnements.
- Processus de promotion.
- Gestion des versions.
- Procédures de rollback.

**Livrable :** stratégie de déploiement et d'intégration continue.

---

# Slide 21 — Matrice d'intégration cible

## Synthèse des systèmes à connecter

À l'issue des discussions, nous devons compléter une matrice similaire à celle-ci.

| Système | Besoin | Interface | Authentification | Sensibilité | Priorité |
|---|---|---|---|---|---|
| ServiceNow | Lire et créer des tickets | REST API | OAuth 2.0 | Confidentiel | Haute |
| SAP | Consulter les données métier | API / OData | OAuth / mTLS | Sensible | Haute |
| SharePoint | Rechercher des documents | Microsoft Graph | OAuth 2.0 | Variable | Moyenne |
| GitHub | Lire les repositories et PR | REST API | App Identity | Interne | Haute |
| Databricks | Consulter les données | SQL / API | Workload Identity | Sensible | Moyenne |
| Power BI | Consulter les indicateurs | REST API | OAuth 2.0 | Interne | Moyenne |

*Les systèmes et interfaces présentés sont des exemples à remplacer par ceux du client.*

### Pour chaque intégration, préciser

- Application source.
- Application cible.
- Objectif fonctionnel.
- Type d'opération : lecture, écriture ou événement.
- Interface disponible.
- Méthode d'authentification.
- Permissions nécessaires.
- Sensibilité des données.
- Volumétrie.
- Environnement de test.
- Responsable technique.
- Priorité.

---

# Slide 22 — Architecture d'intégration cible : exemple

## Proposition de principe

```mermaid
flowchart TB
    subgraph Client["Système d'information du client"]
        IDP[Identity Provider]
        APIM[API Management]
        ESB[ESB / iPaaS]
        APPS[Applications métier]
        DATA[Data Platform]
        SEC[Secrets Manager]
        MON[Monitoring / SIEM]
    end

    subgraph Platform["Agent Harness"]
        UI[Frontend]
        CP[Control Plane]
        IAM[IAM and Policy]
        ORCH[Workflow Orchestrator]
        AGENTS[Agent Runtime]
        GW[Integration Gateway]
        CB[Credential Broker]
        OBS[Observability]
    end

    LLM[Approved LLM Providers]

    UI --> CP
    CP --> IDP
    CP --> IAM
    AGENTS --> ORCH
    ORCH --> IAM
    AGENTS --> GW

    GW --> APIM
    GW --> ESB
    GW --> APPS
    GW --> DATA

    CB --> SEC
    AGENTS --> LLM

    GW --> OBS
    CP --> OBS
    OBS --> MON
```

Cette architecture est illustrative. Le choix entre API Management, ESB, connecteurs directs contrôlés ou autres mécanismes dépendra des capacités existantes du client.

---

# Slide 23 — Risques et points de vigilance

## Éléments à identifier avant de commencer

| Risque | Impact potentiel |
|---|---|
| APIs non documentées | Complexité et délais d'intégration. |
| Absence d'environnement de test | Risque sur les systèmes de production. |
| Authentification complexe | Difficulté d'accès sécurisé. |
| Restrictions réseau | Blocage des communications. |
| Données sensibles | Contraintes de traitement et de résidence. |
| Limites API | Dégradation des performances. |
| Systèmes legacy | Besoin d'adaptateurs spécifiques. |
| Absence de gouvernance | Risques opérationnels et sécuritaires. |
| Multiplicité des identités | Complexité de délégation et d'autorisation. |
| Absence de propriétaires identifiés | Retards dans les décisions. |

### Questions de clôture

- Quels sont les principaux obstacles techniques anticipés ?
- Quelles dépendances externes pourraient ralentir le projet ?
- Quelles applications nécessitent une validation spécifique ?
- Quelles contraintes doivent être traitées avant le démarrage ?

---

# Slide 24 — Informations et documents attendus du client

## Documentation à fournir

Pour préparer l'étude d'architecture, nous aurons besoin des éléments suivants, dans la mesure où ils sont disponibles et peuvent être partagés de manière sécurisée.

| # | Document / Information | Priorité |
|---|---|---|
| 1 | Cartographie globale du SI | P1 |
| 2 | Architecture technique et infrastructure | P1 |
| 3 | Inventaire des applications | P1 |
| 4 | Documentation des APIs | P1 |
| 5 | Architecture IAM et SSO | P1 |
| 6 | Politique de sécurité | P1 |
| 7 | Architecture réseau | P1 |
| 8 | Documentation de la plateforme d'intégration | P1 |
| 9 | Architecture des données | P2 |
| 10 | Politique de classification des données | P1 |
| 11 | Standards d'hébergement | P2 |
| 12 | Architecture de supervision | P2 |
| 13 | Politique de gouvernance IA | P1 |
| 14 | Exigences de conformité | P1 |
| 15 | Volumétrie et SLA des applications | P2 |
| 16 | Documentation des processus métier prioritaires | P1 |

**Important :** les documents techniques, identifiants, certificats et secrets doivent être échangés uniquement par les canaux sécurisés approuvés par le client. Aucun mot de passe ou secret ne doit être intégré aux comptes rendus de cet atelier.

---

# Slide 25 — Parties prenantes à mobiliser

## Qui doit participer à l'étude ?

| Profil | Contribution attendue |
|---|---|
| Sponsor métier | Vision, objectifs et priorités. |
| Architecte d'entreprise | Architecture globale du SI. |
| Architecte solution | Architecture d'intégration cible. |
| RSSI / CISO | Sécurité et gestion des risques. |
| Responsable IAM | Identités et permissions. |
| Responsable infrastructure | Hébergement et infrastructure. |
| Responsable réseau | Connectivité et flux. |
| Responsable API / Middleware | Interfaces et intégration. |
| Responsable applicatif | Accès et fonctionnement des applications. |
| Responsable Data | Sources et gouvernance des données. |
| Responsable IA | Stratégie LLM et gouvernance IA. |
| DevOps / SRE | Déploiement et exploitation. |
| DPO / Conformité | Protection des données et conformité. |

---

# Slide 26 — Méthodologie de l'étude d'intégration

## De la découverte à l'architecture cible

```mermaid
flowchart TD
    A[Atelier de découverte]
    B[Collecte documentaire]
    C[Cartographie du SI]
    D[Analyse des applications]
    E[Analyse des interfaces]
    F[Analyse sécurité et IAM]
    G[Analyse des données]
    H[Analyse des contraintes]
    I[Architecture d'intégration cible]
    J[Validation avec le client]
    K[Plan de réalisation]

    A --> B --> C
    C --> D
    D --> E
    E --> F
    F --> G
    G --> H
    H --> I --> J --> K
```

### Étapes proposées

**Étape 1 — Discovery**

Comprendre les besoins et l'environnement.

**Étape 2 — Assessment**

Analyser les applications, les interfaces, les données et les contraintes.

**Étape 3 — Architecture**

Définir les patterns et mécanismes d'intégration.

**Étape 4 — Validation**

Valider les choix avec les équipes techniques et sécurité du client.

**Étape 5 — Delivery Planning**

Établir le périmètre, les dépendances, les estimations et le plan de réalisation.

---

# Slide 27 — Livrables de l'étude

À l'issue de l'étude, nous produirons les livrables suivants :

1. Cartographie du système d'information.
2. Inventaire des applications à intégrer.
3. Catalogue des APIs et interfaces disponibles.
4. Cartographie des flux d'intégration.
5. Architecture IAM et sécurité.
6. Analyse des contraintes réseau.
7. Cartographie des sources de données.
8. Matrice des exigences de sécurité et de conformité.
9. Matrice des intégrations prioritaires.
10. Architecture technique cible.
11. Architecture de déploiement.
12. Analyse des risques et dépendances.
13. Plan de réalisation.
14. Estimation des efforts et des prérequis.

---

# Slide 28 — Conclusion et prochaines étapes

## Construire une intégration maîtrisée

Notre objectif est de proposer une intégration qui respecte :

- Votre architecture existante.
- Vos standards technologiques.
- Vos politiques de sécurité.
- Vos exigences de gouvernance.
- Vos contraintes opérationnelles.
- Vos objectifs métier.

### Prochaines étapes

1. Confirmer les applications prioritaires.
2. Identifier les responsables techniques.
3. Collecter la documentation disponible.
4. Organiser les ateliers techniques complémentaires.
5. Analyser les mécanismes d'intégration.
6. Définir l'architecture cible.
7. Valider les choix avec vos équipes.
8. Préparer le plan de réalisation.

**Message de clôture :**

Nous souhaitons construire une plateforme qui s'intègre naturellement dans votre système d'information, en réutilisant autant que possible vos infrastructures, vos mécanismes d'intégration et vos standards de sécurité existants.

L'objectif est de permettre aux agents IA de créer de la valeur métier tout en conservant votre maîtrise des données, des accès et des opérations.
