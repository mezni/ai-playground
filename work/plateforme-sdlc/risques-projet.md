# Registre des risques — Plateforme agentique SDLC & BI

**Client :** Compagnie d’assurance  
**Date :** 2026-12-18  
**Objet :** Risques à surveiller pendant le cadrage, le MVP et l’industrialisation de la plateforme.

---

## 1. Top 10 des risques prioritaires

| ID | Risque | Impact | Probabilité | Priorité | Mitigation principale |
|---|---|---|---|---|---|
| **R1** | **Périmètre MVP trop large** : trop de cas d’usage, trop de sources, trop d’intégrations | Fort | Fort | **Critique** | Cadrer strictement 1 cas SDLC + 1 cas BI, groupes pilotes restreints, timebox MVP |
| **R2** | **Faible adoption utilisateur** : assistance perçue comme peu fiable ou menaçante | Fort | Moyen | **Élevée** | Sponsor actif, utilisateurs pilotes, formation, démo sur cas réels, feedback visible |
| **R3** | **Fuite ou exposition de données sensibles** via prompts, RAG, logs ou réponses | Critique | Moyen | **Critique** | Entra ID/RBAC, security trimming, masquage PII, pas d’entraînement sur données client, audit |
| **R4** | **Hallucinations / réponses non fiables** | Fort | Moyen | **Élevée** | RAG sur sources certifiées, citation des sources, jeu d’évaluation, validation humaine |
| **R5** | **Qualité insuffisante des sources** : code legacy, docs obsolètes, KPI mal définis | Fort | Fort | **Critique** | Audit des sources en amont, glossaire KPI, propriétaires identifiés, priorisation repos/datasets |
| **R6** | **Actions agentiques mal contrôlées** : PR, ticket, pipeline ou modification non voulue | Critique | Moyen | **Critique** | MVP en lecture seule, actions en brouillon, validation humaine, liste blanche d’actions, audit complet |
| **R7** | **Complexité d’intégration Azure / Entra / réseau / APIM** | Fort | Moyen | **Élevée** | POC technique early, validation des App Registrations, APIM, proxy, Private Endpoints, DNS/TLS |
| **R8** | **Coûts IA non maîtrisés** : tokens, recherche, stockage, appels API | Moyen | Fort | **Élevée** | Quotas, budgets, monitoring FinOps, routage modèle, cache, limites par utilisateur/cas d’usage |
| **R9** | **Conformité / auditabilité insuffisante** : logs, rétention, DPA, résidence des données | Critique | Moyen | **Critique** | Revue RSSI/DPO/Juridique, politique de rétention, journalisation immuable, DPA fournisseur |
| **R10** | **Dépendance aux équipes client** : accès, validations, données, disponibilité des experts | Fort | Moyen | **Élevée** | RACI clair, comité hebdomadaire, accès ouverts au démarrage, responsables nommés par source |

---

## 2. Registre détaillé des risques

### 2.1 Risques stratégiques et de gouvernance

| ID | Risque | Conséquence | Mitigation | Owner suggéré |
|---|---|---|---|---|
| G1 | Sponsor insuffisant ou arbitrages lents | Décisions bloquées, perte de temps | Sponsor explicite, comité de pilotage, matrice de décision avec délais | Sponsor DSI / CIO |
| G2 | Objectifs de succès non mesurables | Impossible de démontrer la valeur | Définir KPI adoption, temps gagné, satisfaction, qualité des réponses | Chef de projet + sponsor |
| G3 | Périmètre MVP trop ambitieux | Retard, dilution, déception | MVP restreint, explicitement hors périmètre, backlog contrôlé | Chef de projet |
| G4 | Conflit de priorité entre IT et métiers | Faible adhésion d’un côté | Co-construction du backlog, sponsors IT et métier | Sponsors |
| G5 | Absence de propriétaires pour les sources | Réponses non certifiées, maintenance impossible | Nommer owner par source, documenter responsabilité | Data / App owners |

### 2.2 Risques techniques et d’architecture

