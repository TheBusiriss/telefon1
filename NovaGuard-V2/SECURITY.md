# NovaGuard V2 — Security Architecture & Policy

1. **Zero Hardcoded Credentials:** No default admin email or password exists anywhere in source code. On a fresh database, `/api/v1/auth/setup-status` requires the owner to create their own administrator account via the First-Run Setup Wizard.
2. **Password & Session Security:** Passwords are hashed with Argon2id (NestJS/PostgreSQL) or scrypt (local fallback). Brute-force lockout (5 attempts → 15 min lock), TOTP 2FA, session history, session revocation, and mandatory re-authentication for sensitive device commands.
3. **Zero Stealth / Zero OS Bypass:** Camera, microphone, and screen sharing (`MediaProjection`) require explicit on-device user consent and a visible foreground notification/indicator. Background location uses an Android Foreground Service with a persistent user-visible notification.
4. **Honest Capability Gating:** Power-off blocking, settings restriction, and remote lock on Android 14+ are strictly evaluated via official Android Enterprise (`DevicePolicyManager.isDeviceOwnerApp`). Standard Android devices transparently report `UNSUPPORTED`.
5. **QR Pairing Safety:** QR codes contain only the verified HTTPS server URL and a short-lived (5 min) single-use pairing code — never user passwords or permanent tokens.
6. **APK Integrity:** Release APKs are signed via CI/CD secrets (never committed) and verified via SHA-256 checksum before invoking Android's standard `PackageInstaller`.
7. **Multi-Tenant Isolation:** Every device, location, geofence, and command query enforces strict `userId` ownership.
