# TaskFlow

A small task app for iOS, Android and the web, built from one codebase with Expo and React Native. Add a task, swipe it away when it's done, and watch the progress bar fill in.

![Three phone screens: a list of four tasks to do with filters above it, the Progress screen at 43% done with a bar for each category, and the task list in dark mode](docs/screens.webp)

_The web version at phone size. On iOS and Android the tabs are the system's own, at the bottom of the screen._

## What it does

- **Add tasks quickly.** Each one has a title, a category (Personal, Work or Errands) and a priority. The options appear while you type, and the field stays open so you can add several in a row.
- **Swipe to finish or delete.** Swipe right to mark a task done or undo it, and left to delete it. A button does each of these too, so nothing depends on a gesture.
- **Filter** by status and category. **Clear done** follows the category filter, so it never deletes tasks you can't see.
- **See your progress.** The bar has one segment for each task, up to 20, overall and for each category. Finishing the last task sends a wave through it.
- **Keep everything on your device.** There are no accounts, and tasks are never sent to a server.
- **Light and dark** themes follow the device.

## How it works

Every screen reads one list of tasks from [`src/hooks/use-todos.tsx`](src/hooks/use-todos.tsx), which also saves each change: to SQLite on iOS and Android, and to the browser's `localStorage` on the web. Changes show right away and are saved in the background, so most of that file is about what happens when saving goes wrong:

- **Saves happen one at a time.** SQLite calls can finish out of order, so they wait in a queue.
- **A failed save is never hidden.** On a phone the list goes back to what's saved, and a message says so. On the web the message warns that recent changes will be lost when the tab closes.
- **A failed load doesn't look like an empty list.** The app says it couldn't read your tasks and offers to try again.
- **Browser tabs stay in step**, so an old tab doesn't overwrite newer tasks.

The controls are labelled for screen readers, and the progress bars are read out as "3 of 7 done".

**Built with** Expo SDK 58, React Native 0.88, React 19, Expo Router, TypeScript, Reanimated, Gesture Handler and expo-sqlite. The React Compiler is on.

## Run it

You need Node 22 (22.13 or later), 24 or 26.

```bash
npm install
npx expo start
```

Then press `w` for the web, `a` for an Android emulator or `i` for the iOS Simulator, or scan the QR code with [Expo Go](https://expo.dev/go) on your phone.

| Command            | What it does                                                                                    |
| ------------------ | ----------------------------------------------------------------------------------------------- |
| `npm run web`      | Starts it and opens the web version (`npm run android` and `npm run ios` do the same for those) |
| `npm run lint`     | Lint                                                                                            |
| `npx tsc --noEmit` | Type check. Run `npx expo start` once first, because that creates a types file it needs         |
| `npx expo-doctor`  | Checks for mismatched packages and settings                                                     |

There are no automated tests yet.

## Where things are

| Path              | What lives there                                                                                            |
| ----------------- | ----------------------------------------------------------------------------------------------------------- |
| `src/app/`        | The two screens, Tasks (`index.tsx`) and Progress (`explore.tsx`), and the layout around them               |
| `src/components/` | The task row, the add-a-task field, progress bars and shared controls. A `.web.tsx` file is the web version |
| `src/hooks/`      | The task list and saving, the theme, and noticing when the last task is finished                            |
| `src/constants/`  | Colors, fonts and spacing, and the categories and priorities                                                |
| `AGENTS.md`       | Notes for AI coding agents working on the app                                                               |

## License

[MIT](LICENSE)
