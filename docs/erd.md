# Entity-Relationship Design — «اقرأ لي»

Milestone M1, task `P1-02`. Database: MongoDB Atlas with Mongoose. Every entity below becomes one Mongoose model in `server/src/models/` (`P2-07`), with `timestamps: true` (`createdAt`, `updatedAt`).

## Contents

1. Diagram
2. Entities and fields
3. Relationships
4. Embed or reference
5. Indexes
6. Integrity rules (no foreign keys in MongoDB)
7. Technical collections

---

## 1. Diagram

10 business entities. `||--o{` is one-to-many; `}o--o{` is many-to-many.

```mermaid
erDiagram
    USER ||--o{ DOCUMENT : owns
    USER }o--o{ DOCUMENT_TYPE : "specialties (reviewers)"
    DOCUMENT_TYPE ||--o{ DOCUMENT : classifies
    DOCUMENT ||--o{ CLAUSE : contains
    CLAUSE }o--o{ RISK_CATEGORY : "tagged with"
    DOCUMENT ||--o{ DEADLINE : has
    USER ||--o{ DEADLINE : follows
    CLAUSE |o--o{ DEADLINE : "source of"
    DOCUMENT ||--o{ SHARE : "shared through"
    USER ||--o{ SHARE : "views through"
    DOCUMENT ||--o{ REVIEW_REQUEST : "reviewed in"
    USER ||--o{ REVIEW_REQUEST : requests
    USER |o--o{ REVIEW_REQUEST : "reviews (reviewer)"
    REVIEW_REQUEST ||--o{ MESSAGE : contains
    USER ||--o{ MESSAGE : sends
    USER ||--o{ NOTIFICATION : receives
    USER |o--o{ CLAUSE : "corrects (reviewer)"

    USER {
        ObjectId _id PK
        string name
        string email UK
        string passwordHash
        string role "user | reviewer | admin"
        boolean isActive
        string language "ar | en"
        ObjectId_array specialties FK "DocumentType"
        number retentionDays "30 | 90 | 365"
    }
    DOCUMENT_TYPE {
        ObjectId _id PK
        string key UK
        string nameAr
        string nameEn
        string promptHints
        boolean isActive
    }
    RISK_CATEGORY {
        ObjectId _id PK
        string key UK
        string nameAr
        string nameEn
        string descriptionAr
        string descriptionEn
        string defaultSeverity "high | medium | info"
        boolean isActive
    }
    DOCUMENT {
        ObjectId _id PK
        ObjectId owner FK "User"
        string title
        ObjectId type FK "DocumentType, null until classified"
        number typeConfidence
        boolean typeNeedsConfirmation
        string language "ar | en"
        object_array files "embedded"
        object_array pages "embedded, with lines"
        string status "queued | processing | done | failed"
        string stage
        number percent
        string errorCode
        string summary
        string_array obligations
        string highestSeverity
        date consentAt
        number retentionDays
        date deleteAt
        date startedAt
        number processingMs
    }
    CLAUSE {
        ObjectId _id PK
        ObjectId document FK "Document"
        number order
        string key "c1, c2 ..."
        string text
        number page
        number lineStart
        number lineEnd
        string plain
        string whyRisky
        string whatToDo
        ObjectId_array categories FK "RiskCategory"
        string severity "high | medium | info | none"
        object modelScores
        boolean uncertain
        string source "ai | reviewer"
        ObjectId editedBy FK "User"
        date editedAt
    }
    DEADLINE {
        ObjectId _id PK
        ObjectId document FK "Document"
        ObjectId user FK "User"
        ObjectId clause FK "Clause, optional"
        string title
        date date "null until confirmed"
        string relativeText
        boolean needsConfirmation
        string source "ai | user"
        boolean remind7Sent
        boolean remind1Sent
    }
    SHARE {
        ObjectId _id PK
        ObjectId document FK "Document"
        ObjectId owner FK "User"
        ObjectId viewer FK "User"
    }
    REVIEW_REQUEST {
        ObjectId _id PK
        ObjectId document FK "Document"
        ObjectId user FK "User (owner)"
        ObjectId reviewer FK "User, null until claimed"
        ObjectId type FK "DocumentType"
        string status "open | claimed | done"
        string note
        date claimedAt
        date doneAt
        number correctedCount
    }
    MESSAGE {
        ObjectId _id PK
        ObjectId reviewRequest FK "ReviewRequest"
        ObjectId sender FK "User"
        string text
        date readAt
    }
    NOTIFICATION {
        ObjectId _id PK
        ObjectId user FK "User"
        string type
        object params
        string link
        boolean isRead
    }
```

