# Enterprise Agent Platform — Backlog de User Stories

## Convention
Priorités : **M** Must, **S** Should, **C** Could. Estimations initiales en Story Points (SP), à confirmer par l'équipe ; ne représentent pas des jours-homme. Les stories marquées M constituent le socle prioritaire, certaines relevant du MVP étendu.

## Epic E1 — Developer Experience & MCP
### US-001 — Découvrir les agents (M, 3 SP)
**En tant que** développeur, **je veux** lister depuis GitHub Copilot les agents accessibles **afin de** sélectionner une capacité approuvée.
- Étant donné un utilisateur authentifié, quand `list_agents` est invoqué, alors seuls les agents visibles et autorisés sont retournés.
- Le résultat inclut nom, version, description et capacités.

### US-002 — Invoquer un agent (M, 5 SP)
**En tant que** développeur, **je veux** lancer un Code Review Agent depuis Copilot **afin de** recevoir des findings structurés.
- L'invocation traverse MCP et Platform API ; un `executionId` est retourné.
- Les findings contiennent règle, sévérité, message et localisation si disponible.

### US-003 — Consulter une exécution (M, 3 SP)
**En tant que** développeur, **je veux** connaître le statut et le résultat d'une exécution **afin de** poursuivre mon travail.
- Consultation par identifiant ; états valides ; accès non autorisé refusé.

## Epic E2 — Agent Catalog & SDK
### US-004 — Déclarer un agent (M, 5 SP)
**En tant que** propriétaire d'agent, **je veux** déclarer mon agent dans `agent.yaml` **afin de** publier ses capacités et permissions.
- Validation du schéma, de la version et des champs requis ; manifeste invalide rejeté.

### US-005 — Ajouter un agent indépendant (M, 5 SP)
**En tant que** propriétaire, **je veux** enregistrer un nouvel agent **afin de** le rendre disponible sans redéployer le cœur.
- Nouvel agent détecté via registre ; aucun changement de code Platform Core.

### US-006 — Versionner et déprécier (S, 3 SP)
**En tant que** administrateur, **je veux** gérer les versions et états d'agents **afin de** contrôler leur cycle de vie.
- Versions immuables ; états et historique consultables.

## Epic E3 — Équipes, sécurité et gouvernance
### US-007 — Gérer les périmètres d'équipe (M, 5 SP)
**En tant que** Team Lead, **je veux** attribuer des agents enterprise/shared/private **afin de** contrôler leur usage.
- Visibilité distincte de l'autorisation ; refus d'accès inter-équipes.

### US-008 — Autoriser une exécution (M, 5 SP)
**En tant que** Security Officer, **je veux** vérifier sujet, agent, action, ressource et environnement **afin de** limiter les privilèges.
- Un appel non autorisé est bloqué avant exécution ; décision auditée.

### US-009 — Authentifier via IAM client (S, 8 SP)
**En tant que** administrateur, **je veux** intégrer Entra ID/OIDC **afin de** utiliser les identités d'entreprise.
- Validation du jeton, des rôles et du contexte ; aucun `teamId` déclaratif n'accorde des droits.

## Epic E4 — Standards & Knowledge
### US-010 — Résoudre les standards (M, 5 SP)
**En tant que** agent, **je veux** recevoir les standards applicables **afin de** analyser selon le contexte.
- Résolution selon équipe, agent, langage et environnement ; snapshot versionné.

### US-011 — Protéger les règles obligatoires (M, 3 SP)
**En tant que** responsable sécurité, **je veux** empêcher leur désactivation **afin de** maintenir la conformité.
- Désactivation d'une règle obligatoire refusée ; règle facultative modifiable selon autorisation.

### US-012 — Rechercher les documents autorisés (S, 8 SP)
**En tant que** agent, **je veux** interroger le Knowledge Service **afin de** obtenir du contexte documentaire fiable.
- Résultats filtrés par ACL ; références et versions incluses ; prompt injection traitée comme donnée.

## Epic E5 — Exécution et environnements
### US-013 — Exécuter un agent isolé (M, 8 SP)
**En tant que** plateforme, **je veux** démarrer un runtime contrôlé **afin de** isoler la logique des agents.
- Timeout, limites et permissions appliqués ; résultat structuré ; pas de secrets exposés.

### US-014 — Suivre et reprendre une exécution (S, 8 SP)
**En tant que** opérateur, **je veux** persister états et tentatives **afin de** gérer les pannes.
- Outbox transactionnelle ; consommateur idempotent ; reprises testées.

### US-015 — Promouvoir entre environnements (S, 5 SP)
**En tant que** administrateur, **je veux** promouvoir un digest OCI DEV → TEST → PROD **afin de** garantir la reproductibilité.
- Même digest ; Quality Gate et approbation vérifiés ; rollback documenté.

## Epic E6 — Orchestration et approbations
### US-016 — Exécuter un workflow multi-agents (S, 8 SP)
**En tant que** développeur, **je veux** combiner Security, Architecture et Test Quality **afin de** obtenir une revue consolidée.
- Étapes parallèles ; sorties validées ; résultats consolidés sans doublons injustifiés.

