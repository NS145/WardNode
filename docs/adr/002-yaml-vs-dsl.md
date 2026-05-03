# ADR 002: Configuration Format (YAML vs DSL)

## Context
We need a way for engineers to define runbooks. The format must be human-readable, version-control friendly, and easy to validate.

## Decision
We will use **YAML** with **JSON Schema** validation.

## Rationale
1. **Familiarity**: SREs and DevOps engineers are already proficient in YAML (K8s, Ansible, CI/CD).
2. **Validation**: JSON Schema allows for robust, "fail-fast" validation at load time.
3. **GitOps**: YAML is the industry standard for configuration-as-code, fitting perfectly into standard Git-based workflows.
4. **Tooling**: Excellent library support in Node.js (`js-yaml`, `ajv`).

## Alternatives Considered
- **Custom DSL (e.g. HCL)**: Higher learning curve and requires custom parsers.
- **JSON**: Less readable for humans and doesn't support comments.
- **Code-based (Typescript)**: Too powerful; we want declarative definitions that are safe to execute and easy to analyze statically.
