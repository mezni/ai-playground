# Agent Harness — Développement d'une fonctionnalité de facturation avec des agents IA depuis VS Code

## Présentation d'un cas d'usage client

---

## Slide 01 — Titre

# Développer une nouvelle fonctionnalité dans une application de facturation avec Agent Harness

**Du besoin métier à la Pull Request, directement depuis VS Code.**

Une approche de développement assisté par une équipe d'agents IA spécialisés, orchestrés, gouvernés et supervisés par Agent Harness.

---

## Slide 02 — Objectif de la démonstration

Nous allons illustrer comment un développeur peut demander l'ajout d'une fonctionnalité dans une application de facturation existante, sans quitter son environnement de développement.

Le scénario couvre :

1. La formulation du besoin dans VS Code.
2. L'analyse du projet et du code existant.
3. La conception de la solution technique.
4. La génération et la modification du code.
5. L'exécution des tests automatisés.
6. La correction des anomalies détectées.
7. La revue du code et les contrôles de sécurité.
8. La création d'une branche et l'ouverture d'une Pull Request.
9. La validation finale par un développeur humain.

**Message clé :** le développeur exprime le besoin et supervise le résultat. Agent Harness organise le travail des agents et contrôle les opérations qu'ils peuvent réaliser.

---

## Slide 03 — Le scénario métier

### Application existante : Billing Application

Notre client dispose déjà d'une application permettant de gérer :

- Les clients.
- Les contrats et abonnements.
- Les factures.
- Les paiements.
- Les taxes.
- Les rapports financiers.

### Nouveau besoin métier

Le département financier souhaite ajouter une fonctionnalité :

**Permettre aux utilisateurs de télécharger les factures au format PDF directement depuis la liste des factures.**

Les règles métier sont les suivantes :

- Chaque facture doit pouvoir être téléchargée en PDF.
- Le PDF doit contenir les informations officielles de la facture.
- Seuls les utilisateurs autorisés peuvent télécharger une facture.
- Le téléchargement doit respecter les permissions du client concerné.
- Une facture annulée doit être clairement identifiée.
- L'action doit être journalisée.
- Les tests automatisés doivent couvrir les cas nominaux et les cas d'erreur.

### Résultat attendu

Une fonctionnalité intégrée à l'application existante, testée et proposée sous forme de Pull Request.

---

## Slide 04 — Expérience du développeur dans VS Code

Le développeur travaille dans son environnement habituel.

Il ouvre le repository de l'application de facturation dans VS Code.

Il dispose d'une interface Agent Harness intégrée à son environnement :

- Sélection d'un projet.
- Consultation des agents disponibles.
- Sélection d'un workflow.
- Saisie d'une demande métier.
- Suivi de l'exécution.
- Consultation des résultats.
- Validation des actions nécessitant une approbation.

### Exemple de demande

> Ajouter une fonctionnalité permettant de télécharger une facture au format PDF depuis la liste des factures.
>
> Respecter l'architecture existante, les conventions de développement, les règles de sécurité et les tests du projet.
>
> Implémenter la fonctionnalité, exécuter les tests et préparer une Pull Request. Ne pas fusionner la Pull Request.

Le développeur n'a pas besoin de décrire manuellement chaque fichier à modifier. Les agents vont analyser le contexte du repository avant de proposer une solution.

---

## Slide 05 — Vue d'ensemble de l'architecture

```mermaid
flowchart TB
    DEV["Développeur"]
    VSC["VS Code<br/>Agent Harness Extension"]

    subgraph AH["Agent Harness Platform"]
        API["Control Plane API"]
        IAM["Identity & Access Management"]
        ORCH["Workflow Orchestrator"]
        POLICY["Policy & Guardrails"]
        REG["Agent Registry"]
        OBS["Observability & Audit"]
    end

    subgraph EXEC["Agent Execution Environment"]
        WORKER["Agent Workers"]
        ANALYST["Requirements Agent"]
        ARCH["Architecture Agent"]
        DEVAG["Developer Agent"]
        TEST["Testing Agent"]
        REVIEW["Code Review Agent"]
    end

    subgraph INT["Enterprise Integration Layer"]
        GIT["Git Provider Connector"]
        REPO["Repository Access"]
        CI["CI/CD Integration"]
    end

    subgraph EXT["Client Environment"]
        GITPLAT["GitHub / GitLab"]
        CODE["Source Code Repository"]
        PIPE["CI Pipelines"]
    end

    DEV --> VSC
    VSC --> API
    API --> IAM
    API --> ORCH
    ORCH --> POLICY
    ORCH --> REG
    ORCH --> WORKER

    WORKER --> ANALYST
    WORKER --> ARCH
    WORKER --> DEVAG
    WORKER --> TEST
    WORKER --> REVIEW

    DEVAG --> GIT
    TEST --> GIT
    REVIEW --> GIT
    GIT --> REPO
    REPO --> GITPLAT
    GITPLAT --> CODE
    GITPLAT --> PIPE

    ORCH --> OBS
    WORKER --> OBS
```

