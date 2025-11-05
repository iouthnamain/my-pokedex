# My Pokedex (React Native + Expo, Redux, SQLite)

Offline-first Pokédex using PokéAPI. Caches all data locally in SQLite, supports search and type filters, and lets you favorite Pokémon for later viewing.

References: PokéAPI v2 documentation ([PokéAPI v2](https://pokeapi.co/docs/v2)).

## Tech
- Expo (React Native, TypeScript)
- Redux Toolkit
- SQLite (expo-sqlite)
- React Navigation
- Axios

## Run
1. Install deps: `npm install` or `yarn`
2. Start: `npm run start`
3. Launch on Android/iOS emulator or device.

## Features
- List screen: paginated list from DB, background sync from PokéAPI
- Detail screen: full info with optimistic Favorite toggle
- Favorites screen: DB-only list, real-time updates
- Search bar and type chips powered by cached `type` table
- Offline-first: DB used for all reads; network only hydrates/refreshes

## Notes
- Initial run will fetch types and first page of Pokémon, then hydrate details.
- Concurrency limited during hydration to be respectful of the API.

## Data Sources
- Pokémon list `/pokemon?limit&offset`
- Pokémon details `/pokemon/{id|name}`
- Types `/type`

## License
Educational/demo purposes.

# Welcome to your Expo app 👋

This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npx expo start
   ```

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## Get a fresh project

When you're ready, run:

```bash
npm run reset-project
```

This command will move the starter code to the **app-example** directory and create a blank **app** directory where you can start developing.

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.
