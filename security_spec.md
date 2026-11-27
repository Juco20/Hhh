# Security Specification

## Data Invariants
1. A Server must belong to an authenticated user (`ownerId`).
2. An AttackerRecord must be tied to a user's monitoring space (`ownerId`).
3. User Settings are private to the user.
4. Timestamps (if used) must be server-validated.

## Validations
- `isValidId(id)`: Checks for alphanum + dashes, max 128 chars.
- `isValidServer(data)`: Validates name, group, metrics bounds.
- `isValidAttacker(data)`: Validates IP format (simple size check), risk score bounds.
- `isValidSettings(data)`: Validates theme and language enums.

## The Dirty Dozen (Test Cases)
1. Creating a server for another user.
2. Updating `ownerId` of an existing server.
3. Injecting a 1MB string into the `name` field.
4. Setting a negative `cpu` usage.
5. Deleting another user's server.
6. Reading settings of another user.
7. Updating settings with an invalid theme (e.g., 'pink').
8. Creating an attacker record with a risk score > 100.
9. Bypassing `ownerId` on an update to an attacker record.
10. Shadow update with extra fields on user profile.
11. Reading PII/Private settings without being authenticated.
12. Bulk reading servers without filtering by `ownerId` (list query check).
