# System Architecture & Design

This document explains the technical architecture, design decisions, and data flow of the Event Management Platform.

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                       Client (Browser)                       │
│  Next.js 14 App Router + React + TypeScript + Tailwind CSS  │
└──────────────────┬──────────────────────────────────────────┘
                   │
                   │ HTTP/HTTPS
                   │
┌──────────────────▼──────────────────────────────────────────┐
│                   Next.js API Routes                         │
│         (Serverless Functions on Vercel/Node.js)            │
├──────────────────────────────────────────────────────────────┤
│  ┌─────────────┐  ┌─────────────┐  ┌──────────────────┐    │
│  │   Auth      │  │   Events    │  │   Registrations  │    │
│  │   Layer     │  │   Manager   │  │      Manager     │    │
│  └──────┬──────┘  └──────┬──────┘  └────────┬─────────┘    │
│         │                │                   │               │
│         └────────────────┴───────────────────┘               │
│                          │                                   │
└──────────────────────────┼───────────────────────────────────┘
                           │
                   ┌───────▼────────┐
                   │  Prisma ORM    │
                   └───────┬────────┘
                           │
                   ┌───────▼────────┐
                   │  PostgreSQL    │
                   │   Database     │
                   └────────────────┘
```

## Tech Stack Layers

### 1. Frontend Layer (Client-Side)
- **Framework**: Next.js 14 with App Router
- **UI Library**: React 18
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **State Management**: React Hooks (useState, useEffect)

### 2. Backend Layer (Server-Side)
- **API**: Next.js API Routes (serverless functions)
- **Authentication**: JWT + bcrypt
- **Email**: Nodemailer
- **File Upload**: fs/promises (local storage)

### 3. Data Layer
- **ORM**: Prisma Client
- **Database**: PostgreSQL
- **Migrations**: Prisma Migrate

## Authentication Flow

```
┌──────────┐         ┌─────────────┐         ┌──────────┐
│  Client  │────────▶│  /api/auth  │────────▶│   JWT    │
│ (Browser)│         │   /signup   │         │  Token   │
└──────────┘         └─────────────┘         └────┬─────┘
     │                                             │
     │◀────────────────────────────────────────────┘
     │            HTTP-only Cookie
     │
     │ All subsequent requests
     │
     ▼
┌─────────────┐
│   Protected │
│   API Route │
│  (verifies  │
│   token)    │
└─────────────┘
```

### Authentication Steps:

1. **Sign Up**:
   - User submits organization details
   - Password is hashed with bcrypt (10 salt rounds)
   - Organization created in database
   - JWT token generated with organizationId
   - Token sent as HTTP-only cookie

2. **Login**:
   - User submits email and password
   - System finds organization by email
   - Password verified with bcrypt.compare()
   - JWT token generated
   - Token sent as HTTP-only cookie

3. **Authorization**:
   - Every protected API route checks for token cookie
   - Token is verified with JWT secret
   - organizationId extracted from token payload
   - Database queries filtered by organizationId

4. **Logout**:
   - Cookie is deleted
   - Client redirected to login page

## Database Schema Design

### Entity Relationship

```
Organizations
     │
     │ 1:N
     ▼
   Events ───────┬─────────────┬──────────────┐
     │           │             │              │
     │ 1:N       │ 1:N         │ 1:N          │ 1:N
     ▼           ▼             ▼              ▼
FormFields  TicketCategories  Registrations  (pageData JSON)
                   │
                   │ 1:N
                   ▼
            Registrations
```

### Key Design Decisions:

1. **Slug for Public URLs**:
   - Each event has a unique slug (e.g., "techfest-2027")
   - Generated from event name
   - Duplicates get numeric suffix
   - Used in public URLs: `/event/techfest-2027`

2. **JSON Fields**:
   - `pageData` (in Events): Stores landing page configuration
   - `options` (in FormFields): Stores dropdown/radio/checkbox options
   - `formData` (in Registrations): Stores all form responses
   - **Why JSON?**: Flexible schema, no need for separate tables

3. **Ticket Capacity Tracking**:
   - `quantity`: Total seats in category
   - `remaining`: Available seats
   - `remaining` is decremented atomically on registration
   - Prevents overbooking with Prisma transactions

4. **Registration ID**:
   - User-visible ID: `REG-<timestamp>-<random>`
   - Separate from internal database ID
   - Easy to communicate and remember

## Event Creation Flow

```
1. Organization creates event
   └─▶ POST /api/events
       └─▶ Event saved with default pageData
           └─▶ Redirect to /dashboard/events/[id]

2. Build landing page
   └─▶ POST /api/events/[id]/page-builder
       └─▶ pageData JSON updated
           └─▶ Sections, colors, fonts saved

3. Build registration form
   └─▶ POST /api/events/[id]/form-fields
       └─▶ FormField records created
           └─▶ Each field has type, label, order

4. Set up ticket categories
   └─▶ POST /api/events/[id]/tickets
       └─▶ TicketCategory records created
           └─▶ Each with quantity and remaining

5. Publish event
   └─▶ PATCH /api/events/[id]
       └─▶ isPublished = true
           └─▶ Public URL becomes accessible
```

## Public Registration Flow

```
1. User visits /event/[slug]
   └─▶ GET /api/public/events/[slug]
       └─▶ Fetch event, form fields, ticket categories
           └─▶ Render landing page

2. User selects ticket category
   └─▶ Client-side state update
       └─▶ Show registration form