**Principe architectural :**

VS Code est le point d'interaction du développeur. Il ne constitue pas le moteur d'exécution des agents.

Agent Harness gère les agents, l'orchestration, les politiques, les autorisations et le suivi des exécutions. L'Enterprise Integration Layer contrôle les interactions avec le repository et les autres systèmes du client.

---

## Slide 06 — Les composants de la solution

| Composant | Responsabilité |
|---|---|
| VS Code Extension | Interface développeur |
| Agent Harness API | Point d'entrée des demandes |
| Agent Registry | Catalogue des agents disponibles |
| Agent Runtime | Exécution individuelle des agents |
| Workflow Engine | Coordination des agents |
| Policy Engine | Vérification des permissions et politiques |
| Integration Layer | Accès contrôlé aux systèmes externes |
| Git Connector | Opérations GitHub ou GitLab |
| Execution Workers | Exécution des tâches longues |
| Observability | Suivi, traces et audit |
| LLM Gateway | Accès contrôlé aux modèles IA |

Chaque composant a une responsabilité clairement définie.

L'agent ne se connecte pas directement aux systèmes d'entreprise et ne possède pas directement les credentials nécessaires.

---

## Slide 07 — Comment les agents sont-ils conçus ?

Les agents sont des composants spécialisés, définis de manière déclarative.

Un agent possède :

- Une identité et un rôle.
- Une mission précise.
- Des instructions.
- Un modèle IA autorisé.
- Une liste de capacités et d'outils.
- Des limites d'exécution.
- Des contrats d'entrée et de sortie.
- Des permissions définies par les politiques de la plateforme.

Les définitions sont versionnées et stockées dans un catalogue.

### Exemple : Developer Agent

```yaml
---
name: billing-developer
version: "1.0.0"
description: Implements approved billing application changes.

role: software_developer

responsibilities:
  - Understand existing code
  - Implement approved technical changes
  - Follow repository conventions
  - Add or update automated tests
  - Prepare a pull request

tools:
  - repository.read
  - repository.search
  - repository.branch.create
  - repository.file.read
  - repository.file.write
  - repository.commit.create
  - repository.push

limits:
  max_iterations: 20
  max_tool_calls: 50
  execution_timeout_seconds: 1800

restrictions:
  - Cannot approve pull requests
  - Cannot merge pull requests
  - Cannot modify production permissions
  - Cannot access unapproved repositories
---
```

La définition décrit le comportement attendu. Elle ne contient pas le code du moteur d'exécution.

Les permissions effectives sont également contrôlées par les politiques de la plateforme. Le fichier YAML ne peut pas accorder lui-même des privilèges.

---

## Slide 08 — Une équipe d'agents spécialisés

Nous ne demandons pas à un seul agent de tout faire.

Nous organisons une équipe composée de plusieurs agents spécialisés.

| Agent | Responsabilité |
|---|---|
| Requirements Agent | Comprendre et structurer le besoin |
| Architecture Agent | Analyser l'architecture existante et proposer la solution |
| Developer Agent | Modifier le code et implémenter la fonctionnalité |
| Testing Agent | Exécuter et compléter les tests |
| Code Review Agent | Analyser la qualité et les risques du code |
| Security Agent | Vérifier les aspects de sécurité |

### Pourquoi plusieurs agents ?

- Chaque agent possède un périmètre de responsabilité clair.
- Les instructions peuvent être adaptées à son rôle.
- Les permissions peuvent être limitées.
- Les résultats sont contrôlables.
- Les agents peuvent être réutilisés dans différents workflows.

La spécialisation facilite la gouvernance et la maintenance de la plateforme.

