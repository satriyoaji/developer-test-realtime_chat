## Technical Question

**Question:**

> Imagine you're building a website that allows users to submit photos. One of the requirements is that each photo must be reviewed by a moderator before it can be published. How would you design the logic for this process? What technologies would you use? Do you have any data structure in mind to support this based on your technology of choice to handle those data?

---

## Answer (Backend-focused design)

I’d design this as a **state-driven workflow** with asynchronous processing, so moderation is reliable, auditable, and scalable.

### 1) Core flow (high-level)

1. **User uploads photo** via API.
2. Backend stores original file in object storage (private by default).
3. Create DB record with status `PENDING_REVIEW`.
4. Publish a moderation job/event (queue) for pre-checks (virus scan, NSFW/abuse classifier, metadata validation).
5. Moderator sees items in a review queue sorted by oldest/highest-priority.
6. Moderator decision:
   - `APPROVED` → status becomes `PUBLISHED`, make CDN/public URL available.
   - `REJECTED` → status becomes `REJECTED`, keep private or move to restricted bucket.
7. Persist a full moderation audit trail (who, when, reason, previous/new state).

This gives a clear single source of truth and avoids race conditions.

---

### 2) Recommended technologies

Since this is backend-heavy, I’d use proven building blocks:

- **API / App layer**: Node.js (Fastify/Express), Go, Java (Spring Boot), or Python (FastAPI/fastify p)
- **Database**: PostgreSQL (strong consistency + rich querying)
- **Object storage**: AWS S3 / GCS / Azure Blob
- **Queue/event bus**: SQS + SNS, RabbitMQ, or Kafka (depending on throughput/event complexity)
- **Cache (optional)**: Redis for moderator queue snapshots / rate limiting / lock hints
- **CDN**: CloudFront/Fastly for published photos
- **AuthN/AuthZ**: JWT/OAuth + role-based access (`USER`, `MODERATOR`, `ADMIN`)
- **Observability**: OpenTelemetry + Prometheus/Grafana + structured logs

A practical stack: **PostgreSQL + S3 + SQS + backend service + Redis**.

---

### 3) Data model / structures

I’d model moderation explicitly as status + history.

#### `photos` table

- `id (uuid, pk)`
- `user_id (uuid, fk)`
- `storage_key (text)` – S3/GCS object key
- `status (enum)` – `UPLOADED`, `PENDING_REVIEW`, `UNDER_REVIEW`, `APPROVED`, `PUBLISHED`, `REJECTED`, `DELETED`
- `submitted_at (timestamp)`
- `published_at (timestamp, nullable)`
- `checksum (text)` – dedup/integrity
- `review_priority (int default 0)`
- `assigned_moderator_id (uuid, nullable)`
- `version (int)` – optimistic locking

#### `photo_moderation_events` table (append-only audit log)

- `id (uuid, pk)`
- `photo_id (uuid, fk)`
- `actor_id (uuid)` – moderator/system
- `action (enum)` – `AUTO_FLAG`, `ASSIGN`, `APPROVE`, `REJECT`, `UNPUBLISH`
- `from_status (enum)`
- `to_status (enum)`
- `reason_code (text, nullable)`
- `notes (text, nullable)`
- `created_at (timestamp)`

#### Helpful indexes

- `photos(status, submitted_at)` for review queue listing
- `photos(assigned_moderator_id, status)` for “my queue”
- `photo_moderation_events(photo_id, created_at)` for timeline

This structure keeps reads fast and gives compliance-friendly traceability.

---

### 4) Moderation queue logic

A robust moderator queue should avoid two moderators reviewing the same photo at once.

Options:

- **DB row locking** (simple and strong):
  - `SELECT ... FOR UPDATE SKIP LOCKED` to claim next item safely.
- **Lease/claim model**:
  - set `assigned_moderator_id` + `lease_expires_at`, reclaim on timeout.

I prefer `FOR UPDATE SKIP LOCKED` in PostgreSQL for straightforward concurrency control.

---

### 5) State machine (important)

Define allowed transitions only:

- `PENDING_REVIEW -> UNDER_REVIEW -> APPROVED -> PUBLISHED`
- `PENDING_REVIEW/UNDER_REVIEW -> REJECTED`
- `PUBLISHED -> UNPUBLISHED` (if policy violation detected later)

Enforce transitions in service layer (or DB constraints/triggers) to prevent invalid states.

---

### 6) Reliability & correctness considerations

- **Idempotency** for upload and moderation actions (client retries are common).
- **Transactional outbox pattern** if emitting events from DB-backed workflow.
- **At-least-once queue handling** with dedup keys.
- **Soft delete** for compliance and audit preservation.
- **Private-by-default storage ACL** until published.
- **Content safety checks** before moderation UI exposure.

---

### 7) Why this design works well

- Scales independently (uploads, automated checks, and moderation UI workers can scale separately).
- Strong auditability (every moderation decision recorded).
- Easy to reason about with explicit statuses.
- Good fit for backend teams already using relational DB + object storage + queue.

---
