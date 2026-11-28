# Example agents

Minimal external agents for OpenMeet. Each one verifies the event signature, exchanges its client credentials for a token, and streams the message back: a placeholder from `post_agent_message`, then `edit_agent_message` as the text grows. No dependencies.

| Example | Runtime | Port |
| --- | --- | --- |
| [`node-echo`](node-echo) | Node 18+ | 8787 |
| [`python-echo`](python-echo) | Python 3.9+ | 8788 |

Read the [developer guide](https://openmeet.io/docs/agents/) for the event format, scopes and limits.
