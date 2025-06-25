# Replit.md

## Overview

This is a full-stack web application built for Sameer Chopra's professional portfolio. It's a modern React-based single-page application with an Express.js backend that showcases Sameer's 17+ years of technology leadership experience. The app features an AI-powered chat assistant using Google's Gemini AI that can answer questions about Sameer's background, skills, and achievements based on his complete resume data.

## System Architecture

The application follows a monorepo structure with clear separation between client, server, and shared components:

- **Frontend**: React + TypeScript with Vite for development and building
- **Backend**: Express.js server with TypeScript
- **Database**: PostgreSQL with Drizzle ORM for data persistence (using in-memory storage for development)
- **UI Framework**: Tailwind CSS with shadcn/ui components
- **AI Integration**: Google Gemini 2.5-flash for the chat assistant with complete resume context
- **Routing**: Wouter for client-side routing
- **State Management**: TanStack Query for server state management

## Key Components

### Frontend Architecture
- **Component Structure**: Modern React functional components with hooks
- **Styling**: Tailwind CSS with custom design system variables
- **UI Library**: Comprehensive shadcn/ui component library
- **Responsive Design**: Mobile-first approach with breakpoint-specific layouts
- **Animation**: Framer Motion for smooth transitions and interactions

### Backend Architecture
- **API Design**: RESTful endpoints for chat and contact functionality
- **Middleware**: Express middleware for logging, JSON parsing, and error handling
- **Storage Layer**: Abstracted storage interface with both memory and database implementations
- **Service Layer**: Dedicated OpenAI service for AI chat responses

### Database Schema
- **Users Table**: Basic user authentication structure
- **Chat Messages**: Stores conversation history with session tracking
- **Contact Forms**: Captures visitor inquiries and messages
- **Schema Validation**: Zod schemas for type-safe data validation

## Data Flow

1. **User Interaction**: Users interact with the React frontend components
2. **API Requests**: Frontend makes HTTP requests to Express backend via TanStack Query
3. **Chat Processing**: Chat messages are sent to OpenAI API for AI responses
4. **Data Persistence**: Chat history and contact forms are stored in PostgreSQL
5. **Real-time Updates**: Frontend updates immediately with optimistic updates

## External Dependencies

### Core Dependencies
- **React Ecosystem**: React 18, React DOM, React Router (Wouter)
- **Backend**: Express.js, Node.js runtime
- **Database**: PostgreSQL with Drizzle ORM and migrations
- **AI Service**: OpenAI API for chat responses
- **UI Components**: Radix UI primitives with shadcn/ui

### Development Tools
- **Build Tools**: Vite for frontend bundling, esbuild for backend
- **TypeScript**: Full type safety across the stack
- **Development**: TSX for TypeScript execution, hot reload support

### Styling and Animation
- **CSS Framework**: Tailwind CSS with PostCSS
- **Component Styling**: Class Variance Authority for component variants
- **Animations**: Framer Motion for interactive animations

## Deployment Strategy

### Development Environment
- **Local Development**: `npm run dev` starts both frontend and backend
- **Port Configuration**: Frontend on Vite dev server, backend on port 5000
- **Hot Reloading**: Enabled for both frontend and backend development

### Production Build
- **Frontend Build**: Vite builds optimized static assets
- **Backend Build**: esbuild bundles server code for Node.js
- **Asset Serving**: Express serves static frontend assets in production

### Replit Deployment
- **Platform**: Configured for Replit with autoscale deployment
- **Environment**: Node.js 20 with PostgreSQL 16
- **Build Process**: Automated build and deployment pipeline

## User Preferences

Preferred communication style: Simple, everyday language.

## Changelog

Changelog:
- June 25, 2025. Initial setup