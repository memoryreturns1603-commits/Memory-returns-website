# Memory Returns - E-commerce Platform

## Overview

Memory Returns is a full-stack e-commerce application specialized in custom frames, 3D miniatures, and artistic creations for preserving precious memories. The platform enables users to browse products, place orders, create custom orders with an interactive designer, and track shipments. It includes comprehensive admin functionality for managing products, orders, and shipments.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **React 18** with TypeScript for type safety and modern development
- **Wouter** for lightweight client-side routing instead of React Router
- **TanStack Query** for server state management and API caching
- **ShadCN UI** components built on Radix UI primitives for consistent, accessible design
- **Tailwind CSS** for utility-first styling with custom design tokens
- **Vite** as the build tool for fast development and optimized production builds

### Backend Architecture
- **Express.js** server with TypeScript for API endpoints
- **Session-based authentication** using express-session with in-memory storage
- **REST API design** with clear separation between public and authenticated routes
- **Role-based access control** distinguishing between user and admin permissions
- **Middleware pattern** for authentication and authorization guards

### Data Storage Solutions
- **Drizzle ORM** for type-safe database operations and schema management
- **PostgreSQL** as the primary database with Neon serverless hosting
- **Schema-first approach** with shared TypeScript types between frontend and backend
- **Migration system** using Drizzle Kit for database version control

### Authentication and Authorization
- **Session-based authentication** stored server-side with secure HTTP-only cookies
- **Role-based permissions** with distinct user and admin access levels
- **Protected routes** requiring authentication for cart, orders, and dashboard access
- **Admin-only endpoints** for managing products, orders, and shipments

### Key Features
- **Product management** with categories, inventory tracking, and customization options
- **Shopping cart functionality** with persistent storage per authenticated user
- **Order processing system** with status tracking from pending to delivered
- **Custom order designer** allowing users to create personalized products
- **Shipment tracking** with multiple courier integrations and real-time status updates
- **Return management system** for handling product returns and exchanges
- **Admin dashboard** with comprehensive order, product, and shipment management

### Design Patterns
- **Component composition** using React's composition patterns for reusable UI elements
- **Custom hooks** for encapsulating business logic (useAuth, useCart, useToast)
- **Server-side validation** using Zod schemas shared between client and server
- **Optimistic updates** with TanStack Query for responsive user interactions
- **Error boundaries** and loading states for robust user experience

## External Dependencies

### Database Services
- **Neon Database** - Serverless PostgreSQL hosting with connection pooling
- **Drizzle ORM** - Type-safe ORM with PostgreSQL dialect support

### UI Component Libraries
- **Radix UI** - Headless UI components for accessibility and functionality
- **Lucide React** - Icon library for consistent iconography
- **Class Variance Authority** - Utility for managing component variants

### Development Tools
- **Vite** - Build tool with hot module replacement and optimized bundling
- **ESBuild** - Fast bundling for production server builds
- **TypeScript** - Static type checking across the entire application

### Styling and Fonts
- **Tailwind CSS** - Utility-first CSS framework with custom configuration
- **Google Fonts** - Custom font loading for Fatlion and Crimson Pro typefaces

### Form Management
- **React Hook Form** - Form state management with validation
- **Hookform Resolvers** - Integration between React Hook Form and Zod validation

### State Management
- **TanStack Query** - Server state management with caching, background updates, and optimistic updates
- **React Context** - Client-side state for authentication and cart management

### Courier Integrations
- **Multiple courier services** - ST Couriers, Professional Couriers, Francs Express, Radhi Meena Travels, A1 Parcels for shipment tracking