`ObjectId_array`, `object_array` and `string_array` mean arrays (`[ObjectId]`, `[{...}]`, `[String]`); Mermaid does not allow `[]` in type names.

---

## 2. Entities and fields

Rules use Mongoose validators (`required`, `enum`, `minlength`, `maxlength`, `min`, `max`, `match`, `trim`, `lowercase`, `default`). "ref" means an `ObjectId` with `ref` to that model.

### 2.1 `User`

| Field | Type | Rules |
|---|---|---|
| `name` | String | required, trim, 2–80 |
| `email` | String | required, unique, lowercase, trim, email format |
| `passwordHash` | String | required, bcrypt hash; `select: false` so it is never returned |
| `role` | String | enum `user` `reviewer` `admin`, default `user` |
| `isActive` | Boolean | default `true` |
| `language` | String | enum `ar` `en`, default `ar` |
| `specialties` | [ref `DocumentType`] | default `[]`; used only when `role` is `reviewer` |
| `retentionDays` | Number | enum `30` `90` `365`, default `90`; default for new documents |

### 2.2 `DocumentType`

| Field | Type | Rules |
|---|---|---|
| `key` | String | required, unique, lowercase, `^[a-z_]{2,30}$`; cannot change after creation |
| `nameAr` | String | required, trim, 2–60 |
| `nameEn` | String | required, trim, 2–60 |
| `promptHints` | String | trim, max 2000; type-specific instructions added to the Gemini prompt |
| `isActive` | Boolean | default `true` |

Seeded by migration `002`: `rental`, `employment`, `ownership`, `court`, `bank`, `other` (`PLAN.en.md` 5.6).

### 2.3 `RiskCategory`

| Field | Type | Rules |
|---|---|---|
| `key` | String | required, unique, lowercase, `^[a-z_]{2,30}$`; cannot change after creation |
| `nameAr` | String | required, trim, 2–60 |
| `nameEn` | String | required, trim, 2–60 |
| `descriptionAr` | String | trim, max 500 |
| `descriptionEn` | String | trim, max 500 |
| `defaultSeverity` | String | enum `high` `medium` `info`, default `medium` |
| `isActive` | Boolean | default `true` |

Seeded by migration `003`: the 12 codes in `PLAN.en.md` 5.6.

### 2.4 `Document`

| Field | Type | Rules |
|---|---|---|
| `owner` | ref `User` | required |
| `title` | String | required, trim, 1–120 |
| `type` | ref `DocumentType` | default `null` until the classify stage |
| `typeConfidence` | Number | 0–1, default `null` |
| `typeNeedsConfirmation` | Boolean | default `false`; `true` when `typeConfidence` < 0.6 |
| `language` | String | enum `ar` `en`, required; the user's language at upload; the explanation language |
| `files` | [File] embedded | 1–5 items; see below |
| `pages` | [Page] embedded | 1–5 items total; see below |
| `status` | String | enum `queued` `processing` `done` `failed`, default `queued` |
| `stage` | String | enum `ocr` `classify` `split` `score` `explain` `verify` `save`, default `null` |
| `percent` | Number | 0–100, default `0` |
| `errorCode` | String | enum `OCR_FAILED` `AI_FAILED` `TIMEOUT` `FILE_MISSING`, default `null` |
| `summary` | String | max 3000, default `""` |
| `obligations` | [String] | each max 500 |
| `highestSeverity` | String | enum `high` `medium` `info` `none`, default `null`; computed from clauses on save and after reviewer edits; used by the severity filter |
| `consentAt` | Date | required; when the user accepted sending redacted text, and images of unclear pages, to Google |
| `retentionDays` | Number | enum `30` `90` `365`, required (copied from the user, changeable) |
| `deleteAt` | Date | required; `createdAt` + `retentionDays` |
| `startedAt` | Date | set when processing starts; used to find stuck analyses |
| `processingMs` | Number | total analysis time |

