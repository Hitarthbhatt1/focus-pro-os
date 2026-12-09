# Focus Study App - Ready to Run 🚀 CREATED BY HITARTH BHATT

This application is a high-performance, AI-powered study assistant built with **React**, **Vite**, and **Tailwind CSS**. It includes a unified academic planner, habit tracker, and a voice-enabled AI assistant.

## ⚡ Quick Start for VS Code

Follow these simple steps to get the app running on your computer:

1.  **Download and Extract**: Download the ZIP file of this project and extract it to a folder on your computer.
2.  **Open in VS Code**:
    *   Open VS Code.
    *   Go to `File` > `Open Folder...` and select the folder where you extracted the code.
3.  **Open the Terminal**:
    *   In VS Code, go to `Terminal` > `New Terminal` (or press ``Ctrl + ` ``).
4.  **Install Dependencies**:
    *   In the terminal, type the following and press Enter:
        ```bash
        npm install
        ```
    *   *Wait for it to finish. This will download all the necessary modules and automatically set up your `.env` file.*
5.  **Set Up your AI Key**:
    *   Open the `.env` file that was just created in the root folder.
    *   Replace `your_api_key_here` with your actual Gemini API key from [Google AI Studio](https://aistudio.google.com/app/apikey).
6.  **Run the App**:
    *   In the terminal, type the following and press Enter:
        ```bash
        npm run dev
        ```
    *   The app will start! Click the link in the terminal (usually `http://localhost:3000`) to open it in your browser.

## 🛠️ Prerequisites

Before you start, make sure you have **Node.js** installed on your computer:
- [Download Node.js](https://nodejs.org/) (Recommended: LTS version)

## 📖 Available Commands

- `npm install`: Installs all required modules.
- `npm run dev` or `npm start`: Starts the full-stack development or production server.
- `npm run build`: Builds the offline-ready Web App (PWA) & server bundle into `dist/`.
- `npm run desktop:win`: Compiles the standalone Windows `.exe` installer (NSIS Setup & Portable `.exe`) into `release/`.
- `npm run desktop:mac`: Compiles the universal macOS `.dmg` & `.app` bundle (Apple Silicon M1–M4 + Intel) into `release/`.
- `npm run mobile:sync`: Builds and syncs Capacitor projects for Android (`.apk`) and iOS.
- `npm run lint`: Runs TypeScript verification (`tsc --noEmit`).

> **Automated Cloud Builds**: Pushing to `main` or a `v*` tag triggers `.github/workflows/build-desktop-mobile.yml` to build and package the Web bundle, Windows `.exe`, macOS `.dmg`, and Android `.apk` automatically.

## 🌟 Features

- **Cross-Platform Ready (Web, Windows `.exe`, macOS `.dmg`, iOS & Android)**: Works offline-first via Workbox PWA Service Worker, Electron embedded runtime, and Capacitor mobile config.
- **Unified Academic Planner & Quest Arena**: Manage courses, assignments, exams, weekly timetables, batch tasks with subtasks, and custom categories.
- **AI Study Companion & Analytics**: Gemini-powered Daily Briefing, Feynman Concept Coach, Exam Simulator, Flashcards, and 7-day Recharts focus session visualizations.
- **Focus Mode & Collab Study**: Pomodoro timer, ambient soundscapes, and real-time multiplayer study rooms.

