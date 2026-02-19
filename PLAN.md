Mermaid Diagram Management Application — Plan
1. Objective

Build a scalable web application that allows users to:

Create Mermaid diagrams

Edit diagrams with live preview

Store multiple diagrams persistently

Reopen and modify saved diagrams

Delete diagrams

Export diagrams (SVG / PNG)

The system should be production-ready and deployable on Vercel.

2. Core Use Cases
Primary Users

Developers

Architects

Product teams

Technical documentation teams

Main Scenarios

User creates a new diagram.

User edits Mermaid syntax with live rendering.

User saves diagram to database.

User views list of all saved diagrams.

User reopens and updates existing diagrams.

User exports diagram for documentation or sharing.

3. Non-Functional Requirements
Scalability

Must support thousands of diagrams.

Architecture should allow multi-user support in future.

Database must handle concurrent reads/writes efficiently.

Stateless API design.

Compatible with serverless deployment.

Performance

Rendering must occur client-side.

Avoid unnecessary server calls during editing.

Efficient data fetching and pagination-ready design.

Maintainability

Clean project structure.

Modular components.

Clear separation of UI, API, and data layers.

Database abstraction layer (ORM or similar).

Extensibility

Future phases may include:

Authentication

Diagram versioning

Sharing via public links

Folder organization

Team collaboration

Design should not block these future features.

4. Base Tech Stack
Frontend

Next.js (App Router)

TypeScript

TailwindCSS (or similar utility-based styling)

Mermaid.js (client-side rendering)

Backend

Next.js Route Handlers (serverless APIs)

Database (Recommended)

PostgreSQL (serverless-friendly)

Preferred provider:

Neon (PostgreSQL, optimized for Vercel)

Alternative acceptable:

Supabase PostgreSQL

ORM / Data Layer

Prisma or equivalent modern ORM

Deployment

Vercel (Frontend + API)

Serverless PostgreSQL provider

5. Architectural Guidelines

Serverless-friendly design.

Keep rendering on client side.

Store raw Mermaid code in database (not generated images).

Design APIs RESTfully.

Avoid tight coupling between UI and storage layer.

Use environment-based configuration.

6. Data Model (Conceptual)

Each Diagram should contain:

Unique identifier

Title / name

Mermaid code content

Metadata (timestamps)

Optional description

Design schema so multi-user support can be added later without migration complexity.

7. Deployment Requirements

Must run locally via npm run dev

Must build successfully for production

Must deploy cleanly to Vercel

Environment variables handled properly

Database migrations manageable

8. Definition of Success

The application is considered complete when:

Multiple diagrams can be created and stored.

Diagrams persist in PostgreSQL.

Live preview works correctly.

Update and delete operations function properly.

Export functionality works.

Deployment to Vercel is successful.