**File** (embedded in `files`):

| Field | Type | Rules |
|---|---|---|
| `publicId` | String | required, must start with `docs/<ownerId>/` |
| `format` | String | enum `jpg` `png` `pdf` |
| `bytes` | Number | ≤ 8 MB for images, ≤ 10 MB for PDF |
| `pageCount` | Number | 1 for images, 1–5 for a PDF |

**Page** (embedded in `pages`):

| Field | Type | Rules |
|---|---|---|
| `number` | Number | 1-based position in the document |
| `file` | Number | index in `files` |
| `pageInFile` | Number | 1-based page inside a PDF; 1 for images |
| `width`, `height` | Number | pixels of the analyzed image |
| `source` | String | enum `pdf_text` `ocr` `gemini`; `gemini` pages have no boxes |
| `confidence` | Number | 0–100 mean OCR confidence, `null` for `pdf_text` |
| `lines` | [Line] embedded | read lines in reading order |

**Line** (embedded in `pages.lines`): `text` (String), `box` (`{ x, y, w, h }` in page pixels, `null` when unknown). Text is stored after redaction.

### 2.5 `Clause`

| Field | Type | Rules |
|---|---|---|
| `document` | ref `Document` | required |
| `order` | Number | required, ≥ 1 |
| `key` | String | required, `^c\d+$`; unique within the document; the `clauseId` used by Gemini (5.5) |
| `text` | String | required, max 5000; the original (redacted) clause text |
| `page` | Number | required, 1-based |
| `lineStart`, `lineEnd` | Number | line indexes in that page; `null` for reviewer-added clauses without lines |
| `plain` | String | max 2000; «يعني إيه» |
| `whyRisky` | String | max 2000; «ليه خطير» |
| `whatToDo` | String | max 2000; «تعمل إيه» |
| `categories` | [ref `RiskCategory`] | default `[]` |
| `severity` | String | enum `high` `medium` `info` `none`, default `none` |
| `modelScores` | Map of Number | Model B score (0–1) per risk key; empty when `CLAUSE_MODEL=off` |
| `uncertain` | Boolean | default `false` |
| `source` | String | enum `ai` `reviewer`, default `ai` |
| `editedBy` | ref `User` | default `null`; the reviewer who corrected it |
| `editedAt` | Date | default `null` |

A clause counts as **corrected** when `editedBy` is set or `source` is `reviewer`. The admin's AI accuracy metric (`/stats/ai-accuracy`) is corrected clauses ÷ all clauses, over documents whose review is `done`.

### 2.6 `Deadline`

| Field | Type | Rules |
|---|---|---|
| `document` | ref `Document` | required |
| `user` | ref `User` | required; the document owner |
| `clause` | ref `Clause` | default `null` |
| `title` | String | required, trim, 1–200 |
| `date` | Date | default `null`; required when `needsConfirmation` is `false` |
| `relativeText` | String | max 300; e.g. «خلال 15 يوم من الإعلان» |
| `needsConfirmation` | Boolean | default `false` |
| `source` | String | enum `ai` `user`, default `user` |
| `remind7Sent` | Boolean | default `false` |
| `remind1Sent` | Boolean | default `false` |

Changing `date` resets both reminder flags.

### 2.7 `Share`

| Field | Type | Rules |
|---|---|---|
| `document` | ref `Document` | required |
| `owner` | ref `User` | required; equals `Document.owner` |
| `viewer` | ref `User` | required; not equal to `owner` |