---

## Slide 09 — Le workflow global

```mermaid
flowchart TD
    A["Développeur soumet sa demande<br/>depuis VS Code"]
    B["Analyse des exigences"]
    C["Analyse du repository"]
    D["Proposition de conception technique"]
    E{"Validation humaine<br/>de la solution"}
    F["Création de la branche"]
    G["Implémentation du code"]
    H["Création et exécution des tests"]
    I{"Tests réussis ?"}
    J["Analyse et correction des erreurs"]
    K["Revue du code et sécurité"]
    L{"Revue satisfaisante ?"}
    M["Préparation du commit"]
    N["Push de la branche"]
    O["Création de la Pull Request"]
    P["Validation par le développeur"]
    Q["Fin du workflow"]

    A --> B --> C --> D --> E
    E -->|Oui| F --> G --> H --> I
    E -->|Non| Q
    I -->|Non| J --> G
    I -->|Oui| K --> L
    L -->|Non| J
    L -->|Oui| M --> N --> O --> P --> Q
```

Le workflow est défini à l'avance et exécuté par le moteur d'orchestration.

Les agents ne choisissent pas librement les opérations sensibles. Le workflow impose les étapes, les conditions de passage et les validations requises.

---

## Slide 10 — Étape 1 : comprendre le besoin

Le Requirements Agent reçoit la demande du développeur.

Il transforme une demande en langage naturel en exigences structurées.

### Exemple de résultat

**Feature :** BILL-245 — Télécharger une facture au format PDF.

**Exigences fonctionnelles :**

- FR-001 : afficher une action de téléchargement dans la liste des factures.
- FR-002 : générer ou récupérer le PDF correspondant à la facture.
- FR-003 : vérifier les droits d'accès avant le téléchargement.
- FR-004 : retourner une erreur appropriée si la facture n'existe pas.
- FR-005 : journaliser le téléchargement.

**Exigences non fonctionnelles :**

- NFR-001 : ne pas exposer les données d'un autre client.
- NFR-002 : respecter les conventions de performance du projet.
- NFR-003 : produire des logs sans données sensibles.
- NFR-004 : maintenir la compatibilité avec les fonctionnalités existantes.

Le développeur peut corriger ou compléter ces exigences avant de poursuivre.

---

## Slide 11 — Étape 2 : analyser le code existant

L'Architecture Agent et le Requirements Agent examinent le repository.

Ils identifient notamment :

- La structure du frontend.
- La structure du backend.
- Les modèles de factures.
- Les endpoints existants.
- Le système d'authentification.
- Les mécanismes d'autorisation.
- Les services de génération de documents.
- Les tests existants.
- Les conventions de code.

### Exemple de découverte

```text
billing-app/
├── frontend/
│   └── src/
│       ├── features/
│       │   └── invoices/
│       └── components/
├── backend/
│   └── src/
│       └── billing/
│           ├── api/
│           ├── services/
│           ├── models/
│           └── repositories/
├── tests/
│   ├── unit/
│   └── integration/
└── docs/
```

Les chemins sont illustratifs. Les agents doivent découvrir la structure réelle du repository.

### Résultat

Un rapport d'analyse identifie :

- Les composants à modifier.
- Les composants à réutiliser.
- Les dépendances techniques.
- Les risques.
- Les tests nécessaires.

---

## Slide 12 — Étape 3 : proposer la conception technique

L'Architecture Agent prépare une proposition d'implémentation.

Exemple :

### Backend

- Ajouter un endpoint `GET /api/invoices/{invoice_id}/pdf`.
- Vérifier l'identité de l'utilisateur.
- Vérifier son accès à la facture.
- Réutiliser le service de génération PDF existant.
- Retourner le document avec les bons headers HTTP.
- Journaliser l'opération sans enregistrer le contenu sensible.

### Frontend

- Ajouter une action de téléchargement dans la liste des factures.
- Appeler le nouvel endpoint.
- Gérer les états de chargement.
- Afficher les erreurs.
- Respecter les permissions de l'utilisateur.

### Tests

- Facture existante et autorisée.
- Facture inexistante.
- Accès interdit.
- Facture annulée.
- Erreur de génération PDF.
- Vérification des permissions et de l'isolation des clients.

La proposition est présentée au développeur pour validation avant l'implémentation.

---

