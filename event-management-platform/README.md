# Event Management & Registration Platform

A full-stack web application where organizations can sign up, create events, build custom landing pages, collect registrations, and manage everything from a comprehensive dashboard.

## 🚀 Project Overview

This platform allows organizations to:
- Create and manage events
- Build custom landing pages without code
- Design dynamic registration forms
- Set up ticket categories with capacity management
- Collect and manage participant registrations
- Export registration data to CSV

All registrations are **FREE** - no payment gateway integration required.

---

## 🛠️ Tech Stack

### Frontend
- **Next.js 14** (React with App Router)
- **TypeScript** - Type safety and better developer experience
- **Tailwind CSS** - Utility-first CSS framework
- **Lucide React** - Beautiful icon library

### Backend
- **Next.js API Routes** - Serverless API endpoints
- **Prisma ORM** - Type-safe database ORM
- **PostgreSQL** - Relational database

### Authentication & Security
- **JWT (jsonwebtoken)** - Secure authentication
- **bcryptjs** - Password hashing
- **HTTP-only cookies** - Secure token storage

### Email
- **Nodemailer** - Email service (Gmail SMTP)

### File Storage
- **Local file system** - Uploads stored in /public/uploads

---

## 📋 Why These Choices?

### 1. Next.js 14
- **Full-stack in one framework**: Frontend and backend in the same codebase
- **Performance**: Server-side rendering and automatic code splitting
- **Developer Experience**: Hot reload, TypeScript support, and excellent documentation
- **API Routes**: Built-in serverless functions eliminate need for separate backend

### 2. PostgreSQL + Prisma
- **Relational data model**: Events, registrations, and form fields have clear relationships
- **Type Safety**: Prisma generates TypeScript types from schema
- **Migrations**: Easy database version control
- **Performance**: Efficient queries with Prisma's query builder

### 3. TypeScript
- **Catch errors early**: Type checking at compile time
- **Better IDE support**: Auto-completion and refactoring tools
- **Self-documenting**: Types serve as inline documentation

### 4. Tailwind CSS
- **Rapid development**: Build UI quickly with utility classes
- **Consistency**: Design system built-in
- **Responsive**: Mobile-first approach
- **No CSS conflicts**: Scoped by default

---

## 📁 Project Structure

```
event-platform/
├── app/                          # Next.js App Router
│   ├── api/                      # API routes
│   │   ├── auth/                 # Authentication endpoints
│   │   ├── dashboard/            # Dashboard stats
│   │   ├── events/               # Event management
│   │   └── public/               # Public API (event landing pages)
│   ├── dashboard/                # Organization dashboard
│   │   └── events/               # Event management pages
│   │       ├── create/           # Create event
│   │       └── [id]/             # Event detail pages
│   │           ├── page-builder/ # Landing page builder
│   │           ├── form-builder/ # Registration form builder
│   │           └── tickets/      # Ticket categories
│   ├── event/[slug]/             # Public event landing pages
│   ├── login/                    # Login page
│   ├── signup/                   # Organization signup
│   ├── layout.tsx                # Root layout
│   ├── page.tsx                  # Homepage
│   └── globals.css               # Global styles
├── lib/                          # Utility functions
│   ├── auth.ts                   # JWT & password hashing
│   ├── db.ts                     # Prisma client
│   ├── email.ts                  # Email service
│   └── utils.ts                  # Helper functions
├── prisma/
│   └── schema.prisma             # Database schema
├── public/
│   └── uploads/                  # File uploads
├── .env.example                  # Environment variables template
├── package.json                  # Dependencies
└── README.md                     # This file
```

---

## 🗄️ Database Schema

### Organizations
- id, name, email, phone, password (hashed)
- logo, description, isActive
- createdAt, updatedAt

### Events
- id, slug (unique public URL), name, description, category
- date, startTime, endTime, venue, eventType (online/offline)
- organizerName, organizerEmail, organizerPhone
- banner, logo
- pageData (JSON: sections, colors, fonts, custom content)
- registrationStartDate, registrationEndDate, maxRegistrations
- isPublished, registrationOpen
- organizationId (foreign key)

### FormFields
- id, eventId (foreign key)
- label, fieldType (text, email, select, etc.)
- isRequired, options (JSON array for select/radio/checkbox)
- order

