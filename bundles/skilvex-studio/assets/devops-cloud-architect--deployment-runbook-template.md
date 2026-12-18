# Deployment & Rollback Runbook

- **Service:** `<name>`
- **Image / Artifact:** `<registry/image@sha256:...>`
- **Health Endpoint:** `<GET /healthz>`

## Pre-Deploy Checks
- [ ] CI checks & image scan passed
- [ ] Backward-compatible DB migration verified

## Rollback Procedure
1. Revert traffic / deployment to previous immutable digest.
2. Verify `/healthz` and error rate recovery.
