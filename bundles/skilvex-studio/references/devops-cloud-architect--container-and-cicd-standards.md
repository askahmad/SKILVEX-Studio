# Container, CI/CD & Cloud Standards

## 1. Dockerfile Hardening Rules
- **Pin Versions:** Never use `:latest`; pin major/minor tags (e.g., `node:22.12-alpine`) or SHA256 digests.
- **Multi-Stage Builds:** Separate build toolchains (`gcc`, devDependencies) from minimal runtime images.
- **Least Privilege:** Create and switch to a non-root `USER` before `CMD`/`ENTRYPOINT`.
- **Layer Caching & Secrets:** Copy lockfiles before source code; use `.dockerignore` to exclude `.git`, `.env`, and `node_modules`.

## 2. CI/CD & Deployment Gates
- Use OIDC workload identity federation instead of long-lived cloud static keys.
- Require `terraform plan` review in PRs before `apply` on production state.