## Slide 13 — Où le code est-il réellement exécuté ?

C'est une question importante pour comprendre l'architecture et la sécurité.

Il faut distinguer trois environnements.

### 1. VS Code — environnement du développeur

- Interface de travail.
- Affichage des demandes et des résultats.
- Consultation des propositions.
- Validation des étapes.
- Suivi du workflow.

### 2. Agent Harness — environnement d'orchestration

- Gestion des agents.
- Coordination du workflow.
- Gestion des politiques.
- Appels aux modèles IA.
- Suivi de l'exécution.
- Contrôle des permissions.

### 3. Execution Environment — environnement d'exécution du code

Les opérations de développement peuvent être exécutées dans un environnement isolé :

- Container éphémère.
- Workspace dédié.
- Sandbox de développement.
- Runner contrôlé.

Cet environnement contient une copie de travail du repository et les outils de développement autorisés.

### Architecture d'exécution

```mermaid
flowchart TB
    DEV["Développeur"]
    VSC["VS Code"]

    subgraph PLATFORM["Agent Harness — Control Plane"]
        API["API"]
        WF["Workflow Engine"]
        POL["Policy Engine"]
    end

    subgraph RUNTIME["Agent Harness — Execution Plane"]
        WORKER["Agent Worker"]
        SANDBOX["Isolated Development Workspace"]
        GITCLI["Git Client"]
        TEST["Build & Test Tools"]
    end

    subgraph CLIENT["Client Environment"]
        GIT["GitHub / GitLab"]
        CI["CI/CD"]
    end

    DEV --> VSC
    VSC --> API
    API --> WF
    WF --> POL
    WF --> WORKER
    WORKER --> SANDBOX
    SANDBOX --> GITCLI
    SANDBOX --> TEST
    GITCLI --> GIT
    GIT --> CI
```

**Recommandation :** exécuter les modifications de code et les tests dans des environnements isolés, contrôlés et éphémères, avec des accès réseau et des permissions minimales.

Le modèle IA n'a pas besoin d'accéder directement au système de fichiers du développeur. Il reçoit les informations autorisées et demande les opérations nécessaires via les outils contrôlés.

---

## Slide 14 — Comment l'agent accède au repository ?

L'accès au code est assuré par l'Enterprise Integration Layer.

L'agent ne reçoit pas directement un token GitHub ou GitLab.

Le processus est le suivant :

1. Le développeur sélectionne le repository autorisé.
2. Agent Harness vérifie les droits du développeur.
3. Le Policy Engine vérifie les permissions du workflow et de l'agent.
4. Le Git Connector obtient une identité technique autorisée.
5. L'environnement de développement récupère le repository.
6. Les opérations Git sont exécutées dans les limites autorisées.
7. Les opérations importantes sont journalisées.

### Capacités exposées au Developer Agent

```text
repository.read
repository.search
repository.branch.create
repository.file.read
repository.file.write
repository.diff.read
repository.commit.create
repository.push
pull_request.create
pull_request.read
```

Ces capacités ne sont pas toutes automatiquement accordées.

Chaque opération est soumise à une autorisation adaptée au tenant, au projet, au repository et à la politique applicable.

---

## Slide 15 — Étape 4 : création de la branche

Après validation de la conception, le Developer Agent prépare une branche dédiée.

Exemple :

```bash
git checkout main
git pull origin main

git checkout -b feature/BILL-245-invoice-pdf-download
```

L'agent travaille sur cette branche et ne modifie pas directement la branche principale.

### Pourquoi ?

- Isoler les changements.
- Faciliter la revue.
- Préserver le code existant.
- Permettre l'abandon ou la reprise du travail.
- Maintenir la traçabilité entre la demande métier et les modifications.

La création de branche est une opération contrôlée par le Git Connector.

---

## Slide 16 — Étape 5 : comment l'agent écrit le code ?

Le Developer Agent travaille à partir :

- Des exigences validées.
- De la conception technique.
- Du contexte du repository.
- Des conventions de développement.
- Des politiques de sécurité.
- Des résultats des agents précédents.

Il suit un cycle itératif :

1. Identifier les fichiers concernés.
2. Lire le code existant.
3. Préparer une modification.
4. Appliquer le changement dans le workspace isolé.
5. Examiner le diff.
6. Vérifier la cohérence de l'implémentation.
7. Continuer vers les tests.

