# Repair Management System

## Overview

This is a full-stack web application for managing repair items at Sunrise Medical Service Center. The application provides a dashboard for tracking repair status, customer information, and technician assignments across different product categories (manual wheelchairs, power wheelchairs, and empulse products).

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **UI Library**: Radix UI components with shadcn/ui styling system
- **Styling**: Tailwind CSS with custom design tokens for Sunrise Medical branding
- **State Management**: TanStack Query (React Query) for server state management
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation

### Backend Architecture
- **Runtime**: Node.js with Express.js
- **Language**: TypeScript with ES modules
- **Development**: tsx for development server with hot reload
- **Production Build**: esbuild for optimized server bundling

### Database Layer
- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Schema**: Centralized schema definition in `shared/schema.ts`
- **Migrations**: Drizzle Kit for database migrations
- **Storage Interface**: Abstracted storage layer with in-memory implementation for development

## Key Components

### Data Models
- **RepairItem**: Core entity tracking RMA numbers, product details, customer info, status, priority, and dates
- **Status System**: Workflow states from "received" → "in_progress" → "waiting_parts" → "disinfected" → "completed" → "shipped"
- **Product Categories**: Manual, power, and empulse wheelchairs with distinct handling

### User Interface Components
- **Dashboard**: Multi-category view with daily statistics and weekly overview
- **Product Categories**: Segregated views for different wheelchair types
- **Search Functionality**: Real-time filtering across RMA numbers, models, and customer names
- **Status Management**: Visual status indicators with color coding and progress tracking
- **Quick Actions**: Streamlined workflow for common operations

### API Structure
- **RESTful Endpoints**: Standard CRUD operations for repair items
- **Search API**: Query-based search across multiple fields
- **Statistics API**: Daily metrics for dashboard insights
- **Type Safety**: Shared TypeScript types between client and server

## Data Flow

1. **Data Entry**: New repair items created through modal forms with validation
2. **Status Updates**: Technicians can update repair status through UI interactions
3. **Real-time Updates**: TanStack Query provides optimistic updates and cache invalidation
4. **Search & Filter**: Client-side and server-side filtering for performance
5. **Analytics**: Automated calculation of daily statistics and trending data

## External Dependencies

### Core Framework Dependencies
- React ecosystem (React, React DOM, React Hook Form)
- TanStack Query for server state
- Radix UI primitives for accessible components
- Tailwind CSS for styling

### Backend Dependencies
- Express.js for server framework
- Drizzle ORM for database operations
- Zod for runtime type validation
- tsx for TypeScript execution

### Database
- PostgreSQL via Neon Database (@neondatabase/serverless)
- Connection pooling and serverless compatibility
- Schema migrations through Drizzle Kit

### Development Tools
- Vite for development server and build tooling
- TypeScript for type safety
- ESLint and Prettier for code quality
- Replit-specific plugins for development environment

## Deployment Strategy

### Development Environment
- **Server**: tsx with hot reload on port 5000
- **Client**: Vite dev server with HMR
- **Database**: Development connection via environment variables

### Production Build
- **Client Build**: Vite build to `dist/public`
- **Server Build**: esbuild bundle to `dist/index.js`
- **Static Assets**: Served by Express in production
- **Deployment Target**: Replit autoscale deployment

### Environment Configuration
- **Development**: NODE_ENV=development with full debugging
- **Production**: NODE_ENV=production with optimizations
- **Database**: DATABASE_URL environment variable required
- **Port**: Configurable via PORT environment variable (default 5000)

## Changelog
```
Changelog:
- June 23, 2025. Initial setup
- June 23, 2025. Enhanced Dashboard to Professional Level - Added advanced visual components, interactive workflow board, enhanced statistics, and improved user experience
- June 23, 2025. System Stability Fix - Corrected database schema, added customer contact fields, fixed working hours system, implemented proper error handling and contact functionality
- June 23, 2025. Enhanced User Experience - Improved visual design with larger fonts, better spacing, clearer buttons, and enhanced accessibility for older colleagues. Added emoji icons, better hover effects, and more intuitive interface design.
- June 23, 2025. Professional Service Technician Optimization - Complete overhaul of data entry forms with intelligent auto-completion, visual status workflow, integrated customer contact, and streamlined status updates. Enhanced form validation and user guidance for error-free data entry.
- June 23, 2025. Individual Technician Management - Implemented 4-technician system (Techniker 1-4) with clear assignment: Techniker 1&2 for Power/Elektro products, Techniker 3&4 for Manual/Empulse products. Added workload tracking and visual distribution display to monitor individual capacity and prevent overload.
- June 23, 2025. Mobile-Responsive Technician Dashboard - Created dedicated mobile interface at /mobile route with touch-optimized UI, compressed card layout, quick action buttons, technician filtering, and automatic mobile detection with redirect from desktop view.
- June 23, 2025. Advanced Workflow Management - Enhanced status update system with automatic timestamping, work hours tracking, internal notes system, and streamlined quick-entry dialog for rapid RMA creation. Implemented comprehensive workflow from intake to completion with detailed tracking capabilities.
- June 23, 2025. Team-Focused Dashboard Redesign - Simplified interface focusing on daily team management. Shows each technician's current workload, today's tasks, backlog/overdue items, and total inventory at a glance. Removed unnecessary fields per user request to focus on visual team coordination rather than detailed data entry.
- June 23, 2025. Automatic Sensitive Information Redaction - Implemented comprehensive privacy protection system with role-based access controls. Customer names, phone numbers, and email addresses are automatically redacted based on user permissions. Features partial masking, role-based visibility (Admin/Manager/Senior Technician/Technician/Viewer), and privacy indicators throughout the interface.
- June 23, 2025. Real Intrexx Data Exchange Integration - Implemented authentic Intrexx API integration replacing placeholder systems. Features real customer data lookup, automatic RMA synchronization, status updates to Intrexx, connection monitoring, and seamless data exchange between dashboard and main Intrexx system. Configurable via environment variables with fallback to local mode.
```

## User Preferences
```
Preferred communication style: Simple, everyday language.
System complexity: Keep interface simple and non-complex - team already uses Intrexx and ServiceNow as main systems.
Dashboard purpose: Visual supplement to existing enterprise systems, not a replacement. Focus on team overview - what everyone should do today, backlog status, inventory at a glance.
Target users: Older colleagues who are resistant to new technology - prioritize ease of use.
Team focus: Remove unnecessary fields, focus on visual daily team management - who does what, current status, backlogs clearly visible.
Intrexx Integration: Real data exchange implemented, activation pending connection credentials (INTREXX_BASE_URL, API_KEY, USERNAME, PASSWORD).
```