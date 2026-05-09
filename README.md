# Chat UI

A modern, responsive chat interface built with React, TypeScript, and Material-UI. This application provides a clean user experience for interacting with chat conversations and managing chat history.

## Features

- Real-time messaging interface
- Chat history and conversation management
- File attachment support
- Responsive design with Material-UI components
- Type-safe development with TypeScript
- Fast development and build with Vite

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn package manager

### Installation

1. Clone the repository
2. Install dependencies:
```bash
npm install
```

### Running Instructions

#### Development Server
Start the development server with hot module replacement:
```bash
npm run dev
```
The app will be available at `http://localhost:5173`

#### Build for Production
Create an optimized production build:
```bash
npm run build
```

#### Preview Production Build
Preview the production build locally:
```bash
npm run preview
```

#### Linting
Check code quality with ESLint:
```bash
npm run lint
```

## Project Structure

```
chat_ui/
├── index.html              # Main HTML entry point
├── package.json            # Project dependencies and scripts
├── tsconfig.json           # TypeScript configuration
├── tsconfig.app.json       # TypeScript app-specific settings
├── tsconfig.node.json      # TypeScript Node.js settings
├── vite.config.ts          # Vite configuration
├── public/                 # Static assets
├── src/
│   ├── main.tsx            # React application entry point
│   ├── App.tsx             # Main App component
│   ├── App.css             # App component styles
│   ├── index.css           # Global styles
│   ├── utils.tsx           # Utility functions
│   ├── api/
│   │   ├── api.tsx         # API service definitions
│   │   └── client.tsx      # API client implementation
│   └── assets/             # Application assets (images, icons, etc.)
```

## Technologies Used

- **React** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool and development server
- **Material-UI** - Component library
- **Emotion** - CSS-in-JS styling

## License

This project is private.