### Exemple de modification backend

```python
@router.get("/invoices/{invoice_id}/pdf")
async def download_invoice_pdf(
    invoice_id: UUID,
    current_user: CurrentUser = Depends(get_current_user),
):
    invoice = await invoice_service.get_invoice(invoice_id)

    if invoice is None:
        raise HTTPException(
            status_code=404,
            detail="Invoice not found",
        )

    await authorization_service.ensure_invoice_access(
        user=current_user,
        invoice=invoice,
    )

    pdf_content = await pdf_service.generate_invoice(invoice)

    await audit_service.record_invoice_download(
        user_id=current_user.id,
        invoice_id=invoice.id,
    )

    return Response(
        content=pdf_content,
        media_type="application/pdf",
        headers={
            "Content-Disposition":
                f'attachment; filename="invoice-{invoice.id}.pdf"'
        },
    )
```

Ce code est un exemple conceptuel. L'agent doit adapter l'implémentation aux contrats, aux services et aux conventions réellement présents dans l'application.

### Point de contrôle

L'agent ne doit pas inventer une nouvelle architecture si un mécanisme existant répond déjà au besoin.

Il doit privilégier la réutilisation des services existants.

---

## Slide 17 — Étape 6 : création des tests

Le Testing Agent vérifie les exigences et les changements réalisés.

Il peut :

- Ajouter des tests unitaires.
- Ajouter des tests d'intégration.
- Compléter les tests frontend.
- Vérifier les cas d'erreur.
- Vérifier les permissions.
- Vérifier les régressions.

### Exemple de tests backend

```python
async def test_download_invoice_pdf_success(
    authenticated_client,
    invoice,
):
    response = await authenticated_client.get(
        f"/api/invoices/{invoice.id}/pdf"
    )

    assert response.status_code == 200
    assert response.headers["content-type"] == "application/pdf"


async def test_download_invoice_pdf_forbidden(
    unauthorized_client,
    invoice,
):
    response = await unauthorized_client.get(
        f"/api/invoices/{invoice.id}/pdf"
    )

    assert response.status_code == 403
```

### Tests complémentaires

| Test | Résultat attendu |
|---|---|
| Facture existante et autorisée | PDF téléchargé |
| Facture inexistante | HTTP 404 |
| Utilisateur non autorisé | HTTP 403 |
| Facture d'un autre client | Accès refusé |
| Erreur du service PDF | Erreur contrôlée |
| Téléchargement répété | Comportement cohérent |
| Audit | Événement enregistré |

---

## Slide 18 — Étape 7 : exécution des tests

Les tests sont exécutés dans l'environnement isolé.

Exemple :

```bash
# Backend
uv run pytest

# Frontend
pnpm test

# Vérifications statiques
pnpm lint
pnpm typecheck

# Build frontend
pnpm build
```

Les commandes exactes dépendent du repository et de ses scripts existants.

### Exemple de résultat

```text
Backend unit tests:       PASS
Backend integration:      PASS
Frontend unit tests:      PASS
Type checking:            PASS
Linting:                  PASS
Frontend build:           PASS

Total:  126 tests
Passed: 126
Failed: 0
```

### En cas d'échec

Le Testing Agent transmet les résultats au Developer Agent.

Le Developer Agent analyse les erreurs, propose une correction et relance les tests concernés.

Le workflow impose une limite au nombre de cycles de correction.

Les tests ne sont pas considérés comme réussis sur la seule base d'une affirmation de l'agent : les résultats doivent provenir des commandes exécutées et des preuves collectées.

---

## Slide 19 — Étape 8 : revue du code et sécurité

Une fois les tests réussis, le Code Review Agent examine le diff.

Il vérifie notamment :

- La conformité avec l'architecture existante.
- La lisibilité et la maintenabilité.
- La gestion des erreurs.
- Les risques de régression.
- Les permissions.
- L'isolation des clients.
- La protection des données.
- Les éventuels secrets exposés.
- La qualité des tests.

Le Security Agent complète cette analyse avec des contrôles spécialisés.

### Exemple de findings

| ID | Finding | Sévérité | Action |
|---|---|---|---|
| REV-001 | Absence de contrôle d'accès | Critical | Bloquer |
| REV-002 | Log contenant des données sensibles | High | Corriger |
| REV-003 | Couverture de tests insuffisante | Medium | Compléter |
| REV-004 | Nommage non conforme | Low | Recommander |

