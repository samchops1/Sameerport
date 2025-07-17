# Replit.md

## Overview

This is a full-stack web application built for Sameer Chopra's professional portfolio. It's a modern React-based single-page application with an Express.js backend that showcases Sameer's 17+ years of technology leadership experience. The app features an AI-powered chat assistant using Google's Gemini AI that can answer questions about Sameer's background, skills, and achievements based on his complete resume data.

## System Architecture

The application follows a monorepo structure with clear separation between client, server, and shared components:

- **Frontend**: React + TypeScript with Vite for development and building
- **Backend**: Express.js server with TypeScript
- **Database**: PostgreSQL with Drizzle ORM for data persistence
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

## Key Features

### Interactive Portfolio Sections
- **Hero Section**: Professional introduction with key statistics and call-to-action
- **Timeline**: Interactive career journey with detailed experience cards
- **Skills Section**: Categorized technical expertise and competencies
- **AI Technology Showcases**: Interactive demos of AI/ML applications for multifamily real estate
- **AI Chat Assistant**: Gemini-powered chatbot with complete resume knowledge
- **LinkedIn Integration**: Professional network showcase and recent activity
- **Contact Section**: Direct communication form and contact information

### AI Assistant Capabilities
- Trained on complete resume data from the attached PDF
- Responds only to career and professional questions
- Redirects non-professional inquiries appropriately
- Includes LinkedIn presence and thought leadership context
- Powered by Google Gemini 2.5-flash for accurate responses

### LinkedIn Integration Features
- Professional profile overview with connection stats
- Recent post activity simulation
- Direct LinkedIn profile linking
- Engagement metrics display
- Call-to-action for professional networking

## Creative LinkedIn Integration Ideas Implemented

1. **Professional Stats Dashboard**: Display connection count, followers, profile views, and post impressions
2. **Recent Activity Feed**: Showcase recent LinkedIn posts with engagement metrics
3. **Thought Leadership Section**: Highlight industry insights and professional perspectives
4. **Network Growth Visualization**: Visual representation of professional network expansion
5. **Direct Profile Integration**: Seamless linking to actual LinkedIn profile
6. **Engagement Metrics**: Display likes, comments, and shares on recent posts

## User Preferences

Preferred communication style: Simple, everyday language.
AI Integration: Use Gemini instead of OpenAI for more personalized responses
LinkedIn Integration: Showcase professional networking and thought leadership
LinkedIn Profile: https://www.linkedin.com/in/sameer-chopra-78721116/

## Changelog

