# Complete Guide: Workspaces vs. Projects & Project Editing

![Current Projects View](C:/Users/msms5/.gemini/antigravity/brain/a7e9dbdb-2881-4704-ac98-360c3ac26ae3/.user_uploaded/media_1791705310082_685f4151.png)

---

## 1. Where to Edit Project Name, GitHub Repo URL, Slug, Description & Status

Previously, the Project card only had icons for **Toggle Status**, **Archive**, and **Delete** at the bottom-right, with no **Edit** button. We have now added **three direct ways** to edit any project in [App.tsx](file:///d:/IDP/src/App.tsx#L1638-L2165) and [`updateProject`](file:///d:/IDP/src/services/api.ts#L585-L654):

1. **`Edit` Button on Every Project Card**:
   - Located in the bottom-right action bar of every project card (`[ ✎ Edit ]`).
   - Clicking **Edit** opens the **Edit Project Configuration** panel at the top of the `/projects` page.
2. **`Change URL` / `+ Link GitHub Repository URL` Shortcut**:
   - Right next to the GitHub URL link on each project card, click **Change URL** (or **+ Link GitHub Repository URL** if none is set) to jump straight into editing the repository link.
3. **Smart GitHub URL Normalizer (`Use Repo Root`)**:
   - In your screenshot, the project `MAnish` had a deep file link pasted as the repo URL:
     `https://github.com/DummyMe-one/IDP/blob/main/supabase/...`
   - When you open **Edit** on a project whose URL contains `/blob/...` or `/tree/...`, the portal automatically detects the deep file path and shows a 1-click **`Use Repo Root`** button (`https://github.com/DummyMe-one/IDP`) via [`extractRepositoryRootUrl`](file:///d:/IDP/src/App.tsx#L1614-L1634).

### What You Can Edit in the Project Editor

| Field                              | Purpose                                                            | Example                                 |
| :--------------------------------- | :----------------------------------------------------------------- | :-------------------------------------- |
| **Project Name**                   | Display name of the application, microservice, or repo             | `Shivam Electronics Web Store`          |
| **Project Slug**                   | URL-safe identifier (auto-updates with name or custom)             | `/shivam-electronics-web-store`         |
| **GitHub / GitLab Repository URL** | Root URL of the Git repository used for Branch Sync & Integrations | `https://github.com/manish5476/IDP`     |
| **Status**                         | Lifecycle state (`Active`, `Paused`, `Archived`)                   | `Active`                                |
| **Workspace**                      | Reassign/move the project to another Workspace                     | `Shivam Electronics Landing`            |
| **Description**                    | Architecture summary, tech stack, or deployment notes              | `Next.js storefront + Supabase backend` |

---

## 2. Why Do We Create Workspaces vs. Projects? (Complete Architecture)

In an **Internal Developer Portal (IDP)** (similar to Vercel Teams, GitHub Organizations, Linear Workspaces, or HashiCorp Vault Namespaces), resources are organized into a **4-level security and operational hierarchy**:

```mermaid
flowchart TD
    U["User Account + Zero-Knowledge Vault<br/>(Argon2id/PBKDF2 Master Key + X25519 Keypair)"]

    subgraph WS1["Level 1: WORKSPACE (Company / Client / Department)"]
        direction TB
        WM["Team Members & RBAC Roles<br/>(Owner, Admin, Developer, Viewer)"]
        AL["Workspace Audit Trail<br/>(Security & Compliance Logs)"]

        subgraph P1["Level 2: PROJECT A (Storefront Repo)"]
            E1["Level 3: 4 Isolated Environments<br/>(Development, Testing, Staging, Production)"]
            S1["Level 4: Encrypted Secrets (AES-256-GCM)<br/>GitHub Branches, Kanban Tasks, Integrations"]
            E1 --> S1
        end

        subgraph P2["Level 2: PROJECT B (Backend API Repo)"]
            E2["Level 3: 4 Isolated Environments<br/>(Development, Testing, Staging, Production)"]
            S2["Level 4: Encrypted Secrets (AES-256-GCM)<br/>GitHub Branches, Kanban Tasks, Integrations"]
            E2 --> S2
        end

        subgraph P3["Level 2: PROJECT C (Mobile App Repo)"]
            E3["Level 3: 4 Isolated Environments<br/>(Development, Testing, Staging, Production)"]
            S3["Level 4: Encrypted Secrets (AES-256-GCM)<br/>GitHub Branches, Kanban Tasks, Integrations"]
            E3 --> S3
        end
    end

    U --> WS1
```

### Why You Need Workspaces (Instead of Putting Everything in Projects)

| Dimension                               | **Workspace** (`workspaces` table)                                                                    | **Project** (`projects` table)                                                                                                         |
| :-------------------------------------- | :---------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------- |
| **Real-World Meaning**                  | A **Company**, **Client**, **Business Unit**, or **Engineering Department**                           | A single **GitHub Repository**, **Microservice**, **Website**, or **App**                                                              |
| **Example (Your Screenshot)**           | **`Shivam Electronics`** (the client or company)                                                      | 1. `Shivam Landing Page` (Frontend repo)<br/>2. `Shivam Inventory API` (Backend repo)<br/>3. `Shivam Billing Worker` (Payment service) |
| **Who Has Access (RBAC)**               | You invite **Team Members** (`owner`, `admin`, `developer`, `viewer`) once at the **Workspace** level | Every member in the Workspace automatically gets role-based access to the Projects inside it                                           |
| **Multi-Client / Multi-Team Isolation** | Keeps Client A (_Shivam Electronics_) 100% isolated from Client B (_Personal R&D_ or _Acme Corp_)     | Keeps the `DATABASE_URL` and tasks of the _Landing Page_ separate from the _Inventory API_                                             |
| **GitHub Repository Mapping**           | Does **not** map to a single repo (a company has many repos)                                          | Maps **1-to-1** with a specific GitHub repository (`repository_url`) and its Git branches                                              |
| **Environments & Secrets**              | Holds the security policy boundary                                                                    | Automatically provisions **4 isolated environments** (`Development`, `Testing`, `Staging`, `Production`) per project                   |

---

## 3. Concrete Example: How to Structure Your Portal

Suppose you build software for **Shivam Electronics** and also have your own **Internal Tools**:

1. **Workspace 1: `Shivam Electronics`**
   - **Team Members**: You (`owner`) + your frontend developer (`developer`) + the client stakeholder (`viewer`).
   - **Project 1**: `Shivam Landing Website` → Linked to `https://github.com/manish5476/shivam-landing`
     - _Environments_: `Development`, `Testing`, `Staging`, `Production`
     - _Encrypted Secrets_: `VITE_SUPABASE_URL`, `VITE_STRIPE_PUBLIC_KEY`
     - _Tasks_: Kanban board for landing page UI tasks
   - **Project 2**: `Shivam Order API` → Linked to `https://github.com/manish5476/shivam-api`
     - _Environments_: `Development`, `Testing`, `Staging`, `Production`
     - _Encrypted Secrets_: `DATABASE_URL`, `STRIPE_SECRET_KEY`, `JWT_SECRET`
     - _Tasks_: Kanban board for backend API tasks

2. **Workspace 2: `Manish Personal Lab`**
   - **Team Members**: Only you (`owner`). The client from _Shivam Electronics_ cannot see anything in this workspace.
   - **Project 1**: `IDP Developer Portal` → Linked to `https://github.com/manish5476/IDP`

---

## 4. End-to-End Data Flow Across All Pages

```mermaid
sequenceDiagram
    participant Dev as Developer
    participant WS as Workspace Context
    participant PRJ as Project Context
    participant VLT as Zero-Knowledge Vault
    participant DB as Supabase / LocalDB

    Dev->>WS: 1. Select or Create Workspace ("Shivam Electronics")
    WS->>DB: Load workspace_members, invitations, projects
    Dev->>PRJ: 2. Create or Edit Project ("Landing App" + GitHub Repo URL)
    PRJ->>DB: Auto-provision 4 Environments (Dev, Test, Stage, Prod) + main branch
    Dev->>VLT: 3. Initialize / Unlock Vault with Master Passphrase
    VLT->>VLT: Derive AES-256-GCM Vault Key in Browser Memory
    Dev->>PRJ: 4. Add Secret in Environments Page (e.g. API_KEY)
    PRJ->>VLT: Encrypt plaintext -> { ciphertext, nonce }
    VLT->>DB: Store ONLY ciphertext + nonce (Zero-Knowledge)
    Dev->>PRJ: 5. Sync GitHub Branches / Manage Kanban Tasks
    PRJ->>DB: Record Audit Event in Workspace Activity Feed
```