Unique on `{ document, viewer }`.

### 2.8 `ReviewRequest`

| Field | Type | Rules |
|---|---|---|
| `document` | ref `Document` | required |
| `user` | ref `User` | required; the document owner |
| `reviewer` | ref `User` | default `null`; set on claim |
| `type` | ref `DocumentType` | required; copied from the document when created, so the queue filters by specialty without reading the document |
| `status` | String | enum `open` `claimed` `done`, default `open` |
| `note` | String | trim, max 500 |
| `claimedAt`, `doneAt` | Date | default `null` |
| `correctedCount` | Number | default `0`; set when the review is finished |

Allowed status changes: `open` → `claimed` → `done`. Nothing else.

### 2.9 `Message`

| Field | Type | Rules |
|---|---|---|
| `reviewRequest` | ref `ReviewRequest` | required |
| `sender` | ref `User` | required; the owner or the assigned reviewer |
| `text` | String | required, trim, 1–2000 |
| `readAt` | Date | default `null` |

### 2.10 `Notification`

| Field | Type | Rules |
|---|---|---|
| `user` | ref `User` | required |
| `type` | String | enum `analysis_done` `analysis_failed` `deadline_reminder` `document_shared` `review_claimed` `review_message` `review_done` |
| `params` | Object | values for the text, e.g. `{ title, days }`; the client builds the text with `t("notifications.<type>", params)` |
| `link` | String | app path to open, e.g. `/documents/<id>` |
| `isRead` | Boolean | default `false` |

---

## 3. Relationships

| # | From | To | Kind | Stored as |
|---|---|---|---|---|
| 1 | `User` | `Document` | one-to-many | `Document.owner` |
| 2 | `DocumentType` | `Document` | one-to-many | `Document.type` |
| 3 | `Document` | `Clause` | one-to-many | `Clause.document` |
| 4 | `Document` | `Deadline` | one-to-many | `Deadline.document` |
| 5 | `User` | `Deadline` | one-to-many | `Deadline.user` |
| 6 | `Clause` | `Deadline` | one-to-many (optional) | `Deadline.clause` |
| 7 | `Document` | `ReviewRequest` | one-to-many | `ReviewRequest.document` |
| 8 | `User` (owner) | `ReviewRequest` | one-to-many | `ReviewRequest.user` |
| 9 | `User` (reviewer) | `ReviewRequest` | one-to-many (optional) | `ReviewRequest.reviewer` |
| 10 | `ReviewRequest` | `Message` | one-to-many | `Message.reviewRequest` |
| 11 | `User` | `Message` | one-to-many | `Message.sender` |
| 12 | `User` | `Notification` | one-to-many | `Notification.user` |
| 13 | `User` (reviewer) | `Clause` | one-to-many (optional) | `Clause.editedBy` |
| 14 | `User` (reviewer) ↔ `DocumentType` | — | **many-to-many** | array `User.specialties` |
| 15 | `Clause` ↔ `RiskCategory` | — | **many-to-many** | array `Clause.categories` |
| 16 | `Document` ↔ `User` (viewers) | — | **many-to-many** | join entity `Share` |

10 entities; 13 one-to-many and 3 many-to-many relationships. The course minimum is 6–8 entities with both kinds.

---

## 4. Embed or reference

Lecture 9 rule: embed what is always read with its parent and has no life of its own; reference what is queried, paginated or changed on its own.

| Data | Choice | Reason |
|---|---|---|
| `Document.files`, `Document.pages`, `pages.lines` | embed | Always read with the document; at most 5 pages; never queried alone; deleted with the document |
| `Document.obligations` | embed | Short list shown only with the document |
| `Clause` | reference | Edited one by one by reviewers, counted for statistics, filtered by severity |
| `Deadline` | reference | Listed across all documents of a user, queried by date by the daily job |
| `Share` | reference (join entity) | Many-to-many with its own owner and viewer queries |
| `Message` | reference | Grows without limit; paginated |
| `Notification` | reference | Paginated, marked read one by one |
| `User.specialties`, `Clause.categories` | array of references | Small lists; the other side is reference data |
| `ReviewRequest.type` | copied reference | The reviewer queue filters by specialty without opening the document (no content before claiming) |
| `Document.highestSeverity` | computed copy | The list filter by severity stays one indexed query instead of a join |