| ID | Risque | Conséquence | Mitigation | Owner suggéré |
|---|---|---|---|---|
| T1 | Azure OpenAI / quotas non validés | Blocage du MVP ou coûts imprévus | Vérifier quotas, régions, modèles autorisés, DPA | Équipe Azure / achats |
| T2 | API Management mal configuré | Exposition excessive ou pannes d’accès | Politiques APIM, JWT validation, throttling, monitoring | Plateforme Azure |
| T3 | SSO / RBAC mal mapé | Accès trop large ou utilisateurs bloqués | Groupes Entra validés, rôles applicatifs tests UAT | Admin Entra ID |
| T4 | Réseau / proxy / certificats bloquants | IDE et Teams inaccessibles depuis postes | Tester early sur postes réels, allowlist, device code, certificats internes | Poste de travail / réseau |
| T5 | Complexité RAG sur code legacy | Résultats pauvres ou bruités | Chunking adapté, métadonnées repo/branche/version, tests de pertinence | Équipe IA / dev |
| T6 | Latence LLM élevée | Mauvaise expérience utilisateur | Réponses simples < 10 s, tâches longues asynchrones, cache, routing modèle | Équipe plateforme |
| T7 | Pas de versioning des prompts / agents | Régressions invisibles | Configuration agents versionnée, tests de non-régression | Équipe plateforme |
| T8 | Dépendance à un seul modèle LLM | Risque de capacité, coût ou conformité | Abstraction modèle, profils de modèles, fallback | Architecte |
| T9 | Intégration Power BI / Fabric complexe | Requêtes incorrectes ou performances dégradées | Démarrer sur datasets certifiés, requêtes bornées, test sur périmètre restreint | Responsable BI |
| T10 | Observabilité insuffisante | Difficulté à diagnostiquer incidents et qualité | Azure Monitor, App Insights, logs structurés, alertes | Équipe exploitation |

### 2.3 Risques sécurité, conformité et gouvernance IA

| ID | Risque | Conséquence | Mitigation | Owner suggéré |
|---|---|---|---|---|
| S1 | Données confidentielles envoyées au modèle | Viol de confidentialité | Filtrage PII, règles de masquage, sources autorisées, DPA, pas d’entraînement | RSSI / DPO |
| S2 | Security trimming absent dans le RAG | Utilisateur voit un document non autorisé | Appliquer les droits Entra à l’indexation et à la récupération | RSSI + plateforme |
| S3 | Prompt injection via documents ou code | Action ou réponse manipulée | Désactiver instructions dans documents, garde-fous, validation humaine, tests adversaires | RSSI |
| S4 | Secrets / tokens exposés dans prompts ou logs | Compromission | Key Vault, identités managées, filtrage secrets, revue des logs | RSSI / plateforme |
| S5 | Journalisation insuffisante des actions | Non-conformité, audit impossible | Tracer identité, prompt, sources, décision, action, validateur | RSSI / audit |
| S6 | Données PII dans logs de conversation | Risque RGPD | Rétention courte, masquage, chiffrement, accès restreint aux logs | DPO |
| S7 | Résidence des données non respectée | Non-conformité contractuelle/réglementaire | Valider régions Azure OpenAI et services associés | Juridique / Azure |
| S8 | Actions automatisées non réversibles | Impact applicatif ou métier | Mode assisté, dry-run, validation, rollback | Ops / RSSI |
| S9 | Usage non autorisé par rôle | Élargissement des droits | Matrice d’actions testée en UAT, revue périodique des accès | Admin Entra |
| S10 | Responsabilité IA floue en cas d’erreur | Litige interne | Définir qui valide, qui répond, qui corrige, qui audite | Gouvernance |

### 2.4 Risques liés aux données et à la BI

| ID | Risque | Conséquence | Mitigation | Owner suggéré |
|---|---|---|---|---|
| D1 | Définitions KPI divergentes | Chiffres contradictoires, perte de confiance | Glossaire certifié, propriétaire KPI, versioning des définitions | Data governance |
| D2 | Datasets non certifiés utilisés | Analyses erronées | Liste blanche de datasets, label certifié, validation métier | Responsable BI |
| D3 | RLS/OLS non appliqué dans requêtes générées | Fuite de données métier | Tester les droits dans l’agent BI, exécuter sous identité autorisée | BI + sécurité |
| D4 | Requêtes générées trop coûteuses | Charge sur le DWH / latency | Requêtes bornées, limites, timeout, audit SQL | Data engineer |
| D5 | Dates / filtres / fuseaux mal interprétés | Résultats faux | Règles temporelles explicites, exemples de validation | Expert métier |
| D6 | Refresh / données obsolètes | Décisions sur données périmées | Afficher date de fraîcheur, vérifier last refresh | BI owner |
| D7 | Qualité des données faible | Synthèses trompeuses | Contrôle qualité amont, indicateurs de confiance | Data steward |
| D8 | Utilisateur demande une analyse hors périmètre | Frustration ou risque | Clarifier périmètre, redirection vers dataset certifié | Product owner |

### 2.5 Risques SDLC / DevOps / support

| ID | Risque | Conséquence | Mitigation | Owner suggéré |
|---|---|---|---|---|
| C1 | Code généré de mauvaise qualité | Dette technique accrue | Revue humaine obligatoire, standards de code, tests générés | Lead dev |
| C2 | Code généré non sécurisé | Vulnérabilités | SAST/DAST, politiques de sécurité, revue RSSI | RSSI / DevSecOps |
| C3 | Licences open source non conformes | Risque légal | Politique de dépendances, scanning SBOM/licence | Juridique / Dev |
| C4 | Contexte IDE trop large envoyé au LLM | Fuite possible, coût élevé | Limiter au fichier/sélection, politique d’exclusion | DevEx / RSSI |
| C5 | Actions PR/ticket mal ciblées | Pollution des outils de gestion | Mode brouillon, validation, paramètres explicites | DevOps |
| C6 | Déclenchement pipeline involontaire | Impact production | Interdit en MVP, puis validation + rôle dédié | Ops |
| C7 | Dépendance à un seul expert interne | Transfert de connaissance fragile | Capitalisation via RAG, documentation, binômes | App owner |
| C8 | Repos legacy sans métadonnées | RAG inefficace | Ajouter README, propriétaire, tags, glossaire module | App owners |

