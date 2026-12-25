# Agent Fabric

Agent Fabric is an enterprise agent execution platform built with a provider-independent
core, FastAPI, PostgreSQL, and RabbitMQ.

## Quick start

See [Installation and local development](docs/INSTALLATION.md).

## Current scope

The supplied v01 source includes IAM, tenant management, the agent registry, persistence
adapters, and an initial LLM gateway/provider implementation. Tool Registry and Tool
Execution Gateway are not included in this archive.

## Important

The Alembic environment is bootstrapped, but no migration revisions were included in the
supplied archive. Generate and review the initial revision before running the application
against a fresh database. See the installation guide.
