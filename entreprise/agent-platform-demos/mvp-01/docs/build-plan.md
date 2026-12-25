# Enterprise Agent Platform — Plan de réalisation

## 1. Stratégie
Construire une **vertical slice** démontrable avant les capacités avancées. Chaque phase livre du code, des tests, des contrats et une preuve de valeur. Les estimations sont indicatives, à recalibrer après inspection des scaffolds et du SI client.

## 2. Préparation (S0, 1 semaine indicative)
- Inventorier les scaffolds existants (`agent-platform-mcp.zip`, etc.) et leurs 8 tests historiques ; rejouer les tests dans le contexte actuel.
- Atelier Build vs Buy vs Extend avec Copilot Code Review, GitHub Actions, outils sécurité et infrastructure SI.
- Décider du périmètre du pilote, du modèle d'équipe, des données autorisées et de l'hébergement.
- Livrables : ADR initiaux, backlog priorisé, matrice risques/contrôles, démonstration cible.

## 3. Phases
| Phase | Durée indicative | Livrables | Critère de sortie |
|---|---:|---|---|
| P1 Foundation | 1–2 sem. | FastAPI, modules Clean Architecture, contrats JSON, CI, import-linter | Tests et règles d'import passent |
| P2 SDK & Catalog | 1–2 sem. | `agent-sdk-python`, `agent.yaml`, registre et découverte | Agent externe ajouté sans changer le cœur |
| P3 MCP & pilote | 1–2 sem. | MCP stdio, Code Review Agent, standards YAML, findings | Invocation Copilot de bout en bout |
| P4 Sécurité & équipes | 2–3 sem. | Entra ID/OIDC, rôles, Team Registry, Policy Engine | Accès inter-équipes refusé |
| P5 Exécution durable | 2–3 sem. | PostgreSQL, Outbox, worker, statuts, retries, OCI | Reprise après panne testée |
| P6 Environnements & GitOps | 1–2 sem. | DEV/TEST/PROD, promotion par digest, rollback | Promotion sans rebuild |
| P7 Workflows & HITL | 2–3 sem. | Workflow Registry, orchestrateur, Approval Manager | Pause/reprise et refus vérifiés |
| P8 Connecteurs & Knowledge | 2–3 sem. | Tool Gateway, GitHub/API, documents et ACL | Accès SI autorisé, refus audité |
| P9 Evaluation & AgentOps | 2–3 sem. | Golden Dataset, Quality Gates, audit, usage/cost | Promotion bloquée sur échec critique |
| P10 Portail & hardening | 2–4 sem. | React portal, supervision, sécurité, charge, exploitation | UAT et go/no-go documentés |

Les phases peuvent se chevaucher. Total séquentiel indicatif : **16 à 27 semaines**, hors délais d'approbation et intégrations complexes. Pour une première démo locale, viser **2 à 5 jours** si les prérequis MCP/Copilot sont disponibles.

## 4. MVP : découpage en incréments
### M0 — Démonstration locale
- FastAPI + MCP stdio + agent Python en sous-processus.
- Catalogue JSON, standards YAML, SQLite audit, tests pytest/unittest.
- Findings `SEC-001` et règle facultative `QUAL-001` ; comparaison avec code corrigé.

### M1 — Multi-équipes
- Team Registry minimal et visibilité enterprise/shared/private.
- Deux équipes fictives, deux agents, droits et standards par équipe.
- Test : équipe non autorisée reçoit 403 ; audit conserve équipe et contexte.

### M2 — Workflow et validation
- Trois agents (Security, Architecture, Test Quality), consolidation déterministe.
- Approbation persistée ; décision humaine via API ; reprise sans double publication.

### M3 — Production readiness
- Entra ID, GitHub App/OAuth adapté, OCI, PostgreSQL/Outbox, connecteurs sécurisés.
- Évaluation de sécurité, monitoring, runbook, plan de rollback et tests de charge.

## 5. Quality Gates CI/CD
1. Lint/format (Ruff) et import-linter.
2. Tests unitaires et contractuels (SDK/manifeste).
3. Scans secrets (Gitleaks), SAST (Semgrep), dépendances et image (Trivy).
4. Golden Dataset + seuils de qualité par agent.
5. Tests d'autorisation, isolation et prompt injection.
6. Signature/provenance d'image et promotion du digest immuable.
7. Approbation humaine pour les changements sensibles en PROD.

## 6. Responsabilités proposées
| Rôle | Responsabilité |
|---|---|
| Platform Team | API, catalogues, sécurité transverse, runtime, CI |
| Agent Owners | Agent, manifeste, tests, datasets, documentation |
| Security/IAM | Politiques, identités, accès SI, revue sécurité |
| SI Integration Team | API/connecteurs, réseaux, secrets, contrats |
| QA/Architecture | Critères d'acceptation, évaluation, ADR |
| Operations/FinOps | Observabilité, coûts, budgets, exploitation |
| Approvers | Décisions humaines documentées |

## 7. Risques, dépendances et décisions ouvertes
- Versions réelles de VS Code/Copilot et support MCP distant.
- Licences, quotas, coûts du Copilot SDK et conditions de Cloud Agent.
- GitHub Enterprise Cloud/Server, identité déléguée, GitHub App.
- Résidence, classification, rétention et restrictions d'accès aux documents.
- Réseau privé et hébergement Azure Container Apps vs Kubernetes.
- Critères chiffrés de performance, coût, disponibilité, RPO/RTO.

## 8. Démo d'acceptation (15 minutes)
1. Découverte d'un agent partagé depuis Copilot.
2. Revue d'un fichier contenant un secret fictif et un TODO.
3. Correction et seconde revue ; audit des deux exécutions.
4. Changement d'une règle facultative sans modifier l'agent.
5. Refus d'accès d'une équipe non autorisée.
6. Workflow multi-agents ; approbation/rejet et état persistant.
7. Rapport d'évaluation et aperçu du coût estimé, clairement étiqueté.

## 9. Definition of Done
Code versionné, tests automatisés, documentation des contrats, contrôle d'accès testé, logs sans secrets, traçabilité, guide de déploiement, procédure de retour arrière et démonstration reproductible.
