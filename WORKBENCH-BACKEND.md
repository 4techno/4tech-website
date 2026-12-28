# Engineering workspaces: persistence and activation

Observe analyzes user-supplied numeric CSV. Devtools validates acyclic system definitions. Deploy builds a release checklist and exportable handover record. These tools do not connect to equipment, provision cloud infrastructure, execute firmware, or deploy an application. Passing a checklist records the user's review; it does not certify a system.

## Data and authentication

The browser initializes the existing Firebase client when a tool workspace opens to check the account session and load its saved records. Imported data remains in the browser until the user chooses Save to account, Update saved record or Save a copy. Cloud records live at `users/{uid}/workbench/{id}`. Firebase Auth supplies the verified user's identity. Firestore rules independently enforce the matching UID and verified email on every read, create, update and delete. A founder claim does not provide access to another customer's private workbench. The public static export contains no private records or service-account credential.

Each document has exactly `kind`, `title`, `payload`, `schemaVersion`, `createdAt` and `updatedAt`. Kind is one of `observe`, `devtools` and `deploy`; title is 1 to 120 characters; JSON payload is 2 to 48,000 characters; schema version is integer 1. Timestamps come from the server, and creation time and kind cannot be changed. Rules enforce this envelope. Firestore cannot parse arbitrary JSON strings; the strict client parsers validate the document body before save and again on read. Future privileged processing must repeat these domain checks on the server and must never trust this user-authored payload.

Observe stores `{ "csv": "time,value\n0,1\n1,2" }`. CSV is limited to 2,000 rows and numeric, strictly increasing, nonnegative time in seconds. Values must be finite with absolute magnitude at most 10^12. There is no execution of spreadsheet expressions. Devtools permits at most 32 nodes and 64 directed edges. It rejects missing endpoints, duplicate identifiers, duplicate edges and cycles. Acyclic validation describes data flow, not the feasibility or stability of a physical control loop.

Deploy has four required review IDs: `scope`, `validation`, `security`, `handover`. Incomplete drafts may be saved. A ready result requires four explicit boolean completion values. The record is not a signed authorization, production deployment or safety assurance.

## Connection and failure behavior

The saved list queries the latest 100 records across all three tools and filters the selected tool in the browser. This uses Firestore's existing single-field `updatedAt` index, with no composite-index setup. Records outside that recent set require a future paginated archive interface.

The listener displays only server-confirmed data. Cache-only snapshots clear the saved list and show a loading state; a 15-second confirmation timeout reports the missing connection. Refresh saved records starts a new connection after an error. Account changes clear the list, selected record and title, and close the old listener. Invalid saved documents fail closed instead of being rendered as trusted data. Opening a record selects it for explicit updates; Save a copy creates a separate record. Save and delete use transactions, which fail offline. The UI receives success only after a server-acknowledged transaction. A 20-second timeout does not cancel an in-flight Firebase request, so the error explicitly says the result is unconfirmed and asks the user to refresh before retrying. Export remains the recovery path for local work.

## Activate cloud storage

1. Review the workbench rules added to the existing `firestore.rules` alongside the current customer-portal rules.
2. Run `npm test` in the site repository.
3. Run `npm test` in `backend/security-tests` with Node and Java 21 available. The emulator suite targets only the `demo-fourtech-portal-security` local project and cannot run against production.
4. From an authorized Firebase CLI session, deploy only the reviewed Firestore rules with `firebase deploy --only firestore:rules --project tech-customer-portal`. This release does not require a paid Cloud Functions deployment.
5. In a verified test account, create, reload, update and delete one record in every workspace. In a different account, confirm those records are absent. Confirm unverified and signed-out accounts cannot use cloud storage.
6. Publish the static frontend after the backend checks pass. Static frontend publication by itself does not activate new Firestore rules.

No production rules or test accounts were deployed or created by the implementation task. The existing Firebase project must be accessible to its authorized administrator before step 4. Until then, local tools work and cloud permission errors explain the remaining activation step.

## Privacy and scope

Validated data is kept in session storage for the current browser tab and reused by the homepage preview and full editor. Clear removes the local record. Browser session restoration can preserve a tab; download needed records before closing it. Data is uploaded only when the customer chooses cloud save. Cloud save sends the bounded document to the existing Firebase project. Customers can delete their own cloud records. No imported content is sent to analytics, the assistant, a newsletter provider or another customer. Do not import secrets, private keys, credentials or personal data into a technical graph or release note. No offline master password, UID override or role bypass is provided.