Les findings critiques ou les violations de politiques bloquent la progression du workflow.

Une revue IA ne remplace pas une revue humaine lorsqu'une validation humaine est exigée.

---

## Slide 20 — Étape 9 : commit et Pull Request

Lorsque les contrôles sont satisfaisants, l'agent prépare les modifications.

### Exemple de commit

```bash
git add .
git commit -m "feat(billing): add invoice PDF download"
git push origin feature/BILL-245-invoice-pdf-download
```

Ensuite, le Git Connector crée la Pull Request.

### Exemple de Pull Request

**Title :**

`BILL-245 — Add invoice PDF download`

**Description :**

```markdown
## Objective

Allow authorized users to download invoice PDFs.

## Changes

- Added invoice PDF download endpoint.
- Added authorization validation.
- Integrated existing PDF generation service.
- Added invoice download audit event.
- Added frontend download action.
- Added backend and frontend tests.

## Validation

- Unit tests: Passed
- Integration tests: Passed
- Frontend tests: Passed
- Type checking: Passed
- Build: Passed

## Security

- Invoice access is checked.
- Cross-tenant access is rejected.
- No credentials or sensitive content are logged.

## Notes

This pull request has not been merged.
Human review and approval are required.
```

La Pull Request contient des références aux exigences, aux résultats de tests et aux contrôles effectués.

---

## Slide 21 — Étape 10 : validation humaine

La Pull Request est maintenant disponible dans GitHub ou GitLab.

Le développeur peut :

- Examiner les fichiers modifiés.
- Lire les commentaires de revue.
- Consulter les résultats des tests.
- Demander des corrections.
- Ajouter des modifications manuelles.
- Approuver ou refuser la Pull Request.

### Séparation des responsabilités

| Opération | Developer Agent | Développeur humain |
|---|---:|---:|
| Analyser le code | Oui | Oui |
| Modifier le code | Oui | Oui |
| Exécuter les tests | Oui | Oui |
| Préparer un commit | Oui | Oui |
| Créer une Pull Request | Oui | Oui |
| Approuver la Pull Request | Non | Oui, si autorisé |
| Fusionner la Pull Request | Non | Oui, selon les politiques |

**Agent Harness ne remplace pas les règles de protection des branches.**

Les mécanismes natifs de GitHub ou GitLab restent responsables de l'application des règles de merge.

---

## Slide 22 — Où se trouvent les composants ?

La solution peut être déployée dans l'environnement du client ou dans un environnement cloud approuvé.

### Exemple de déploiement hybride

| Composant | Emplacement possible |
|---|---|
| VS Code Extension | Poste du développeur |
| Agent Harness Control Plane | Cloud ou infrastructure client |
| Workflow Engine | Infrastructure Agent Harness |
| Agent Workers | Containers isolés |
| Development Workspace | Environnement isolé |
| PostgreSQL | Infrastructure approuvée |
| Redis | Infrastructure approuvée |
| Message Broker | Infrastructure approuvée |
| LLM Gateway | Infrastructure approuvée |
| GitHub/GitLab | SaaS ou infrastructure client |
| Enterprise Systems | SI du client |

### Point important

Le code source peut être sensible.

Le client doit décider :

- Où le repository peut être cloné.
- Où les modifications peuvent être exécutées.
- Quels modèles IA peuvent recevoir du contexte du code.
- Si le code peut sortir du réseau client.
- Quelles données peuvent être envoyées aux fournisseurs de modèles.
- Quelles traces et quels artefacts doivent être conservés.

Une architecture entièrement hébergée chez le client peut être envisagée si les exigences de confidentialité ou de résidence des données l'imposent.

---

## Slide 23 — Comment les intégrations fonctionnent-elles ?

Agent Harness utilise une couche d'intégration centralisée.

Elle permet de connecter la plateforme aux systèmes du client.

### Intégrations possibles

| Système | Capacités |
|---|---|
| GitHub | Repositories, branches, commits, PR |
| GitLab | Repositories, branches, commits, MR |
| Jira | Issues et exigences |
| Azure DevOps | Repositories, work items, pipelines |
| SonarQube | Analyse de qualité |
| CI/CD | Exécution et consultation des pipelines |
| Vault | Gestion des secrets |
| IAM | Identité et autorisations |