### TicketCategories
- id, eventId (foreign key)
- name, description
- quantity, remaining

### Registrations
- id, registrationId (unique user-visible ID)
- eventId (foreign key), ticketCategoryId (foreign key)
- formData (JSON: all form responses)
- name, email, phone (extracted for quick search)
- createdAt

**ER Diagram**: Organizations (1:N) Events (1:N) FormFields, TicketCategories, Registrations

---

## ⚙️ Setup Instructions

### Prerequisites
- **Node.js** 18+ and npm
- **PostgreSQL** database
- **Gmail account** (for SMTP email sending)

### 1. Clone the Repository
```bash
git clone <repository-url>
cd event-platform
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Set Up Environment Variables

Create a `.env` file in the root directory:

```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/eventplatform"

# JWT Secret (generate a random string)
JWT_SECRET="your-super-secret-jwt-key-change-this-in-production"

# Email Configuration (Gmail SMTP)
EMAIL_HOST="smtp.gmail.com"
EMAIL_PORT=587
EMAIL_USER="your-email@gmail.com"
EMAIL_PASSWORD="your-gmail-app-password"
EMAIL_FROM="Event Platform <your-email@gmail.com>"

# App URL
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

**Gmail Setup:**
1. Enable 2-factor authentication on your Gmail account
2. Generate an "App Password" from Google Account settings
3. Use that app password in `EMAIL_PASSWORD`

### 4. Set Up Database

```bash
# Generate Prisma Client
npm run db:generate

# Push schema to database
npm run db:push
```

### 5. Run Development Server

```bash
npm run dev
```

The application will be available at **http://localhost:3000**

### 6. Build for Production

```bash
npm run build
npm start
```

---

## 👤 Test Credentials

After setting up, you can create a new organization account through the signup page at `/signup`.

**Example credentials** (create your own):
- **Organization Name**: Test Organization
- **Email**: test@example.com
- **Phone**: +91 9876543210
- **Password**: password123

---

## ✅ Features Completed

### Core Modules (All 9 Completed)

#### ✅ Module 1: Organization Registration & Authentication
- Sign-up form with organization details, logo upload
- Login/logout functionality
- JWT-based authentication with HTTP-only cookies
- Server-side authorization (organizations can only access their own data)

#### ✅ Module 2: Organization Dashboard
- Total events, active events, total registrations statistics
- Upcoming and past events lists
- Recent registrations table
- Quick action to create new event

#### ✅ Module 3: Event Creation
- Basic details: name, description, category, date, time, venue
- Event type: online or offline
- Organizer contact information
- Media uploads: banner and logo

#### ✅ Module 4: Landing Page Builder (Most Important!)
- Page customization: heading, highlights, colors, fonts
- Custom banner image upload
- Dynamic sections: About, Schedule, Speakers, Sponsors, Venue, FAQs, Contact
- Add, remove, and reorder sections with up/down buttons
- Section items for schedule, speakers, sponsors, and FAQs
- Live preview available
- Saves to database as JSON

#### ✅ Module 5: Dynamic Registration Form Builder
- Add/remove fields dynamically
- Field types: text, textarea, email, phone, number, date, select, radio, checkbox
- Mark fields as mandatory or optional
- Custom options for dropdown, radio, and checkbox fields
- Form appears automatically on public landing page
- Client and server-side validation

#### ✅ Module 6: Ticket Categories & Capacity
- Multiple free ticket categories per event
- Quantity and remaining seats tracking
- Registration start and end dates
- Shows remaining seats on public page
- Automatic seat deduction on registration
- Prevents over-registration

#### ✅ Module 7: Publishing & Public Link
- Unique, readable public URLs (e.g., /event/techfest-2027)
- Anyone can view without logging in
- Publish/unpublish toggle
- Open/close registrations toggle
- Copy link functionality

#### ✅ Module 8: Participant Registration
- Dynamic form rendering based on form builder
- All field types supported (text, select, radio, checkbox, etc.)
- Ticket category selection
- Unique registration ID generation
- Confirmation page after successful registration
- Confirmation email sent automatically
- All form data saved to database

#### ✅ Module 9: Event Management Dashboard
- Per-event stats: total registrations, capacity, remaining seats
- Category-wise registration breakdown
- Participant management table
- Search by name, email, or phone
- Filter by ticket category and registration date
- Export to CSV functionality
- Edit event details, landing page, form, ticket categories
- Publish/unpublish, open/close registrations
- Delete event

