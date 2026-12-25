#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

command -v openssl >/dev/null 2>&1 || {
  echo "ERROR: openssl is required." >&2
  exit 1
}

if [[ -e .env ]]; then
  echo "ERROR: .env already exists; refusing to overwrite it." >&2
  exit 1
fi

mkdir -p secrets .secrets
chmod 700 secrets .secrets
umask 077

POSTGRES_PASSWORD="$(openssl rand -hex 32)"
RABBITMQ_PASSWORD="$(openssl rand -hex 32)"

cat > .env <<EOF
APP_NAME=Agent Fabric
APP_ENV=development
APP_DEBUG=false
APP_HOST=127.0.0.1
APP_PORT=8000

POSTGRES_DB=agent_fabric
POSTGRES_USER=agent_fabric
POSTGRES_PASSWORD=${POSTGRES_PASSWORD}
POSTGRES_PORT=5432
DATABASE_URL=postgresql+asyncpg://agent_fabric:${POSTGRES_PASSWORD}@127.0.0.1:5432/agent_fabric
DATABASE_POOL_SIZE=5
DATABASE_MAX_OVERFLOW=10

RABBITMQ_DEFAULT_USER=agent_fabric
RABBITMQ_DEFAULT_PASS=${RABBITMQ_PASSWORD}
RABBITMQ_PORT=5672
RABBITMQ_MANAGEMENT_PORT=15672
RABBITMQ_URL=amqp://agent_fabric:${RABBITMQ_PASSWORD}@127.0.0.1:5672/

JWT_PRIVATE_KEY_PATH=./secrets/jwt_private.pem
JWT_PUBLIC_KEY_PATH=./secrets/jwt_public.pem
JWT_ISSUER=https://agent-fabric.local
JWT_AUDIENCE=agent-fabric-api
JWT_ACCESS_TOKEN_TTL_SECONDS=900

AGENT_FABRIC_DOCKER_SECRET_DIR=./.secrets
EOF
chmod 600 .env

openssl genpkey -algorithm RSA \
  -pkeyopt rsa_keygen_bits:3072 \
  -out secrets/jwt_private.pem
openssl pkey -in secrets/jwt_private.pem -pubout -out secrets/jwt_public.pem
chmod 600 secrets/jwt_private.pem
chmod 644 secrets/jwt_public.pem

echo "Created .env and a local JWT key pair."
echo "Secrets were not printed. Keep .env, secrets/, and .secrets/ out of version control."
echo "Optional: add an OpenAI key with:"
echo "  read -rsp 'OpenAI API key: ' OPENAI_API_KEY; echo"
echo "  printf '%s' \"\$OPENAI_API_KEY\" > .secrets/secrets_llm_openai_primary"
echo "  chmod 600 .secrets/secrets_llm_openai_primary; unset OPENAI_API_KEY"