- June 25, 2025: Initial setup with OpenAI integration
- June 25, 2025: Migrated to Google Gemini AI with complete resume context
- June 25, 2025: Added LinkedIn integration section with professional networking features
- June 25, 2025: Enhanced AI assistant with LinkedIn presence context and career-focused responses
- June 25, 2025: Updated all LinkedIn links with actual profile URL: https://www.linkedin.com/in/sameer-chopra-78721116/
- June 25, 2025: Implemented PostgreSQL database with Drizzle ORM for data persistence
- June 25, 2025: Added email functionality to contact form with messages sent to sameer.s.chopra@gmail.com
- June 25, 2025: Consolidated LinkedIn connection messaging into Contact section for streamlined UX
- June 25, 2025: Fixed vite configuration issues and restored application functionality
- June 25, 2025: Fixed page scroll restoration to start at top on refresh
- June 25, 2025: Improved timeline card spacing and bullet point alignment for better visual hierarchy
- June 25, 2025: Successfully integrated Akool live AI avatar with Agora video streaming for real-time conversations
- June 25, 2025: Added graceful error handling for Akool API credit limitations with user-friendly messaging
- June 26, 2025: Successfully created working knowledge base (ID: 685ca7a382e70430a6f39cd4) with complete resume content for Akool avatar
- June 26, 2025: Resolved Akool API character validation issues by using minimal API parameters for knowledge base creation
- June 26, 2025: Live avatar now has access to comprehensive resume data including 17+ years experience, Amazon/MGM projects, and 9000% ROI achievements
- June 26, 2025: Implemented proper Agora stream messaging for bidirectional avatar communication replacing HTTP API approach
- June 26, 2025: Added chat history display showing conversation between user and avatar with timestamps
- June 26, 2025: Fixed stream message handling to capture avatar responses and display them in real-time chat interface
- June 26, 2025: Integrated voice input with speech-to-text functionality for natural avatar conversations
- June 27, 2025: Removed duplicate AI Video Avatar placeholder section from chat interface to eliminate confusion
- June 27, 2025: Updated live avatar section messaging to focus on hiring evaluation: "Thinking of hiring me? See if I'd be a good fit with a quick chat with my AI Avatar"
- June 27, 2025: Fixed connection status display to show "Connected - Avatar Active" when video stream is playing despite local device errors
- June 27, 2025: Fixed placeholder text "Avatar will appear here" to properly disappear when avatar video stream starts playing
- July 1, 2025: Added comprehensive AI Technology Showcases section with three interactive demos
- July 1, 2025: Implemented Intelligent Asset Auditor with TensorFlow.js object detection for property inspections
- July 1, 2025: Created Smart Amenity Matcher recommendation engine for personalized tenant preferences
- July 1, 2025: Built Resident Retention Predictor with ML-powered churn prediction and intervention strategies
- July 1, 2025: Integrated modal-based demo launcher for full-screen AI showcase experiences
- July 1, 2025: Successfully resolved all Vite server configuration issues and import path conflicts preventing application startup
- July 1, 2025: Fixed malformed import paths throughout codebase by converting @/ aliases to proper relative paths
- July 1, 2025: Application now running successfully with all AI showcases fully operational
- July 1, 2025: Created dedicated Showcase page at /showcase route to house all AI Technology demonstrations
- July 1, 2025: Updated navigation with proper tab-based routing between Home and Showcase pages
- July 1, 2025: Fixed NaN confidence score display in computer vision demo by adding null safety checks
- July 1, 2025: Moved AI Showcases section from home page to dedicated showcase page for better organization
- July 1, 2025: Upgraded Asset Auditor from unreliable TensorFlow.js COCO-SSD to Google Gemini Vision API
- July 1, 2025: Implemented advanced property inspection with accurate HVAC and appliance detection
- July 1, 2025: Added AI-powered maintenance recommendations based on detected asset conditions
- July 1, 2025: Fixed 0% confidence scores and poor object recognition with Gemini's superior vision capabilities
- July 1, 2025: Added live camera view with real-time object detection and blue bounding boxes around detected assets
- July 1, 2025: Removed all "Gemini AI" branding throughout the application to display simply as "AI"
- July 1, 2025: Increased Express server payload limit to 50MB to handle large image uploads
- July 1, 2025: Fixed camera access and live detection functionality with proper video stream handling
- July 2, 2025: Added five comprehensive new AI Technology Showcases expanding portfolio to 8 total demonstrations
- July 2, 2025: Implemented Resident Feedback Sentiment Analyzer with NLP-powered sentiment analysis
- July 2, 2025: Created Smart Lead Qualifier with rule-based AI for prospect scoring and prioritization
- July 2, 2025: Built Energy Usage Optimizer with live data simulation and AI-driven recommendations
- July 2, 2025: Developed Virtual Property Tour Guide with conversational AI and interactive location exploration
- July 2, 2025: Integrated Maintenance Request Router with intelligent categorization and technician assignment
- July 2, 2025: Enhanced AI showcases section with expanded overview, metrics, and comprehensive business impact analysis
- July 2, 2025: Updated modal demo launcher to support all eight AI demonstrations with proper routing
- July 2, 2025: Fixed green bounding box visibility issue on desktop webcams with improved canvas positioning and styling
- July 2, 2025: Integrated real XR3D virtual tour (Loughlin Residence) into Virtual Property Tour Guide demo replacing simulated tour
- July 2, 2025: Enhanced Virtual Tour Guide with actual 3D property experience via embedded iframe with VR/AR support
- July 2, 2025: Created Community Event Recommender as 9th AI showcase using content-based filtering algorithm
- July 2, 2025: Implemented checkbox-based interest selection system matching user's detailed specification
- July 2, 2025: Added event matching algorithm with tag-based scoring and top 5 recommendations display
- July 2, 2025: Expanded AI portfolio to 9 total interactive demonstrations covering comprehensive multifamily use cases
- July 2, 2025: Added Smart Lease Renewal Scenario Modeler (10th showcase) with predictive analytics for optimal rent increase recommendations  
- July 2, 2025: Implemented AI-Powered Building Compliance Checker (11th showcase) with rule-based expert system for safety violation detection
- July 2, 2025: Portfolio now features 11 comprehensive AI demonstrations covering complete multifamily property management lifecycle
- July 2, 2025: Enhanced AI Building Compliance Checker with real Google Gemini AI analysis including confidence scoring and expert reasoning
- July 2, 2025: Verified application deployment readiness with proper SPA routing, build configuration, and production-ready features
- July 2, 2025: Application fully prepared for production deployment with all 11 AI showcases functional and accessible
- July 2, 2025: Fixed navigation links issue - all header navigation (Journey, Skills, Ask Me, etc.) now works from showcase page
- July 2, 2025: Implemented cross-page navigation with URL fragments and automatic scrolling for seamless user experience
- July 2, 2025: Created AI Tool Maker (12th showcase) - meta-AI that generates working front-end prototypes from natural language descriptions
- July 2, 2025: Enhanced AI Tool Maker with improved code display, better formatting, and professional styling
- July 2, 2025: Fixed code display issues with light backgrounds, proper text wrapping, and copy buttons for all code sections
- July 2, 2025: Upgraded AI Tool Maker messaging to emphasize unlimited potential and high ROI (10,000% faster development, 90% cost reduction)
- July 2, 2025: Removed "5 tool templates" reference and replaced with unlimited custom tool creation capabilities
- July 2, 2025: Fixed JavaScript execution in AI Tool Maker preview using iframe with proper sandboxing for full functionality
- July 2, 2025: Increased code display height to 600px and improved text wrapping to prevent cutoff issues
- July 2, 2025: Portfolio now features 12 comprehensive AI demonstrations showcasing unlimited code generation capabilities
- July 2, 2025: Enhanced AI Tool Maker with "Open in New Tab" functionality including exit button for full application experience
- July 2, 2025: Added popout preview window option for expanded tool testing and better user experience
- July 2, 2025: Improved iframe preview with responsive scaling, resize handles, and better sandbox permissions
- July 2, 2025: Fixed JavaScript tab accessibility issue - all code sections (HTML, CSS, JS) now properly accessible
- July 2, 2025: Added action buttons for quick access to new tab and popout functionality directly from preview interface
- July 2, 2025: Successfully removed "Open in New Tab" option from AI Tool Maker demo per user request for simplified UX
- July 2, 2025: Added Community Vibe Analyzer (14th showcase) - AI sentiment analysis for understanding community emotional pulse and resident satisfaction
- July 2, 2025: Added Automated Lease Document Analyzer (15th showcase) - AI-powered legal document processing that simplifies complex lease terms
- July 2, 2025: Portfolio now features 14 comprehensive AI demonstrations covering complete multifamily ecosystem with community insights and legal tech
- July 3, 2025: Fixed mobile navigation scroll behavior - Home page now properly scrolls to top when navigating from showcase page
- July 3, 2025: Updated navigation component to use proper Link components for better routing consistency across devices
- July 3, 2025: Fixed Intelligent Asset Auditor green bounding box detection issues by switching from TensorFlow.js to Gemini Vision API
- July 3, 2025: Enhanced canvas positioning with proper z-index and styling for better visibility of green detection squares
- July 3, 2025: Added comprehensive debugging and test button for forcing green bounding boxes to appear for troubleshooting
- July 3, 2025: Restored popout preview functionality in AI Tool Maker demo per user request
- July 3, 2025: Added comprehensive Business Impact sections to 7 AI showcase demos explaining multifamily real estate benefits
- July 3, 2025: Enhanced Community Event Recommender, Community Vibe Analyzer, Asset Auditor, Amenity Matcher, Lead Qualifier, and Energy Optimizer demos with detailed ROI metrics
- July 3, 2025: Implemented business impact sections showcasing cost savings, efficiency gains, and revenue optimization for each AI application
- July 4, 2025: Successfully integrated Google Gemini API for comprehensive PDF report generation in Market Analyzer demo
- July 4, 2025: Added advanced PDF export functionality with AI-generated market analysis reports including executive summaries, financial metrics, and investment recommendations
- July 17, 2025: Added MuseForge: Creative Prompt Assistant (16th showcase) - AI-powered creative writing prompt generator with genre-specific templates and customizable narrative elements
- July 17, 2025: Implemented AI Deployability Dashboard (17th showcase) - Model performance comparator demonstrating trade-offs between size, speed, and accuracy for deployment optimization
- July 17, 2025: Created comprehensive template-based prompt generation system with 8 genres (sci-fi, fantasy, thriller, mystery, romance, horror, historical, comedy) and 6 optional narrative elements
- July 17, 2025: Built model comparison simulation featuring original, quantized (INT8), and pruned (50% sparsity) models with realistic performance metrics
- July 17, 2025: Added backend API endpoints for creative prompt generation and model performance simulation with proper error handling
- July 17, 2025: Fixed import path issues throughout components and resolved JSX syntax errors in pneumonia detection demo
- July 17, 2025: Portfolio now features 17 comprehensive AI demonstrations covering creative AI and MLOps optimization in addition to multifamily real estate technology
- July 17, 2025: Enhanced AI showcase collection with educational content about model optimization techniques including quantization and pruning explanations
- July 4, 2025: Enhanced Market Analyzer with downloadable HTML reports that can be converted to PDF, featuring professional styling and comprehensive market insights
- July 4, 2025: Created AI Pneumonia Detection showcase - medical imaging AI for chest X-ray analysis and pneumonia diagnosis
- July 4, 2025: Added comprehensive healthcare AI demonstration with deep learning CNN model, performance metrics, and business impact analysis
- July 4, 2025: Portfolio now features 16 AI demonstrations including healthcare AI, expanding beyond multifamily real estate into medical technology
- July 4, 2025: Upgraded pneumonia detection from simulation to real TensorFlow.js CNN training with actual chest X-ray images
- July 4, 2025: Implemented complete ML pipeline with model training, validation, persistence, and real-time prediction capabilities
- July 4, 2025: Enhanced training interface with clear data upload guidance - users upload images by category (Normal vs Pneumonia) and model handles 80/20 train/validation split automatically
- July 17, 2025: Updated pneumonia detection demo to use comprehensive PneumoniaDetectionModel class with full training pipeline
- July 17, 2025: Restored training interface with actual TensorFlow.js CNN architecture, real metrics calculation, and model persistence
- July 17, 2025: Component now uses authentic deep learning training with proper tensor operations and validation metrics