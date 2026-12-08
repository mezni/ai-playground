# adr/003-sandbox-execution-technology.md

Title: Isolate Untrusted Code Nodes and Restricted Tools with gVisor (runsc) Containers

Status: Proposed (Confirm in M0) | Date: 2026-12-04 | Deciders: [TBD]

## Context

malga-flow allows builders to run user-authored code nodes (US-B30) and agents to invoke tools (US-B14) that process untrusted inputs (including retrieved documents susceptible to prompt injection, US-B16). Standard Docker containers share the host Linux kernel, making container escape a severe risk (US-S4). The sandbox must enforce no-network-by-default egress, strict CPU/memory/time/filesystem quotas, and low cold-start latency inside standard Linux cloud VMs.

## Options

**gVisor (runsc OCI Runtime):** Intercepts guest syscalls in a user-space Go kernel (Sentry) without exposing the host kernel directly, works inside standard cloud VMs without requiring nested virtualization (/dev/kvm), and integrates directly with Docker/Kubernetes.

**Firecracker MicroVMs:** Provides hardware-level KVM isolation with a dedicated guest kernel and minimal VMM attack surface, but requires bare-metal hosts or nested virtualization support and custom VM image/networking lifecycle management.

**Restricted Python AST / Pyodide (Wasm):** Fast in-process or Wasm execution for pure Python snippets, but breaks native C-extension packages and cannot isolate arbitrary CLI/HTTP tools.

## Choice

Use gVisor (runsc) with ephemeral, read-only root filesystem containers, dropped Linux capabilities, cgroup CPU/memory/PID limits, wall-clock timeouts, and a default-deny network namespace (explicit proxy/allowlist only when configured).

## Consequences

**Positive:** Strong syscall-level isolation without needing bare-metal KVM instances; standard OCI container images (uv-managed Python runner) work out of the box; straightforward to test in CI and staging (US-S4).

**Negative:** Syscall interception adds overhead on heavy filesystem or network I/O compared to native containers.

**Mitigation:** Keep sandboxed code nodes focused on data transformation and tool execution rather than heavy disk I/O, and keep a warm pool of pre-initialized sandbox containers if cold-start latency affects p95 node overhead.