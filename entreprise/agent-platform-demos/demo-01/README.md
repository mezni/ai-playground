# Enterprise Agent Platform : démonstration minimale

## Objectif

Démontrer la chaîne **GitHub Copilot (VS Code) → MCP stdio → Platform API (FastAPI) → politique → standards YAML → agent Python indépendant → audit SQLite**.

Cette démo est **locale et synchrone**. Elle n'utilise ni LLM externe, ni Azure, ni PostgreSQL. Les contrôles sont volontairement simples. Ce n'est pas un scanner de sécurité de production.

## Prérequis

- Python 3.12 ou 3.13 avec `python` accessible dans le terminal.
- VS Code avec GitHub Copilot Chat et accès au mode Agent / outils MCP, si vous souhaitez montrer le parcours Copilot.
- Connexion Internet pour installer les dépendances Python (et utiliser Copilot).

## Installation

Dans un terminal ouvert à la racine du dossier décompressé :

```bash
python -m venv .venv
```

Activer l'environnement :

- Windows PowerShell : `.venv\Scripts\Activate.ps1`
- Linux/macOS : `source .venv/bin/activate`

Puis :

```bash
python -m pip install -r requirements.txt
python -m unittest discover -s tests -v
```

## Étape 1 : démarrer la Platform API

Dans le terminal avec l'environnement virtuel activé :

```bash
python -m uvicorn api:app --app-dir agent-platform --host 127.0.0.1 --port 8000
```

Ouvrir `http://127.0.0.1:8000/docs` pour voir l'API interactive. Vérifier `GET /health` puis `GET /agents`.

## Étape 2 : exécuter sans Copilot (test de bout en bout)

Dans un deuxième terminal à la racine, avec le venv activé :

```bash
python demo_cli.py
```

Résultat attendu : `SEC-001` et `QUAL-001` pour `sample_bad.py`, aucun finding pour `sample_fixed.py`. Les deux exécutions sont conservées dans `demo.db`.

## Étape 3 : connecter GitHub Copilot à MCP

Créer `.vscode/mcp.json` à la racine du dossier ouvert dans VS Code. Exemple :

```json
{
  "servers": {
    "enterprise-agents": {
      "type": "stdio",
      "command": "/CHEMIN/ABSOLU/enterprise-agent-demo/.venv/bin/python",
      "args": ["/CHEMIN/ABSOLU/enterprise-agent-demo/agent-platform/mcp_server.py"],
      "env": {"PLATFORM_API": "http://127.0.0.1:8000"}
    }
  }
}
```

Sous Windows, utiliser le chemin absolu de `.venv\Scripts\python.exe` et du script Python. Adapter les chemins et démarrer le serveur MCP depuis VS Code. Le fichier `mcp.json` est une configuration d'exemple : l'interface et la disponibilité MCP varient selon les versions et politiques de VS Code/Copilot.

Dans Copilot Chat en mode Agent :

1. « Liste les agents d'entreprise disponibles avec l'outil list_agents. »
2. Ouvrir `samples/sample_bad.py`, puis : « Lis le fichier ouvert et transmets son contenu à invoke_agent pour une revue d'entreprise. »
3. Vérifier les findings `SEC-001` et `QUAL-001`, ainsi que l'`executionId`.
4. Ouvrir `samples/sample_fixed.py` et refaire la revue : aucun finding attendu.
5. Demander `get_execution` avec l'identifiant reçu pour vérifier la traçabilité.

**Important :** le MCP reçoit le **texte du code**. Il n'accède pas directement au disque ni à GitHub. Ne transmettre que du code de démonstration non confidentiel.

## Étape 4 : démontrer la gouvernance

- Le fichier `agent-platform/agents.json` définit l'agent publié et sa permission `source.read`.
- Le service n'accepte que l'utilisateur fictif `demo-developer` (ce n'est pas une vraie authentification).
- Le fichier `enterprise-ai-standards/rules.yaml` est lu à chaque exécution.
- Désactiver **uniquement** `QUAL-001` (`enabled: false`) et relancer `python demo_cli.py` : le finding TODO disparaît sans modifier le code de l'agent.
- Essayer de désactiver `SEC-001` : la plateforme refuse l'exécution car cette règle est obligatoire. Remettre `enabled: true` ensuite.

## Architecture et fichiers

- `agent-platform/api.py` : REST API FastAPI.
- `agent-platform/mcp_server.py` : outils MCP `list_agents`, `invoke_agent`, `get_execution` ; appelle l'API HTTP.
- `agent-platform/service.py` : catalogue, politique minimale, chargement des règles, exécution en sous-processus, audit SQLite.
- `agent-platform/agents.json` : registre de démonstration.
- `code-review-agent/agent.yaml` : déclaration Agent as Code.
- `code-review-agent/review.py` : agent indépendant ; contrat JSON via stdin/stdout.
- `enterprise-ai-standards/rules.yaml` : règles versionnées.
- `samples/` : exemples avec et sans findings.
- `tests/` : tests automatisés.

## Limites et suite

Ce prototype n'est **pas** prêt pour une utilisation multi-équipes : pas d'OAuth/OIDC, pas de vraie identité déléguée, pas d'isolation forte, pas de contrôle d'accès GitHub, pas de queue/outbox, pas de portail, pas de gestion de secrets. Les sous-processus ne doivent exécuter que des agents de confiance et préapprouvés. Pour le MVP industrialisable : contrats SDK versionnés, artefacts OCI signés, exécution isolée, Entra ID, politiques au niveau ressource, persistance durable et contrôles de sécurité réels (Gitleaks/Semgrep).
