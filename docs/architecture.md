# Architecture

## Topology-independent planes (node count doesn't matter)

Imagoro separates **logical security planes**, not fixed machines. Every cross-plane boundary is enforced by private mesh transport, loopback-bound keyed inference gates, scoped role tokens, and row-level blackboard ACLs.

Because policy lives in a single compiled matrix rather than host layouts, the exact same system runs:
- **Single-node** — all planes co-located on one workstation for local development or compact edge deployments.
- **Multi-node mesh** — control plane, harness runners, and inference split across a few specialized nodes.
- **Distributed fleet** — independent horizontal scaling of agent runners, inference pools, and domain services without re-authoring ACLs or widening trust.

| Logical plane | Workload tier | Responsibilities |
|---|---|---|
| **Control plane & blackboard** | edge / always-on | shared blackboards, hazard sources, map/routing backend, lightweight specialists, collectors + guarded executors, log export, web edge |
| **Execution harness & runners** | light / scalable | the Kao MCP harness and its agents, the security crew, domain crew runners, local collectors + executors |
| **Inference & operator consoles** | heavy / on-demand | high-context inference behind keyed gates (e.g. vLLM or Ollama on GPU nodes), plus operator consoles (Kao Console, Security Console) |

### Reference multi-node placement

In our reference three-node mesh deployment, workloads map cleanly to available hardware without changing policy semantics:
- **Heavy inference stays decoupled from runners:** high-context manager roles call dedicated GPU inference over private mesh through keyed gates, while agent runners stay lightweight and portable.
- **Always-on control plane:** the security blackboard and core runners operate independently of heavyweight GPU nodes, so monitoring and policy enforcement continue uninterrupted when heavy compute is offline. Each surface ships its own operator console ([update](../updates/2026-10-30-kao-on-vllm.md)).

## Data flow

```mermaid
sequenceDiagram
  participant H as hazard feeds
  participant S as hazard sources
  participant NB as nav blackboard
  participant NC as nav crew
  participant C as collectors
  participant SB as security blackboard
  participant SC as security crew
  participant G as guard + executor
  participant O as operator console
  H->>S: NWS / WZDx / 511 / TomTom
  S->>NB: signed HazardEvent (event_id, content_hash, HMAC)
  NC->>NB: read events (role token)
  NC->>NB: driver package (cites event_ids)
  C->>C: redact + screen locally
  C->>SB: events (no raw logs leave the host)
  SC->>SB: findings, decision, proposals
  G->>SB: guard verdict (DENY is final)
  O->>SB: approve / reject (Ed25519-signed)
  G->>G: apply only if approved, armed and host in enforce mode
```

## Principles

1. **Fail closed.** Unknown role, engine, model, content shape or config → refuse. Gates refuse to start without rules or clients; the harness refuses models that aren't in the signed catalog.
2. **Agents don't act.** Models have no tools in the security crew; runners read and write the blackboard, and only a guarded executor can change a host, and only after a human approves.
3. **Least visibility.** Blackboard tokens are scoped per role to specific categories; dashboards use an `observer` role that never sees raw events. Clients ask for geohash cells, not coordinates.
4. **Treat text as hostile.** Anything that came from a log, a feed or a user is screened before a model reads it and escaped before a human reads it (the vault log export fences it).
5. **Determinism where it matters.** Contract roles run at temperature 0 with reasoning off and answer in fixed formats, so a parser, not a model, decides what happens next.
6. **One lineage.** Qwen3, Apache-2.0, everywhere, so a role behaves the same on any machine that serves it.

## What's private

Kao's source, the deployment (units, network, firewall, provisioning), and the role prompts and eval corpora stay in private repos. This repo describes them; [publishing.md](publishing.md) explains the line.
