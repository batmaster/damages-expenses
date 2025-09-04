# Expense Tracker App

A cross-platform expense tracking application with comprehensive financial management features.

## Architecture

- **Frontend**: Flutter (Web-first, expandable to mobile)
- **Backend**: ElysiaJS + Prisma
- **Database**: PostgreSQL (recommended)

## Features

- Expense recording and categorization
- Weekly, monthly, yearly summaries
- Bank statement upload and data extraction
- Duplicate prevention
- Multi-platform support

## Project Structure

```
/
├── frontend/          # Flutter app
├── backend/          # ElysiaJS API
├── docs/            # Documentation
└── scripts/         # Build and deployment scripts
```

## Getting Started

1. See `frontend/README.md` for Flutter setup
2. See `backend/README.md` for API setup

## Development

This is a monorepo project. Each component can be developed independently while maintaining shared configurations and documentation.