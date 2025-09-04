# Expense Tracker Backend

Backend API for the expense tracker application built with ElysiaJS and Prisma.

## Tech Stack

- **Runtime**: Node.js 18+
- **Framework**: ElysiaJS
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: JWT
- **File Upload**: Multer + Sharp
- **Documentation**: Swagger UI

## Features

- User authentication and authorization
- Expense CRUD operations
- Category management
- Bank statement upload and parsing
- Duplicate detection and prevention
- Summary reports (weekly, monthly, yearly)
- RESTful API with OpenAPI documentation

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Set up environment variables:
   ```bash
   cp .env.example .env
   # Edit .env with your database credentials
   ```

3. Set up database:
   ```bash
   npm run db:push
   npm run db:generate
   ```

4. Start development server:
   ```bash
   npm run dev
   ```

## API Documentation

Once running, visit `http://localhost:3001/swagger` for interactive API documentation.

## Database Commands

- `npm run db:migrate` - Create and apply migrations
- `npm run db:generate` - Generate Prisma client
- `npm run db:studio` - Open Prisma Studio
- `npm run db:seed` - Seed database with initial data