### 2.6 Risques adoption / conduite du changement

| ID | Risque | Conséquence | Mitigation | Owner suggéré |
|---|---|---|---|---|
| A1 | Utilisateurs n’osent pas poser de questions | Sous-utilisation | Demos, cas réels, accompagnement, champions | Conduite du changement |
| A2 | Attentes irréalistes (« l’IA fait tout ») | Déception | Clarifier rôle d’assistant, limites, responsabilité humaine | Sponsor / Chef de projet |
| A3 | Peur de remplacement | Résistance | Communication transparente, formation, reconnaissance des usages | RH / management |
| A4 | Pilot non représentatif | Résultats non transposables | Choisir pilotes IT, métier, data, avec profils variés | Chef de projet |
| A5 | Formation insuffisante IDE/Teams | Erreurs d’usage, tickets support | Guides rapides, micro-training, FAQ, support pilote | Formation |
| A6 | Feedback non exploité | Pas d’amélioration continue | Bouton de feedback, analyse hebdomadaire, backlog d’amélioration | Product owner |

### 2.7 Risques livraison et dépendances

| ID | Risque | Conséquence | Mitigation | Owner suggéré |
|---|---|---|---|---|
| P1 | Accès aux environnements client tardifs | Retard de configuration | Checklist d’accès au démarrage, escalade sponsor | Chef de projet |
| P2 | Approbation Teams / App Registration lente | Blocage intégration | Démarrer early, dossier de sécurité prêt, Teams Admin impliqué | Admin M365 |
| P3 | Licences / contrats non validés | Blocage Azure OpenAI / Power BI | Vérifier EA/MCA, licences, DPA dès cadrage | Achats / Juridique |
| P4 | Planning trop optimiste | Quality compromises | Phases, jalons, revues go/no-go, buffer | Chef de projet |
| P5 | Équipes client indisponibles | Décisions retardées | RACI, créneaux réservés, comité régulier | Sponsors |
| P6 | Documentation client inexistante | Cadrage difficile | Entretiens, ateliers, capture des connaissances tacites | Business analyst |

---

## 3. Signaux d’alerte à surveiller

- Le sponsor ne participe pas aux comités ou ne tranche pas les arbitrages.
- Les accès Entra, repos, SharePoint ou Power BI ne sont pas ouverts après la première semaine.
- Aucun propriétaire n’est identifié pour les KPI ou documents clés.
- Les pilotes ne sont pas nommés ou n’utilisent pas la plateforme après 2 semaines.
- Le taux de feedback négatif dépasse 20 % sur les réponses.
- Les réponses ne peuvent pas citer leurs sources.
- Des documents confidentiels apparaissent dans des réponses à des utilisateurs non autorisés.
- Les coûts IA dépassent le budget prévu sur une semaine.
- L’app Teams est bloquée par une policy non identifiée.
- Les utilisateurs demandent des actions en écriture dès le MVP.

---

## 4. Actions immédiates recommandées

1. **Atelier risques** avec Sponsor, RSSI/DPO, Architecte, Responsable BI, DevOps et Chef de projet.
2. **Nommer un owner** pour chaque risque critique et une date de revue.
3. **Valider le périmètre MVP** : 1 cas SDLC + 1 cas BI, sources certifiées uniquement.
4. **Faire un POC technique court** : Entra ID + APIM + RAG sur un repo et un dataset BI.
5. **Créer un jeu d’évaluation** : 20 questions SDLC + 20 questions BI avec réponses attendues.
6. **Décider du niveau d’automatisation** : lecture seule et actions assistées en MVP.
7. **Valider les contraintes de conformité** avec RSSI, DPO et Juridique avant tout traitement réel.
8. **Mettre en place le suivi des risques** dans le comité de pilotage hebdomadaire.

---

## 5. Décisions de risque à acter

| Décision | Recommandation |
|---|---|
| Données utilisables dans le MVP | Sources certifiées uniquement |
| Actions autorisées en MVP | Lecture + brouillons ; pas de déploiement ni modification directe |
| Données sensibles | Masquage PII obligatoire avant LLM si nécessaire |
| Journalisation | 100 % des prompts, sources consultées et actions tracés |
| Résidence des données | Régions Azure validées contractuellement |
| Modèle d’adoption | Groupe pilote restreint avant généralisation |
| Critère d’arrêt du pilote | Feedback négatif élevé, fuite de données, coûts hors budget ou réponses non sourcées |
