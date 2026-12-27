# Security Policy

## Scope

Security reports for this repository include unsafe theme imports, manifest-validation bypasses, malicious asset references, data leakage, dependency vulnerabilities, and integration issues that could affect TIKORA users.

## Reporting

Do not publish credentials, private user information, exploit payloads, or unreleased vulnerability details in public issues. Use GitHub's private vulnerability reporting feature when it is enabled for this repository. Otherwise contact the repository owner through GitHub and share only the minimum information required to reproduce the issue safely.

## Secret handling

Never commit production credentials, access tokens, private keys, service-role keys, or real environment files. Theme manifests and visual assets must be treated as untrusted input until validated.
