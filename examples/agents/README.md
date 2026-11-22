# Example agents

Minimal external agents for OpenMeet. Each one verifies the event signature, exchanges its client credentials for a token, and echoes the message back with `post_agent_message`. No dependencies.

| Example | Runtime | Port |
| --- | --- | --- |
| [`node-echo`](node-echo) | Node 18+ | 8787 |
| [`python-echo`](python-echo) | Python 3.9+ | 8788 |

Read the [developer guide](../../docs/agents.md) for the event format, scopes and limits.
