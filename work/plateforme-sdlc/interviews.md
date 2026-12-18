# Interviews client — Compréhension de l’environnement

**Client :** Compagnie d’assurance  
**Date :** 2026-12-18  
**Objet :** Liste des entretiens à mener avec le client pour cadrer l’environnement cible de la plateforme agentique SDLC & BI.

---

## 1. Objectif des entretiens

Comprendre :
- l’environnement **Azure / Microsoft 365** du client ;
- le **patrimoine applicatif** et les pratiques SDLC ;
- l’organisation **BI / data** et la gouvernance des KPI ;
- les contraintes **sécurité, conformité, réseau, identité et coûts** ;
- les cas d’usage prioritaires pour le MVP ;
- les parties prenantes et les décisions à acter.

## 2. Organisation recommandée

| Élément | Recommandation |
|---|---|
| Nombre | 12 à 18 entretiens, selon la taille de l’organisation |
| Durée | 45 à 90 min par entretien |
| Format | Entretien semi-directif + prise de notes structurée |
| Participants | 1 à 3 interlocuteurs par entretien |
| Sortie | Compte-rendu validé + éléments ajoutés au registre des décisions |

### Livrables attendus à la fin des interviews
- Cartographie des parties prenantes
- Inventaire des applications et sources de connaissance
- Cartographie SDLC / DevOps / BI
- Contraintes sécurité, identité, réseau et conformité
- Liste des cas d’usage MVP avec exemples de questions
- Liste des risques et hypothèses à valider
- Décisions d’architecture à acter

---

## 3. Liste des interviews

### Vague 1 — Vision, governance et contraintes structurantes

| # | Interlocuteur | Objectif | Thèmes clés | Livrable |
|---:|---|---|---|---|
| 1 | **Sponsor DSI / CIO** | Comprendre la vision, les prioritités et le périmètre attendu | Vision IA, objectifs métier, budget, sponsors, indicateurs de succès, calendrier | Cadrage stratégique et critères de réussite |
| 2 | **Directeur architecture / architecte entreprise** | Identifier les standards et contraintes d’architecture | Référentiel d’architecture, patterns d’intégration, API, événements, environnements | Contraintes d’architecture cible |
| 3 | **Équipe plateforme Azure / Cloud** | Comprendre le socle Azure existant | Tenant, subscriptions, landing zones, VNet, APIM, App Service/AKS, quotas Azure OpenAI | Schéma Azure cible et contraintes de déploiement |
| 4 | **Responsable identité / Entra ID admin** | Clarifier l’authentification et les droits | SSO, MFA, Conditional Access, groupes, App Registrations, service principals, permissions Graph | Modèle Entra ID / RBAC |
| 5 | **RSSI / CISO + DPO / conformité** | Identifier les exigences sécurité et conformité | Classification des données, PII, RGPD, rétention, audit, restriction des modèles, threat model, prompt injection | Matrice sécurité & conformité |
| 6 | **FinOps / achats / licensing** | Comprendre le modèle de coût et les limites de licence | Licences Microsoft, quotas Azure OpenAI, budget, chargeback, coût par cas d’usage | Enveloppe coûts et contraintes contractuelles |

### Vague 2 — Patrimoine applicatif, SDLC et exploitation

| # | Interlocuteur | Objectif | Thèmes clés | Livrable |
|---:|---|---|---|---|
| 7 | **Responsable portefeuille applicatif / owner applications** | Inventorier le patrimoine applicatif | Applications critiques, langages, age, dépendances, propriétaires, dette technique, documentation | Inventaire applicatif priorisé |
| 8 | **Lead développeur / équipe dev interne** | Comprendre les pain points du développement | Repos, langages, revue de code, standards, génération de code, legacy, onboarding | Cas d’usage SDLC et exemples de prompts |
| 9 | **Responsable DevOps / CI-CD / SRE** | Comprendre les pipelines et environnements | Azure DevOps/GitHub, builds, releases, approvals, IaC, secrets, rollback, déploiements | Cartographie CI/CD et contraintes d’action |
| 10 | **Équipe support / exploitation / run** | Comprendre le diagnostic et la maintenance | Ticketing, incidents, logs, monitoring, runbooks, astreinte, SLA | Cas d’usage support et sources de diagnostic |
| 11 | **Responsable QA / test** | Comprendre la stratégie qualité | Tests unitaires/intégration, couverture, données de test, environnements de test, quality gates | Cas d’usage QA et exigences de validation |
| 12 | **Responsable documentation / knowledge manager** | Identifier les sources de connaissance interne | SharePoint, Wiki, Confluence, docs techniques, procédures, fraîcheur, propriétaires | Inventaire des sources documentaires |

### Vague 3 — BI, données et utilisateurs métiers