### Module 11: UI/UX (Applies to All)
- ✅ Modern, professional design
- ✅ Fully responsive (mobile, tablet, desktop)
- ✅ Form validation on client and server
- ✅ Loading states, empty states, error messages
- ✅ Clean navigation
- ✅ Step-by-step flows for event creation
- ✅ Intuitive builder interfaces

---

## 🎁 Bonus Features (Optional - Not Implemented)

The following features were marked as bonus and not implemented to focus on core functionality:

- ❌ Module 10: Admin Panel (platform owner dashboard)
- ❌ Multiple event banner images
- ❌ Promotional video link
- ❌ Multiple landing page templates
- ❌ Drag-and-drop section reordering
- ❌ File upload field type
- ❌ Custom validation rules (min/max length, number range)
- ❌ Downloadable QR code tickets
- ❌ Registration-over-time charts

---

## 🔒 Security Features

1. **Password Hashing**: bcrypt with salt rounds
2. **JWT Authentication**: Secure token-based auth
3. **HTTP-Only Cookies**: Prevents XSS attacks
4. **Server-Side Authorization**: All API routes verify ownership
5. **Input Validation**: Client and server-side validation
6. **SQL Injection Prevention**: Prisma parameterized queries
7. **No Secrets in Git**: .env in .gitignore

---

## 🐛 Known Issues

1. **Email Service**: Requires valid Gmail SMTP credentials. If email fails, registration still succeeds but no confirmation email is sent.
2. **File Uploads**: Stored locally in /public/uploads. For production, use cloud storage (S3, Cloudinary).
3. **No Image Optimization**: Large images may slow down page loads.
4. **No Tests**: Unit and integration tests not implemented due to time constraints.

---

## 📝 Assumptions Made

1. **Email fields**: The form builder doesn't enforce specific field names, so email extraction looks for common variants like "Email", "email", "E-mail", etc.
2. **Registration workflow**: Users must select a ticket category before filling the registration form.
3. **Slug generation**: Event slugs are auto-generated from event names. Duplicates get a numeric suffix.
4. **Date format**: All dates use the system locale for display but store as ISO strings in the database.
5. **File size limits**: No explicit limits on uploaded images (default Next.js limits apply).

---

## 🔄 Git Workflow

This project follows proper Git practices:
- Regular commits with meaningful messages
- Feature-based commit history
- No secrets committed (see .gitignore)
- .env.example provided for setup reference

---

## 📦 Dependencies Explanation

### Production Dependencies
- `next`, `react`, `react-dom` - Core framework
- `@prisma/client` - Database ORM client
- `bcryptjs` - Password hashing
- `jsonwebtoken` - JWT generation and verification
- `nodemailer` - Email sending
- `react-hook-form` - Form state management
- `zod` - Schema validation
- `@hookform/resolvers` - Form validation integration
- `lucide-react` - Icon library
- `tailwindcss`, `autoprefixer`, `postcss` - Styling
- `date-fns` - Date formatting
- `papaparse` - CSV generation

### Development Dependencies
- `typescript` - Type checking
- `@types/*` - TypeScript type definitions
- `prisma` - Database CLI and migrations
- `eslint` - Code linting

---

## 🚀 Deployment Notes

**Not Deployed** as per assignment instructions. However, for future deployment:

### Recommended Platforms
- **Vercel** (easiest for Next.js)
- **Railway** (includes PostgreSQL)
- **Render** (free tier available)

### Deployment Checklist
- [ ] Set environment variables on hosting platform
- [ ] Run database migrations
- [ ] Configure file storage (S3/Cloudinary)
- [ ] Set up custom domain
- [ ] Enable HTTPS
- [ ] Configure email service for production

---

## 🤝 Contributing

This is a hiring assignment project. No contributions accepted.

---

## 📄 License

This project is for educational and hiring evaluation purposes only.

---

## 👨‍💻 Developer

Developed as a take-home assignment for **Addon Shareware Private Limited**

---

## 📞 Support

For questions about setup or implementation details, please contact via the email provided in the assignment submission.

---

**Note**: This README follows the assignment requirements exactly. The project demonstrates end-to-end product development skills including data modeling, authentication, access control, and UI/UX design.
