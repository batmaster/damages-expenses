# Expense Tracker Frontend

Flutter web application for cross-platform expense tracking.

## Features

- Responsive web interface
- User authentication
- Expense management with categorization
- Bank statement upload and processing
- Financial summaries and reports
- Real-time data synchronization

## Prerequisites

- Flutter SDK (latest stable version)
- Web browser for testing
- Backend API running on localhost:3001

## Setup

1. Install Flutter dependencies:
   ```bash
   flutter pub get
   ```

2. Enable web support (if not already enabled):
   ```bash
   flutter config --enable-web
   ```

3. Run the development server:
   ```bash
   flutter run -d web-server --web-port 3000
   ```

## Build for Production

```bash
flutter build web
```

The built files will be in the `build/web` directory.

## Project Structure

```
lib/
├── main.dart              # App entry point
├── models/               # Data models
├── services/            # API services
├── screens/             # UI screens
├── widgets/             # Reusable components
├── utils/               # Utility functions
└── constants/           # App constants
```

## API Integration

The app communicates with the backend API at `http://localhost:3001`. Make sure the backend is running before starting the Flutter app.

## Development Notes

- Uses Provider for state management
- HTTP package for API communication
- Responsive design for web and mobile
- Material Design 3 components