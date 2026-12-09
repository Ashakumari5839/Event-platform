# Quick Setup Guide

Follow these steps to get the Event Management Platform running on your local machine.

## Prerequisites

Before you begin, ensure you have:
- **Node.js** 18 or higher installed
- **PostgreSQL** database running
- **Gmail account** for SMTP email (or use a test email service)

## Step-by-Step Setup

### 1. Install Dependencies

```bash
npm install
```

This will install all required packages listed in `package.json`.

### 2. Configure Environment Variables

Copy the `.env.example` file to create your `.env` file:

```bash
cp .env.example .env
```

Then edit `.env` and fill in your actual values:

```env
# Database - Replace with your PostgreSQL credentials
DATABASE_URL="postgresql://username:password@localhost:5432/eventplatform"

# JWT Secret - Generate a random string (use: openssl rand -base64 32)
JWT_SECRET="your-long-random-secret-key-here"

# Email - Use your Gmail or any SMTP provider
EMAIL_HOST="smtp.gmail.com"
EMAIL_PORT=587
EMAIL_USER="youremail@gmail.com"
EMAIL_PASSWORD="your-gmail-app-password"
EMAIL_FROM="Event Platform <youremail@gmail.com>"

# App URL
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

### 3. Set Up Gmail for Emails (Important!)

To send confirmation emails:

1. Go to your Google Account: https://myaccount.google.com/
2. Enable **2-Step Verification**
3. Go to **Security** → **App passwords**
4. Create a new app password for "Mail"
5. Copy the 16-character password
6. Paste it in your `.env` file as `EMAIL_PASSWORD`

**Alternative**: Use a test email service like [Mailtrap](https://mailtrap.io/) or [Ethereal](https://ethereal.email/) for development.

### 4. Create PostgreSQL Database

Option A: Using PostgreSQL CLI
```bash
# Login to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE eventplatform;

# Exit
\q
```

Option B: Using a GUI tool like pgAdmin or TablePlus

### 5. Set Up Database Schema

```bash
# Generate Prisma Client
npm run db:generate

# Create database tables
npm run db:push
```

You should see output confirming that all tables have been created.

### 6. Start Development Server

```bash
npm run dev
```

The application will start at **http://localhost:3000**

### 7. Create Your First Organization

1. Open http://localhost:3000 in your browser
2. Click "Sign Up"
3. Fill in organization details:
   - Organization Name
   - Email (use a real email to test confirmation emails)
   - Phone
   - Password
   - Upload a logo (optional)
   - Add a description (optional)
4. Click "Create Account"

You'll be automatically logged in and redirected to the dashboard!

### 8. Create Your First Event

1. Click "Create Event" button on dashboard
2. Fill in event details
3. Upload banner and logo (optional)
4. Click "Create Event"
5. You'll be taken to the event management page

### 9. Build Your Event Landing Page

From the event management page:

1. Click **"Landing Page Builder"**
2. Add custom heading and highlights
3. Choose colors for your page
4. Add sections (About, Schedule, Speakers, etc.)
5. Reorder sections using up/down arrows
6. Click **"Save Page"**
7. Click **"Preview"** to see your public page

### 10. Create Registration Form

1. Click **"Form Builder"**
2. Click **"Add Field"**
3. Configure each field:
   - Field label
   - Field type (text, email, phone, etc.)
   - Required or optional
   - Add options for dropdowns/radio/checkboxes
4. Click **"Save Form"**

### 11. Set Up Ticket Categories

1. Click **"Ticket Categories"**
2. Add ticket categories:
   - Category name (e.g., "General", "Student", "VIP")
   - Quantity (number of seats)
   - Description (optional)
3. Set registration start and end dates
4. Click **"Add Category"**

### 12. Publish Your Event

1. Go back to event management page
2. Click **"Publish Event"**
3. Copy the public link
4. Share with participants!

## Testing the Public Flow

1. Open the public event link in an incognito/private window
2. View the event landing page you created
3. Select a ticket category
4. Fill out the registration form
5. Submit registration
6. You'll see a confirmation page with a unique registration ID
7. Check your email for the confirmation message

## Viewing Registrations

1. Go to your event management page
2. Scroll down to "Participant Management"
3. See all registrations in the table
4. Use search and filters
5. Click **"Export CSV"** to download all data

## Common Issues & Solutions

### Database Connection Error
- **Problem**: Can't connect to PostgreSQL
- **Solution**: Check if PostgreSQL is running and credentials in `.env` are correct

### Email Not Sending
- **Problem**: Confirmation emails not being sent
- **Solution**: 
  - Verify Gmail app password is correct
  - Check if 2-Step Verification is enabled
  - Try using Mailtrap for testing

### "Module not found" Errors
- **Problem**: Missing dependencies
- **Solution**: Delete `node_modules` and run `npm install` again

### Port Already in Use
- **Problem**: Port 3000 is already in use
- **Solution**: 
  - Kill the process using port 3000, or
  - Run on a different port: `npm run dev -- -p 3001`

### Prisma Client Error
- **Problem**: "Prisma Client is not ready"
- **Solution**: Run `npm run db:generate` again

## Production Build

To build for production:

```bash
# Build the application
npm run build

# Start production server
npm start
```

## Database Management

View your database in a GUI:

```bash
npm run db:studio
```

This opens Prisma Studio at http://localhost:5555

## Need Help?

Check the main `README.md` for detailed documentation including:
- Full tech stack explanation
- Database schema details
- API endpoint documentation
- Security features
- Known issues and assumptions

---

**Happy Event Managing! 🎉**
