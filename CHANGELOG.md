# Changelog

All notable changes to this app. Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/);
versions are the store versions (`expo.version`). Store "What's New" texts per language live in
`store/whats-new.json`.

## [Unreleased]

### Changed

- Drawing moved to React Native Skia 3 (`react-native-skia` 3.14, Graphite on Metal/Vulkan). Android now needs API 26+ with Vulkan 1.1.

### Added

- Prototype scene "Edyta under her blanket": pick one of three blankets, drag it over Edyta, she yawns and falls asleep.
- Animation engine ported from the Pastelki videos (idle life, faces, particles, wind, wings) on Skia.
