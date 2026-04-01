# Scholify

A smart tutoring management platform that streamlines scheduling, class bookings, attendance tracking, and reporting for tutors, students, parents, and admins.

## Features

- **Role-based dashboards** — Tailored views for admins, tutors, students, and parents
- **Class scheduling & bookings** — Multi-student booking wizard with calendar integration
- **Availability management** — Tutors and students can set their available time slots
- **Reports & attendance** — Submit class reports with domains of learning, track attendance
- **Tutor payments** — Track wages, record payments with proof uploads
- **Consultation requests** — Parents can send messages to tutors via admin workflow
- **Profile management** — Onboarding flow, avatar uploads, subject/curriculum selection
- **Google Calendar links** — Generate calendar events for booked classes

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18, TypeScript, Vite |
| Styling | Tailwind CSS, shadcn/ui (Radix primitives) |
| Backend | Supabase (Auth, Postgres, Storage, Edge Functions) |
| Forms | react-hook-form, Zod |
| Data Fetching | TanStack React Query |
| Charts | Recharts |
| Routing | React Router v6 |

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or higher)
- npm or bun

### Installation

```bash
# Clone the repository
git clone https://github.com/AliZain330/tutoroffice.git
cd tutoroffice

# Install dependencies
npm install

# Set up environment variables
# Create a .env file with your Supabase credentials:
# VITE_SUPABASE_URL=your_supabase_url
# VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_anon_key

# Start the development server
npm run dev
```

The app will be available at `http://localhost:8080`.

### Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build |
| `npm run lint` | Run ESLint |
| `npm run test` | Run tests |

## Project Structure

```
src/
├── components/       # Reusable UI and feature components
│   ├── layout/       # AppLayout, AppSidebar
│   └── ui/           # shadcn/ui design system components
├── contexts/         # AuthContext (global auth state)
├── data/             # Mock data for development
├── hooks/            # Custom React hooks
├── integrations/     # Supabase client and types
├── lib/              # Utility functions
├── pages/            # Route-level page components
├── types/            # TypeScript type definitions
└── assets/           # Static assets (logo, images)
```

## License

This project is proprietary software. All rights reserved.