### Fonctionnement

```mermaid
flowchart LR
    AGENT["Agent"]
    POLICY["Policy Engine"]
    GATEWAY["Tool Execution Gateway"]
    BROKER["Credential Broker"]
    CONNECTOR["Enterprise Connector"]
    SYSTEM["Client System"]

    AGENT --> POLICY
    POLICY --> GATEWAY
    GATEWAY --> BROKER
    BROKER --> CONNECTOR
    CONNECTOR --> SYSTEM
    SYSTEM --> CONNECTOR
    CONNECTOR --> GATEWAY
    GATEWAY --> AGENT
```

L'agent demande une opération. La plateforme vérifie si elle est autorisée. Le connecteur exécute l'opération avec une identité technique contrôlée.

Les secrets ne sont pas exposés aux agents.

---

## Slide 24 — Comment le workflow est-il suivi ?

Le développeur peut suivre l'exécution depuis VS Code.

Il peut consulter :

- Le statut global.
- L'agent actuellement actif.
- L'étape du workflow.
- Les actions exécutées.
- Les résultats des tests.
- Les erreurs.
- Les demandes d'approbation.
- Le lien vers la Pull Request.

### Exemple de suivi

```text
Execution: EXE-2026-00245

[COMPLETED] Requirements Agent
[COMPLETED] Architecture Agent
[APPROVED]   Technical Design
[COMPLETED] Developer Agent
[COMPLETED] Testing Agent
[COMPLETED] Code Review Agent
[COMPLETED] Security Agent
[COMPLETED] Git Connector
[COMPLETED] Pull Request Created

Pull Request:
https://github.com/client/billing-app/pull/245
```

Les traces permettent de comprendre ce qui s'est passé, dans quel ordre, avec quels outils et quels résultats.

Les informations sensibles sont masquées ou exclues des traces selon les politiques de confidentialité.

---

## Slide 25 — Comment Agent Harness garantit-il la sécurité ?

L'autonomie des agents ne signifie pas un accès illimité aux systèmes.

La sécurité repose sur plusieurs mécanismes :

1. Authentification et identité du développeur.
2. Isolation des tenants et des projets.
3. Permissions spécifiques à chaque agent.
4. Autorisation de chaque opération sensible.
5. Credentials gérés par un Credential Broker.
6. Exécution dans des environnements isolés.
7. Limitation du nombre d'actions et du temps d'exécution.
8. Journalisation et audit.
9. Approbation humaine pour les opérations à risque.
10. Protection des branches et des repositories.

### Exemple de politique

```yaml
policy:
  agent: billing-developer

  repository:
    allowed:
      - client/billing-app

  permissions:
    repository_read: true
    branch_create: true
    file_write: true
    commit_create: true
    push: true
    pull_request_create: true

  restricted_operations:
    pull_request_approve: false
    pull_request_merge: false
    repository_delete: false
    branch_protection_modify: false
```

Cet exemple illustre une politique. En production, les autorisations sont évaluées côté plateforme et côté système cible, et ne reposent pas uniquement sur un fichier de configuration.

---

## Slide 26 — Que se passe-t-il si quelque chose échoue ?

Le workflow doit être capable de gérer les erreurs.

| Situation | Comportement |
|---|---|
| Repository inaccessible | Arrêter ou réessayer selon la politique |
| Erreur de génération de code | Transmettre au Developer Agent |
| Tests en échec | Analyser et corriger dans les limites autorisées |
| Limite d'itérations atteinte | Arrêter et demander une intervention |
| Accès refusé | Bloquer l'opération |
| Échec du push | Vérifier l'état distant avant toute reprise |
| Pull Request déjà créée | Réconcilier l'état avant de créer un doublon |
| Service IA indisponible | Suspendre ou échouer de manière contrôlée |

Un point important : un timeout ne signifie pas nécessairement qu'une opération externe a échoué.

Avant de répéter un push, une création de PR ou une autre opération non idempotente, la plateforme doit vérifier l'état réel du système cible.

---

## Slide 27 — Ce que le client obtient

À la fin du workflow, le client dispose de plusieurs livrables :

- Exigences structurées.
- Analyse du repository.
- Proposition de conception technique.
- Code modifié.
- Tests ajoutés ou mis à jour.
- Résultats des tests.
- Rapport de revue du code.
- Résultats des contrôles de sécurité.
- Commit et branche dédiés.
- Pull Request prête à être revue.
- Traces d'exécution et historique d'audit.