3. User fills and submits form
   └─▶ POST /api/public/events/[slug]/register
       ├─▶ Validate ticket availability
       ├─▶ Create Registration (transaction)
       │   └─▶ Decrement ticket.remaining
       │   └─▶ Save formData as JSON
       ├─▶ Send confirmation email
       └─▶ Return registrationId
           └─▶ Redirect to confirmation page
```

## Data Access Control

### Server-Side Authorization

Every protected API route follows this pattern:

```typescript
// 1. Extract token from cookie
const token = request.cookies.get('token')?.value;

// 2. Verify token
const payload = verifyToken(token);

// 3. Get resource (e.g., event)
const event = await prisma.event.findUnique({
  where: { id: params.id }
});

// 4. Check ownership
if (event.organizationId !== payload.organizationId) {
  return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
}

// 5. Proceed with operation
```

This ensures organizations can only:
- View their own events
- Edit their own events
- See their own registrations

## File Upload Strategy

### Current Implementation (Local Storage)

```
1. File received in FormData
   └─▶ Convert to Buffer
       └─▶ Save to public/uploads/[type]/[timestamp]-[filename]
           └─▶ Store path in database: /uploads/[type]/[filename]
               └─▶ Next.js serves from public directory
```

**Pros**:
- Simple setup
- No external dependencies
- Fast for development

**Cons**:
- Not suitable for production scale
- Files lost on server restart (serverless)
- No CDN

### Production Recommendation

Replace with cloud storage:
- **Cloudinary**: Image optimization + CDN
- **AWS S3**: Scalable object storage
- **Firebase Storage**: Easy integration

## Email Service Architecture

```
Registration Submitted
    │
    ▼
sendConfirmationEmail()
    │
    ├─▶ Generate HTML template
    │   ├─ Registration ID
    │   ├─ Event details
    │   └─ Organizer contact
    │
    └─▶ Nodemailer transport
        └─▶ Gmail SMTP
            └─▶ Email sent
```

**Error Handling**: Email failure doesn't block registration. Registration succeeds even if email fails.

## Security Measures

### 1. Password Security
- Hashed with bcrypt (salt rounds: 10)
- Never stored or transmitted in plain text
- Never logged or exposed in API responses

### 2. Token Security
- JWT stored in HTTP-only cookie
- Not accessible via JavaScript (XSS protection)
- SameSite=lax (CSRF protection)
- 7-day expiration

### 3. API Security
- Server-side authorization on every protected route
- organizationId checked against resource ownership
- Input validation on all endpoints

### 4. Database Security
- Prisma parameterized queries (SQL injection prevention)
- No raw SQL queries
- Transactions for critical operations (ticket booking)

### 5. File Upload Security
- File type validation (accept="image/*")
- Unique filenames (timestamp prefix)
- Stored outside /api and /_next directories

## Performance Optimizations

### 1. Database Queries
- Include only needed relations
- Use select to fetch specific fields
- Prisma query optimization

### 2. Next.js Features
- Server-side rendering for public pages
- API routes are serverless (auto-scaling)
- Image optimization (Next.js Image component)

### 3. Client-Side
- React hooks for local state
- Form validation before API call
- Loading states to improve UX

## Scalability Considerations

### Current Limitations
- File storage on local filesystem
- Single database instance
- Email sending is synchronous

### Scaling Strategy

**For 1,000 users**:
- Current architecture is sufficient
- Add Redis for session caching

**For 10,000 users**:
- Move to cloud file storage (S3/Cloudinary)
- Add database read replicas
- Implement background job queue for emails

**For 100,000+ users**:
- Microservices architecture
- Separate auth service
- Event-driven architecture (message queues)
- Horizontal database scaling
- CDN for static assets

## Error Handling Strategy

### API Routes
```typescript
try {
  // Operation
  return NextResponse.json({ data });
} catch (error) {
  console.error('Error:', error);
  return NextResponse.json(
    { error: 'User-friendly message' },
    { status: 500 }
  );
}
```

### Client-Side
```typescript
try {
  const res = await fetch('/api/...');
  if (!res.ok) throw new Error(data.error);
  // Success
} catch (error) {
  setError(error.message);
  // Show error to user
}
```

## Testing Strategy (Recommended)

Although not implemented in this assignment, here's the recommended testing approach:

### Unit Tests
- Test utility functions (generateSlug, hashPassword, etc.)
- Test form validation logic
- Use Jest + React Testing Library

### Integration Tests
- Test API routes with mock database
- Test authentication flow
- Use Supertest for API testing

### E2E Tests
- Test complete user flows
- Use Playwright or Cypress
- Test: signup → create event → build page → register → view registrations

## Deployment Architecture

### Recommended Platform: Vercel

```
GitHub Push
    │
    ▼
Vercel Build
    │
    ├─▶ Install dependencies
    ├─▶ Run Prisma generate
    ├─▶ Build Next.js
    └─▶ Deploy
        │
        ├─▶ Frontend (CDN)
        ├─▶ API Routes (Serverless Functions)
        └─▶ Database (External PostgreSQL)
```

**Advantages**:
- Zero-config deployment
- Automatic HTTPS
- Global CDN
- Serverless functions auto-scale
- Preview deployments for PRs

---

## Conclusion

This architecture provides:
- ✅ **Scalability**: Can handle thousands of events and registrations
- ✅ **Security**: JWT auth, password hashing, server-side authorization
- ✅ **Maintainability**: TypeScript, Prisma, clean separation of concerns
- ✅ **Developer Experience**: Next.js, hot reload, type safety
- ✅ **User Experience**: Fast page loads, responsive design, intuitive flows

The modular design allows easy extension with new features like:
- Payment integration
- QR code tickets
- Advanced analytics
- Mobile app (using same API)
- Multi-language support