### US-017 — Suspendre pour validation humaine (S, 8 SP)
**En tant que** approbateur, **je veux** examiner une action sensible **afin de** l'approuver ou la rejeter.
- État `waiting_approval` persisté ; identité de l'approbateur vérifiée ; expiration gérée.

### US-018 — Reprendre après décision (S, 5 SP)
**En tant que** plateforme, **je veux** reprendre après approbation **afin de** exécuter uniquement l'action validée.
- Hash du contenu et commit vérifiés ; permissions revérifiées ; double décision sans double effet.

## Epic E7 — Intégration SI
### US-019 — Consommer une API autorisée (S, 5 SP)
**En tant que** agent, **je veux** utiliser une capacité métier via Tool Gateway **afin de** interroger le SI sans secret direct.
- Connecteur REST versionné ; permission par opération/ressource ; audit.

### US-020 — Consulter une source SQL contrôlée (C, 5 SP)
**En tant que** agent métier, **je veux** lire une donnée via connecteur **afin de** éviter les requêtes SQL arbitraires.
- Requête paramétrée ; accès lecture seule ; données filtrées.

## Epic E8 — Évaluation et AgentOps
### US-021 — Évaluer un agent (M, 5 SP)
**En tant que** Agent Owner, **je veux** lancer un Golden Dataset **afin de** mesurer les régressions.
- Cas attendus/obtenus ; Precision/Recall/F1 si applicables ; rapport PASS/FAIL.

### US-022 — Bloquer une promotion non conforme (S, 5 SP)
**En tant que** Security Officer, **je veux** un Quality Gate **afin de** empêcher une version risquée d'atteindre PROD.
- Échec de sécurité critique bloque la promotion ; décision conservée.

### US-023 — Auditer les opérations (M, 5 SP)
**En tant que** auditeur, **je veux** consulter les exécutions et décisions **afin de** retracer les responsabilités.
- Événements sensibles persistés ; corrélation ; filtrage d'accès ; aucun secret en clair.

### US-024 — Mesurer les coûts (S, 5 SP)
**En tant que** analyste FinOps, **je veux** répartir les consommations par équipe, agent et environnement **afin de** suivre les budgets.
- Tokens/compute et coût estimé vs réel distincts ; absence de double comptage workflow.

### US-025 — Détecter les violations (S, 5 SP)
**En tant que** Security Officer, **je veux** recevoir les refus et alertes **afin de** investiguer les risques.
- Événements corrélés ; export SIEM possible ; accès restreint.

## Epic E9 — Enterprise Agent Portal
### US-026 — Dashboard global (M, 5 SP)
**En tant que** responsable de plateforme, **je veux** voir les KPI **afin de** superviser l'activité.
- Nombre d'agents, exécutions, échecs et approbations ; filtres équipe/environnement.

### US-027 — Catalogue Web (M, 3 SP)
**En tant que** développeur, **je veux** consulter les fiches agents **afin de** comprendre leurs capacités.
- Propriétaire, version, visibilité et documentation affichés selon autorisation.

### US-028 — Monitor d'exécutions (M, 5 SP)
**En tant que** utilisateur, **je veux** filtrer et consulter les exécutions **afin de** comprendre leurs résultats.
- Liste, statut, détail, findings et identifiant corrélé ; lecture seule.

### US-029 — Monitor des workflows (S, 5 SP)
**En tant que** utilisateur, **je veux** voir les étapes d'un workflow **afin de** localiser les blocages.
- États par étape, durées et liens vers résultats ; accès filtré.

### US-030 — Centre d'approbation (S, 8 SP)
**En tant que** approbateur, **je veux** approuver ou rejeter depuis le portail **afin de** débloquer un workflow.
- Éléments de preuve visibles ; décisions authentifiées ; double soumission idempotente.

### US-031 — Administration des intégrations (C, 8 SP)
**En tant que** administrateur, **je veux** consulter les connecteurs et leurs environnements **afin de** contrôler les dépendances SI.
- Métadonnées et statuts visibles ; aucun secret affiché.

## Synthèse indicative
| Epic | Stories | SP |
|---|---:|---:|
| E1 Developer Experience | 3 | 11 |
| E2 Catalog & SDK | 3 | 13 |
| E3 Gouvernance | 3 | 18 |
| E4 Knowledge | 3 | 16 |
| E5 Exécution | 3 | 21 |
| E6 Workflow/HITL | 3 | 21 |
| E7 Intégration SI | 2 | 10 |
| E8 Evaluation/AgentOps | 5 | 25 |
| E9 Portal | 6 | 34 |
| **Total** | **31** | **169** |

## Ordre recommandé
- **Pilote technique** : US-001, 002, 003, 004, 005, 010, 011, 021, 023.
- **MVP étendu multi-équipes** : US-007, 008, 013, 026, 027, 028.
- **Industrialisation** : identité réelle, durabilité, environnements, workflows, HITL, connecteurs, Quality Gates et AgentOps avancé.

> Les stories sont des propositions initiales. L'estimation de 169 SP couvre un périmètre bien plus large que les 51 SP historiquement envisagés pour le seul portail ; elle ne les remplace pas comme baseline validée.
