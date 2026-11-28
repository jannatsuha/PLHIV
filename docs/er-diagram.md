# HIV Care BD — Entity Relationship (ER) Diagram & Data Boundaries

This ER diagram reflects the live PostgreSQL schema (`apps/api/prisma/schema.prisma`, migration `202611240004_srs_complete`).

```mermaid
erDiagram
    Staff {
        uuid id PK
        string name
        Role role "EDITOR|REVIEWER|VERIFIER|COORDINATOR|WORKER|OPPORTUNITY_STAFF|ADMIN"
        string keyHash UK "SHA-256 hash of personal key"
        boolean enabled
        datetime createdAt "UTC"
    }

    Entry {
        uuid id PK
        string slug UK "Stable public URL slug"
        Kind kind "RESOURCE|ARTICLE|FAQ|SERVICE|RIGHTS|TRAINING|JOB|INTERNSHIP|SCHOLARSHIP"
        string category
        string bn
        string en
        string summaryBn
        string summaryEn
        text bodyBn
        text bodyEn
        string source
        string sourceTitle
        string url
        datetime sourcePublishedAt "UTC"
        string countryApplicability
        string division
        string district
        string upazila
        string address
        string publicPhone
        string publicEmail
        string openingHours
        string eligibility
        string referralRules
        string languages
        string accessibility
        string verificationEvidence
        boolean temporarilyUnavailable
        string providerName
        string deliveryMode
        string schedule
        string costInfo
        datetime deadline "UTC"
        string createdBy
        string previousId
        int version
        string approvedBy
        string reviewerRole
        datetime reviewedAt "UTC"
        datetime reviewDue "UTC"
        WorkflowStatus workflowStatus "DRAFT|PENDING_REVIEW|APPROVED|PUBLISHED|NEEDS_UPDATE|ARCHIVED"
        boolean published
        datetime createdAt "UTC"
        datetime updatedAt "UTC"
    }

    Member {
        uuid id PK
        string keyHash UK "SHA-256 hash of optional pseudonymous key"
        string displayName "Optional pseudonym"
        string consentVersion
        datetime createdAt "UTC"
        datetime updatedAt "UTC"
    }

    Ticket {
        uuid id PK
        string keyHash UK "SHA-256 hash of user reference code"
        string idempotencyKey UK "Prevents duplicate submissions"
        string category
        string preferredLanguage
        uuid memberId FK "Nullable, ON DELETE CASCADE"
        text privateMessage "AES-256-GCM encrypted"
        text privateNote "AES-256-GCM encrypted, staff-only"
        boolean contactConsent
        string partnerId "Approved SERVICE entry ID"
        datetime partnerConsentAt "UTC"
        text referralOutcome "AES-256-GCM encrypted"
        CaseState status "NEW|REVIEWED|ASSIGNED|CONTACT_ATTEMPTED|REFERRED|FOLLOW_UP|CLOSED|REOPENED"
        string assignedTo "Staff ID"
        text reply "AES-256-GCM encrypted"
        datetime followUpDueAt "UTC"
        string consentVersion
        datetime createdAt "UTC"
        datetime updatedAt "UTC"
        datetime expiresAt "UTC (30-day auto-sweep)"
    }

    Application {
        uuid id PK
        string keyHash UK "SHA-256 hash of applicant reference code"
        string idempotencyKey UK "Prevents duplicate submissions"
        uuid opportunityId FK "Entry.id, ON DELETE CASCADE"
        uuid memberId FK "Nullable, ON DELETE CASCADE"
        text applicantName "AES-256-GCM encrypted"
        text contactNote "AES-256-GCM encrypted"
        text statement "AES-256-GCM encrypted"
        ApplicationState status "SUBMITTED|UNDER_REVIEW|SHORTLISTED|ACCEPTED|REJECTED|WITHDRAWN"
        text staffReply "AES-256-GCM encrypted"
        string reviewedBy "OPPORTUNITY_STAFF ID"
        string consentVersion
        datetime createdAt "UTC"
        datetime updatedAt "UTC"
        datetime expiresAt "UTC (90-day auto-sweep)"
    }

    ConsentRecord {
        uuid id PK
        string subjectRef "Entity ID or anonymous ref (no raw PII)"
        string purpose "account_creation|support_processing|support_contact|named_referral|opportunity_application|ai_query"
        string dataCategories
        string recipient
        string consentVersion
        datetime grantedAt "UTC"
        datetime withdrawnAt "UTC nullable"
        string channel
    }

    Audit {
        uuid id PK
        string actor "Staff ID"
        string action
        string target
        text metadata "Non-sensitive JSON only"
        datetime time "UTC"
    }

    Member ||--o{ Ticket : "optional link (CASCADE)"
    Member ||--o{ Application : "optional link (CASCADE)"
    Entry ||--o{ Application : "opportunity listing (CASCADE)"
```

## Security & Ownership Boundaries

1. **Public Content & Directory (`Entry`)**: Read-only public endpoints (`GET /v1/library`, `/v1/entries/:slug`, `/v1/services`, `/v1/opportunities`, `/v1/ai/export`) filter strictly by `published = true`, `workflowStatus = PUBLISHED`, and non-expired `reviewDue`. Drafts, archived versions, and expired records are never exposed.
2. **Private Support Cases (`Ticket`)**: Completely isolated from `Application` and public endpoints. Messages, replies, staff notes, and referral outcomes are encrypted at rest with AES-256-GCM using `CASE_ENCRYPTION_KEY` stored outside the database. `WORKER` accounts see only cases explicitly assigned to them; `OPPORTUNITY_STAFF`, `EDITOR`, `REVIEWER`, `VERIFIER`, and `ADMIN` cannot decrypt or read private ticket contents.
3. **Opportunity Applications (`Application`)**: Accessible only to `OPPORTUNITY_STAFF` and the applicant holding the private code. Support coordinators and counsellors have zero access to applications, and employers/opportunity staff have zero access to support tickets or HIV status.
4. **Retention & Deletion**: `Retention` sweeps expired `Ticket` and `Application` rows on application startup and every 60 seconds. User withdrawal and account deletion immediately remove rows and stamp `ConsentRecord.withdrawnAt`.
