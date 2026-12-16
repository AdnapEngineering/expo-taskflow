# TaskFlow

**TaskFlow** is a cross-platform task management and productivity application built with [Expo](https://expo.dev) (SDK 58), [React Native](https://reactnative.dev), and [Expo Router](https://docs.expo.dev/router/introduction/). It runs natively on iOS, Android, and the web with persistent local storage, swipe gestures, fluid animations, and adaptive light/dark theming.

---

## Features

- **Task Creation & Organization**
  - Create tasks with a title, category (`Personal`, `Work`, `Errands`), and priority level (`Low`, `Medium`, `High`).
  - One starter task on first launch.
- **Interactive Task Management**
  - **Swipe Gestures**: Swipe right on any task to toggle completion (`Done` / `Undo`) or swipe left to delete (`Delete`), powered by `react-native-gesture-handler` (`ReanimatedSwipeable`).
  - **Haptic Feedback**: Light haptic feedback on task completion toggles and deletions via `expo-haptics`.
  - **Smooth Animations**: Layout transitions and entering/exiting animations powered by `react-native-reanimated`.
- **Filtering & Bulk Actions**
  - Filter tasks by status (`To do`, `Done`, `All`) and by category (`Any`, `Personal`, `Work`, `Errands`).
  - Count of tasks left to do, and a **Clear done** action that follows the category filter.
- **Progress (`/explore`)**
  - Completion percentage, overall and per category.
  - Progress bars with one segment for each task, and a wave when the last one is finished.
  - List of done tasks sorted by completion time.
- **Cross-Platform Persistence**
  - **iOS & Android**: Local SQLite database (`taskflow.db` in WAL mode) via `expo-sqlite`.
  - **Web**: Automatic fallback to `localStorage` (`taskflow-todos-v1`).
- **Platform-Adaptive Navigation & Theming**
  - Uses native bottom tabs (`expo-router/native-tabs`) on iOS and Android, and a custom header tab bar (`expo-router/ui`) on Web.
  - Automatic light and dark mode. The brand orange (`#F46430` / `#FF7847`) marks done tasks and the add button only.

---

## Tech Stack

- **Framework**: [Expo](https://expo.dev) (~58.1.3) & [React Native](https://reactnative.dev) (0.88.2) with React 19.3
- **Routing**: [Expo Router](https://docs.expo.dev/router/introduction/) (`expo-router`) with typed routes enabled
- **Storage**: `expo-sqlite` (Native) & `localStorage` (Web)
- **Animations & Gestures**: `react-native-reanimated`, `react-native-gesture-handler`, `react-native-worklets`
- **UI & Feedback**: `@expo/ui`, `expo-haptics`, `expo-image`, `expo-splash-screen`
- **Language & Tooling**: TypeScript (~6.0.3), React Compiler enabled, ESLint (`eslint-config-expo`)

---

## Project Structure

```text
src/
├── app/
│   ├── _layout.tsx          # Root layout: GestureHandler, ThemeProvider, TodoProvider, Splash & Tabs
│   ├── index.tsx            # Tasks screen (composer, status/category filters, task list)
│   └── explore.tsx          # Progress screen (overall and per-category progress, done list)
├── components/
│   ├── app-tabs.tsx         # Native bottom tab navigation (iOS / Android)
│   ├── app-tabs.web.tsx     # Web custom top tab bar
│   ├── screen-header.tsx    # Headline, detail and progress at the top of each screen
│   ├── task-segments.tsx    # Progress bar with one segment per task
│   ├── task-composer.tsx    # Field and options for adding a task
│   ├── todo-item.tsx        # Swipeable task row
│   ├── choice-group.tsx     # Single-choice control used for every filter and option
│   ├── button.tsx           # Shared button
│   ├── empty-state.tsx      # Empty and error messages for lists
│   ├── animated-icon.tsx    # Animated splash screen overlay
│   ├── themed-text.tsx      # Typography component with theme support
│   └── themed-view.tsx      # Container view with theme token support
├── constants/
│   └── theme.ts             # Light/dark color palette, typography fonts, spacing, and layout constants
└── hooks/
    ├── use-todos.tsx        # TodoContext provider, SQLite / localStorage persistence, and CRUD hooks
    ├── use-theme.ts         # Hook for accessing current theme colors
    └── use-color-scheme.ts  # Color scheme detection
```

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (LTS recommended)
- For mobile development: [Expo Go](https://expo.dev/go), an [iOS Simulator](https://docs.expo.dev/workflow/ios-simulator/), or an [Android Emulator](https://docs.expo.dev/workflow/android-studio-emulator/)

### Installation

1. Install dependencies:

   ```bash
   npm install
   ```

2. Start the Expo development server:

   ```bash
   npx expo start
   ```

3. Run on your target platform:
   - Press `i` to open in the **iOS Simulator** (`npm run ios`)
   - Press `a` to open in the **Android Emulator** (`npm run android`)
   - Press `w` to open in the **Web Browser** (`npm run web`)

---

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npx expo start` / `npm start` | Start the Expo development server |
| `npm run ios` | Start the dev server and open on iOS simulator |
| `npm run android` | Start the dev server and open on Android emulator |
| `npm run web` | Start the dev server for Web |
| `npx expo lint` / `npm run lint` | Run ESLint via Expo CLI |
| `npx tsc --noEmit` | Run TypeScript typechecking |
| `npx expo-doctor` | Diagnose Expo dependency and configuration issues |
| `npx expo install <package>` | Install an Expo SDK-compatible package version |

---

## License

This project is licensed under the [MIT License](./LICENSE).