L'ensemble du processus est traçable et reproductible.

---

## Slide 28 — Les bénéfices pour les équipes de développement

### Pour les développeurs

- Réduction du travail répétitif.
- Analyse plus rapide du code existant.
- Assistance pour les modifications complexes.
- Tests et revues systématisés.
- Maintien du contrôle sur les changements.

### Pour les architectes

- Respect des architectures existantes.
- Application cohérente des standards.
- Meilleure traçabilité des décisions.
- Contrôle des dépendances et des intégrations.

### Pour les équipes de sécurité

- Permissions limitées.
- Opérations contrôlées.
- Audit centralisé.
- Validation des actions sensibles.

### Pour les responsables IT

- Standardisation du processus.
- Réutilisation des agents.
- Mesure des coûts et des performances.
- Gouvernance centralisée.

---

## Slide 29 — Ce qui change par rapport à un assistant IA classique

| Assistant IA classique | Agent Harness |
|---|---|
| Conversation avec un modèle | Workflow multi-agents |
| Instructions souvent isolées | Agents définis et versionnés |
| Accès aux outils variable | Capacités gouvernées |
| Actions parfois difficiles à tracer | Traces et audit centralisés |
| Gestion des permissions limitée | IAM, RBAC et ABAC |
| Exécution souvent locale | Exécution distribuée et isolée |
| Contrôle principalement manuel | Guardrails et politiques exécutées |
| Résultat conversationnel | Livrables techniques vérifiables |

Agent Harness apporte une infrastructure d'exécution, d'intégration et de gouvernance autour des agents.

---

## Slide 30 — Conditions nécessaires pour démarrer chez le client

Pour mettre en place ce scénario, nous devons identifier :

### 1. Environnement de développement

- VS Code et extensions autorisées.
- Langages et frameworks utilisés.
- Conventions de développement.
- Outils de build et de test.

### 2. Gestion du code source

- GitHub, GitLab ou Azure DevOps.
- Repositories concernés.
- Stratégie de branches.
- Protection des branches.
- Permissions et identités techniques.

### 3. Architecture applicative

- Architecture frontend et backend.
- APIs existantes.
- Modèle de données.
- Services partagés.
- Composants de facturation.

### 4. Sécurité

- IAM et SSO.
- Gestion des secrets.
- Classification du code et des données.
- Restrictions réseau.
- Exigences de résidence des données.

### 5. Environnement IA

- Fournisseurs de modèles autorisés.
- Modèles approuvés.
- Conditions de traitement des données.
- Possibilité d'utiliser un LLM Gateway interne.

---

## Slide 31 — Proposition de mise en œuvre progressive

### Phase 1 — Proof of Concept

- Connecter un repository de test.
- Configurer les agents principaux.
- Créer le workflow de développement.
- Implémenter une petite fonctionnalité.
- Exécuter les tests.
- Créer une Pull Request.

### Phase 2 — Pilote contrôlé

- Intégrer les outils de sécurité.
- Ajouter les contrôles de qualité.
- Connecter Jira ou Azure DevOps.
- Mesurer les performances et les coûts.
- Tester les cas d'échec et les permissions.

### Phase 3 — Industrialisation

- Déploiement dans l'environnement cible.
- Gestion multi-projets et multi-équipes.
- Catalogue d'agents.
- Gouvernance et monitoring.
- Intégration CI/CD.
- Extension à d'autres applications et domaines.

---

## Slide 32 — Conclusion

### Du développeur assisté à l'équipe d'agents gouvernée

Avec Agent Harness, un développeur peut partir d'une demande métier dans VS Code et déclencher un processus structuré qui mobilise plusieurs agents spécialisés.

Les agents analysent, conçoivent, développent, testent et préparent une Pull Request.

Agent Harness assure l'orchestration, l'exécution, la gouvernance, la sécurité et la traçabilité.

Le développeur conserve la responsabilité de la validation finale.

**Notre objectif n'est pas de remplacer les équipes de développement.**

Notre objectif est de leur fournir une plateforme capable d'industrialiser l'utilisation des agents IA dans les processus de développement logiciel, tout en respectant les exigences de sécurité, de qualité et de gouvernance de l'entreprise.
