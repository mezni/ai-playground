# Enterprise Agent Platform — Product Definition

## 1. Contexte et problème
Les équipes de développement utilisent GitHub Copilot dans VS Code, mais les pratiques, standards, permissions, agents et mesures de valeur sont hétérogènes. La plateforme complète Copilot sans le remplacer et évite la duplication des agents entre équipes.

## 2. Vision
Offrir un service self-service pour découvrir, développer, publier, exécuter et évaluer des agents IA d'entreprise, partagés ou spécialisés, avec gouvernance, traçabilité et intégration sécurisée au SI client.

## 3. Utilisateurs
- Développeur : découvre et invoque les agents depuis Copilot.
- Agent Owner : développe, teste et publie un agent.
- Team Lead : gère les accès et suit les usages de son équipe.
- Approver : autorise des actions sensibles.
- Platform Admin : gère environnements, déploiements et intégrations.
- Security Officer / Auditor : contrôle les décisions et incidents.
- FinOps Analyst : suit coûts et budgets.

## 4. Capacités produit
| Domaine | Capacités cibles |
|---|---|
| Developer Experience | MCP Gateway, découverte, invocation et restitution dans Copilot |
| Catalog & Lifecycle | Manifestes Agent as Code, versions, propriétaires, visibilité, publication |
| Multi-équipes | Agents enterprise/shared/private, autorisations par équipe et ressource |
| Multi-environnements | LOCAL/DEV/TEST/PROD, configuration séparée, promotion et rollback |
| Exécution | Contrat d'exécution, isolation, statuts, idempotence, retries, annulation |
| Workflows | Séquentiel/parallèle/conditionnel, états persistés |
| Human-in-the-Loop | Demandes, décisions, expiration, reprise, revalidation |
| Knowledge & Standards | Documents SI, standards Git versionnés, résolution contextualisée |
| Integrations SI | Tool Gateway et connecteurs API, base, événements, documents |
| Evaluation | Golden datasets, mesures, Quality Gates avant promotion |
| AgentOps | Audit, télémétrie, FinOps, SecurityOps, rapports |
| Portal | Dashboard, catalogue, exécutions, workflows, approbations, puis administration |

## 5. Principes métier
1. L'utilisateur conserve GitHub Copilot ; la plateforme expose des capacités complémentaires.
2. Un agent peut être ajouté sans modifier ni redéployer le Platform Core si les contrats sont respectés.
3. Un agent partagé possède un code commun, mais les exécutions et données restent cloisonnées.
4. Visibilité d'un agent et autorisation d'exécution sont distinctes.
5. Permissions effectives = droits du sujet ∩ permissions approuvées de l'agent ∩ périmètre d'exécution.
6. Les politiques obligatoires ne peuvent pas être désactivées par prompt.
7. Les agents produisent des propositions ; les écritures sensibles passent par un contrôle et, selon la politique, une validation humaine.
8. Les promotions utilisent un même artefact OCI immuable, testé et approuvé.
9. Les documents récupérés sont des données non fiables et respectent les ACL de la source.
10. Chaque exécution est corrélée à son agent, sa version, son équipe, son environnement, ses standards et ses artefacts.

## 6. MVP : vertical slice
- Copilot dans VS Code → MCP stdio → Platform API → Agent Registry minimal → autorisation simple → Standards Resolver Git/YAML → Code Review Agent indépendant → findings JSON → audit SQLite.
- Portail minimal en lecture seule : agents, exécutions et détails ; approbation via API/Swagger si démontrée.
- Deux équipes simulées (Backend, Frontend) et deux environnements (DEV, PROD) après validation du parcours initial.
- Une évaluation déterministe avec Golden Dataset et Quality Gate simple.

### Hors MVP
Temporal, LangGraph imposé, multi-cloud, moteur RAG complet, connecteurs SQL de production, orchestration durable complexe, portail d'administration complet, facturation réelle, haute disponibilité.

## 7. Résultats attendus et indicateurs
| Indicateur | Définition | Cible de pilote proposée |
|---|---|---|
| Parcours E2E | Copilot invoque un agent externe et reçoit des findings | 1 parcours réussi |
| Extensibilité | Ajout d'un second agent sans changement du cœur | Démontré |
| Gouvernance | Refus d'un appel non autorisé | 100 % des cas de test critiques |
| Standards | Changement de règle facultative sans changement de code agent | Démontré |
| Audit | Exécutions et décisions sensibles corrélées | 100 % des cas de test |
| Qualité | Golden Dataset et résultats reproductibles | Rapport PASS/FAIL |
| Valeur | Comparaison avec GitHub Copilot Code Review natif | Mesure qualitative et quantitative |

## 8. Build vs Buy vs Extend
Avant toute nouvelle capacité, comparer avec GitHub Copilot, GitHub Actions, GitHub Advanced Security, GitHub Copilot Code Review et les outils SI déjà disponibles. Documenter couverture, coût, sécurité, limites et effort d'intégration. Privilégier Extend si les capacités natives satisfont déjà le besoin principal.

## 9. Risques et arbitrages
- Tenancy logique et isolation des données à formaliser avant multi-équipes réel.
- Authentification MCP distante et délégation GitHub à valider sur les versions déployées.
- Licence, quotas, coûts et modalités du Copilot SDK à valider avant adoption.
- Données confidentielles, résidence, rétention et sorties LLM soumises aux politiques du client.
- Modèle d'approbation, ownership et séparation des responsabilités à approuver.

## 10. Critère de succès produit
Une équipe publie un agent autonome ; une autre équipe autorisée l'utilise depuis Copilot ; la plateforme applique ses règles, trace l'exécution et expose les résultats sans changement du cœur.