| # | Interlocuteur | Objectif | Thèmes clés | Livrable |
|---:|---|---|---|---|
| 13 | **Responsable BI / Power BI / Fabric admin** | Comprendre la plateforme BI et les accès | Workspaces, datasets, semantic models, refresh, RLS/OLS, API Power BI/Fabric, licences | Cartographie BI et contraintes d’accès |
| 14 | **Data architect / data engineer / DWH owner** | Comprendre les sources analytiques | SQL, Synapse, Fabric, Lake, modèles de données, qualité, performance, accès en lecture | Schéma des sources de données |
| 15 | **Data governance / Purview / data steward** | Clarifier la gouvernance de la donnée | Catalogue, lineage, glossaire, classification, qualité, ownership, définitions KPI | Glossaire KPI et règles de gouvernance |
| 16 | **Expert métier — Sinistres** | Comprendre les besoins analytics métier | Taux de sinistralité, délais de traitement, fraude, régions, produits, questions récurrentes | Cas d’usage BI sinistres |
| 17 | **Expert métier — Souscription / Tarification / Finance** | Comprendre les autres besoins décisionnels | Indicateurs, reporting, prévisions, comparaisons, anomalies, décisions | Cas d’usage BI complémentaires |

### Vague 4 — Adoption, outils utilisateurs et industrialisation

| # | Interlocuteur | Objectif | Thèmes clés | Livrable |
|---:|---|---|---|---|
| 18 | **Admin Microsoft Teams / M365** | Valider l’intégration Teams et les politiques | Catalogue d’apps, approbation bot, SSO Teams, permissions, policies, appareils | Plan de déploiement Teams |
| 19 | **Responsable poste de travail / IDE / DevEx** | Comprendre les contraintes IDE et réseau | VS Code, JetBrains, extensions internes, proxy, certificats, VPN, device compliance | Plan de déploiement IDE |
| 20 | **Responsable conduite du changement / formation** | Préparer l’adoption | Populations cibles, formation, communication, feedback, sponsors locaux, métriques d’adoption | Plan d’adoption et de formation |
| 21 | **Utilisateurs pilotes IT et métier** | Valider les besoins réels et la UX | Tâches quotidiennes, irritants, exemples de questions, niveau de confiance attendu | Backlog MVP et scénarios UAT |
| 22 | **Juridique / contrats / audit interne** | Valider les contraintes légales et d’audit | DPA, résidence des données, conservation des logs, responsabilité, auditabilité | Exigences légales et d’audit |

---

## 4. Trame commune à tous les entretiens

### Questions transverses
1. Quels sont vos 3 principaux irritants aujourd’hui ?
2. Quelles tâches sont les plus répétitives ou chronophages ?
3. Quels outils utilisez-vous quotidiennement ?
4. Quelles données ou systèmes sont sensibles / interdits d’accès ?
5. Qui possède la donnée ou le document et qui valide son exactitude ?
6. Quelles décisions aimeriez-vous prendre plus rapidement ?
7. Quels exemples de questions ou demandes pourriez-vous poser à l’assistant ?
8. Quelles actions souhaitez-vous automatiser, et lesquelles doivent rester validées par un humain ?
9. Quels indicateurs prouveraient que la plateforme apporte de la valeur ?
10. Quelles contraintes avez-vous déjà rencontrées avec des projets IA ou Cloud similaires ?

### Informations à collecter systématiquement
- Noms des systèmes et outils
- URLs / endpoints / référentiels
- Types de données et niveaux de sensibilité
- Propriétaires et contacts
- Volumes approximatifs (utilisateurs, applications, documents, rapports)
- Contraintes d’accès et de réseau
- Exemples réels de demandes ou incidents
- Documents / schémas existants
- Décisions déjà prises et décisions encore ouvertes

---

## 5. Documents à demander avant les entretiens

- Schéma Azure / landing zone / réseau
- Liste des subscriptions et environnements
- Inventaire du portefeuille applicatif
- Liste des repos et outils SDLC
- Exemple de pipeline CI/CD
- Liste des workspaces Power BI / Fabric et datasets clés
- Glossaire des KPI ou documentation métier
- Politique de sécurité / classification des données
- Politique Entra ID / Conditional Access / groupes
- Politique Teams / catalogue d’applications
- Exemples de tickets incidents et de runbooks
- Exemples de documents SharePoint/Wiki/Confluence

---

## 6. Synthèse à produire après les entretiens

### 6.1 Grille de synthèse

| Thème | Ce que nous avons appris | Contraintes | Décisions à prendre | Owner |
|---|---|---|---|---|
| Azure / infrastructure |  |  |  |  |
| Identité / accès |  |  |  |  |
| Sécurité / conformité |  |  |  |  |
| SDLC / DevOps |  |  |  |  |
| BI / données |  |  |  |  |
| Outils utilisateurs |  |  |  |  |
| Cas d’usage MVP |  |  |  |  |

### 6.2 Décisions minimales à obtenir
1. Périmètre MVP : quels applications / domaines / sources ?
2. Cas d’usage prioritaires : 1 SDLC + 1 BI minimum.
3. Canaux MVP : portail web, IDE, Teams ou combinaison ?
4. Sources autorisées en lecture : repos, docs, datasets BI.
5. Actions autorisées : conseil seul ou actions assistées ?
6. Modèle de sécurité : groupes Entra, rôles, masquage PII, audit.
7. Contraintes réseau : public sécurisé ou privé/Private Endpoints.
8. Indicateurs de succès et groupes pilotes.