---

## 5. Indexes

Created by migration `001` (`P2-08`).

| Collection | Index | Used by |
|---|---|---|
| `users` | `{ email: 1 }` unique | login, register |
| `users` | `{ role: 1, isActive: 1 }` | admin user list filters |
| `documenttypes` | `{ key: 1 }` unique | lookups by key |
| `riskcategories` | `{ key: 1 }` unique | lookups by key |
| `documents` | `{ owner: 1, createdAt: -1 }` | «مستنداتي» list |
| `documents` | `{ owner: 1, status: 1 }` | one running analysis per user |
| `documents` | `{ deleteAt: 1 }` | daily purge |
| `documents` | `{ status: 1, startedAt: 1 }` | stuck analysis cleanup |
| `clauses` | `{ document: 1, order: 1 }` | document view |
| `clauses` | `{ document: 1, key: 1 }` unique | verify step, reviewer edits |
| `deadlines` | `{ user: 1, date: 1 }` | upcoming deadlines list |
| `deadlines` | `{ date: 1 }` | daily reminders |
| `shares` | `{ viewer: 1 }` | «مشارَك معي» |
| `shares` | `{ document: 1, viewer: 1 }` unique | no duplicate share |
| `reviewrequests` | `{ status: 1, reviewer: 1 }` | reviewer "mine" list |
| `reviewrequests` | `{ status: 1, type: 1, createdAt: -1 }` | reviewer queue by specialty |
| `reviewrequests` | `{ document: 1, status: 1 }` | one open request per document |
| `messages` | `{ reviewRequest: 1, createdAt: 1 }` | chat history |
| `notifications` | `{ user: 1, isRead: 1, createdAt: -1 }` | notification list and unread count |
| `ratelimits` | `{ key: 1 }` unique; `{ expiresAt: 1 }` TTL `expireAfterSeconds: 0` | rate limit counters |

---

## 6. Integrity rules (no foreign keys in MongoDB)

MongoDB does not enforce references, so controllers do it (`P2-10`):

1. **Before saving a reference**, the controller checks the referenced record exists and is allowed: a deadline's document is owned by the user; a share's viewer is an active `user` account; specialties and categories exist and are active; a reviewer claims only a type in their specialties.
2. **Deleting a document** deletes, in this order: messages of its review requests, review requests, shares, deadlines, clauses, its Cloudinary files, then the document. Used by `DELETE /documents/:id`, account deletion and the daily purge.
3. **Deleting an account** deletes the user's documents (rule 2), their notifications and shares where they are the viewer. Review requests they reviewed keep `reviewer` as `null`. The last active admin cannot be deleted.
4. **Deleting a document type or risk category** is refused with 409 `IN_USE` while any document, reviewer specialty, review request or clause references it; deactivate it instead.
5. **Status rules** live in the controllers: `Document.status` follows `queued` → `processing` → `done` | `failed` (retry: `failed` → `queued`); `ReviewRequest.status` follows `open` → `claimed` → `done`.
6. **Mongoose `sanitizeFilter`** is on, so a request body cannot inject query operators such as `$ne`.

---

## 7. Technical collections

Not business entities; listed for completeness.

| Collection | Owner | Content |
|---|---|---|
| `sessions` | `connect-mongo` | session id, `userId`, `role`, expiry (TTL `SESSION_TTL_DAYS`) |
| `ratelimits` | model `RateLimit` (`P2-15`) | `key` (e.g. `login:<ip>`), `count`, `expiresAt` (TTL) |
| `changelog` | `migrate-mongo` | applied migrations |
