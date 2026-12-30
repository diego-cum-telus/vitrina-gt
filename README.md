# Vitrina

A faster quote for a sale that starts in chat. A Spanish-language React Native prototype for Guatemala, built with Expo SDK 54 for Android, iOS and web.

Search the catalog, change quantities and create a shareable itemized quote in quetzales. Add products on the phone.

## Run locally

Use Node.js 22 or 24 and npm. Start with a clean install.

```sh
npm ci
npm test
npm run web
```

For mobile, install an Expo Go build matching [SDK 54](https://expo.dev/go?sdkVersion=54) in the Android emulator or iOS Simulator. Run `npm run android` or `npm run ios` on a Mac with Xcode for iOS. For a physical device use `npm start` with a compatible client. Run `npx expo export --platform all` to generate production bundles. Distribution binaries require separate native builds and signing.

## Try it

Start with the included examples on a fresh installation. Add two units of chile and one honey. Open the quote and check Q145. The share sheet is optional.

The records in `seed.json` are fictional, including rates, availability and names. Local edits use AsyncStorage on this device. They can be lost when app data is cleared. Use sample data only. There is no server, account system, payment processing or automatic communication with third parties.

## Project guide

- `App.js` contains screens and local state.
- `logic.js` contains the domain functions exercised by `logic.test.js` with the built-in Node test runner.
- [Pilot plan and evidence](PLAN.md) covers the audience, local alternatives, business assumptions and first experiment.

The prototype is independent of the companies discussed in the research.
