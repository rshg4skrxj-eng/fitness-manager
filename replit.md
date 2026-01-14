# FitTrack Pro - Personal Training Management System

## Overview

FitTrack Pro is a personal training management application designed for fitness trainers to manage clients, workout routines, and attendance tracking. The system follows a Linear/Notion-inspired utility design approach, prioritizing data density, quick actions, and mobile-first interactions for gym floor usage.

The application is built with a React frontend and Express backend, using in-memory storage for data persistence. It supports Spanish-language UI targeting personal trainers who need efficient real-time workout tracking.

## User Preferences

Preferred communication style: Simple, everyday language (Spanish).
Color scheme: Black, red, and white palette.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight alternative to React Router)
- **State Management**: TanStack React Query for server state caching and synchronization
- **Styling**: Tailwind CSS with shadcn/ui component library
- **Build Tool**: Vite with HMR support
- **Theme**: Dark/Light mode toggle with localStorage persistence

The frontend follows a page-based architecture with reusable components:
- Pages: `clients-page`, `client-detail-page`, `routines-page`, `attendance-page`
- Components: Form dialogs, cards, selectors, routine builder, attendance control
- UI follows mobile-first responsive design with collapsible sidebar navigation

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **API Design**: RESTful endpoints under `/api/*` prefix
- **Validation**: Zod schemas for request/response validation
- **Storage**: In-memory storage with IStorage interface

Routes handle CRUD operations for:
- Clients (personal training customers)
- Routines (workout programs)
- Exercises (individual exercises within routines)
- Day Assignments (mapping routines to weekdays)
- Week Controls (8-week training cycle tracking)
- Attendance (daily check-ins)

### Data Models (shared/schema.ts)

Key entities:
- `Client`: id, name, whatsapp, age (optional), notes (optional)
- `Routine`: id, name, clientId
- `Exercise`: id, routineId, name, sets, reps, weight1-4 (for 8-week progression), order
- `DayAssignment`: id, clientId, day (lunes-domingo), routineId
- `WeekControl`: id, clientId, startDate, endDate, currentWeek (1-8), isActive
- `Attendance`: id, clientId, weekControlId, date, routineId, attended

## API Endpoints

### Clients
- GET /api/clients - Get all clients
- GET /api/clients/:id - Get single client
- POST /api/clients - Create client
- PATCH /api/clients/:id - Update client
- DELETE /api/clients/:id - Delete client

### Routines
- GET /api/routines - Get all routines
- GET /api/clients/:clientId/routines - Get client's routines
- POST /api/clients/:clientId/routines - Create routine for client
- DELETE /api/routines/:id - Delete routine

### Exercises
- GET /api/routines/:routineId/exercises - Get exercises by routine
- GET /api/clients/:clientId/all-exercises - Get all exercises grouped by routine
- PUT /api/routines/:routineId/exercises - Replace all exercises in routine

### Day Assignments
- GET /api/clients/:clientId/day-assignments - Get day assignments
- POST /api/clients/:clientId/day-assignments - Set/update day assignment

### Week Control
- GET /api/week-controls - Get all week controls
- GET /api/clients/:clientId/week-control - Get active week control
- POST /api/clients/:clientId/week-control/start - Start 8-week cycle
- POST /api/clients/:clientId/week-control/stop - Stop current cycle

### Attendance
- GET /api/attendances - Get all attendances
- GET /api/clients/:clientId/attendances - Get client's attendances
- POST /api/clients/:clientId/attendances - Toggle attendance for date

## Key Features

1. **Client Management**: Create, edit, delete clients with name, WhatsApp, age, notes
2. **Routine Builder**: Create routines with drag & drop exercise reordering
3. **Exercise Progression**: 4 weight columns for 8-week periodization (Sem 1-2, 3-4, 5-6, 7-8)
4. **Day Assignments**: Assign different routines to each day of the week
5. **Attendance Tracking**: Start/stop 8-week cycles, mark daily attendance
6. **PDF Export**: Generate printable reports with routines and attendance history
7. **Dark/Light Mode**: Theme toggle with system preference detection

## Development Commands

- `npm run dev` - Start development server (Express + Vite)
- `npm run build` - Build for production
- `npm run start` - Run production server
