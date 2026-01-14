# Brownie Points 🍪

A playful app designed for couples to trade tasks, errands, and favours for brownie points. This app helps re-establish equality and maintain a healthy relationship through an agreed framework and scoring system.

## About

Brownie Points is a shared ledger system that allows couples to:
- Track tasks and assign point values
- Earn points for completing tasks
- Spend points on rewards (like nights out)
- Maintain balance and fairness in the relationship

Built with [Expo](https://expo.dev) and React Native for cross-platform support (iOS, Android, and Web).

## Features

- **User Authentication**: Simple sign up/sign in system
- **Couple Pairing**: Create or join a couple with invite codes
- **Task Management**: Create and manage tasks with point values
- **Points System**: Earn points by completing tasks, spend points on rewards
- **Balance Tracking**: View your earned, spent, and current balance
- **Activity History**: Track recent earn and spend events

## Tech Stack

- [Expo](https://expo.dev) - React Native framework
- [Expo Router](https://docs.expo.dev/router/introduction/) - File-based routing
- TypeScript - Type safety
- Local Storage - AsyncStorage (native) / localStorage (web) for data persistence

## Getting Started

### Prerequisites

- Node.js (v20 or later recommended)
- npm or yarn
- For iOS: Xcode (macOS only)
- For Android: Android Studio

### Installation

1. Clone the repository

   ```bash
   git clone <your-repo-url>
   cd BrowniePoints
   ```

2. Install dependencies

   ```bash
   npm install
   ```

3. Start the development server

   ```bash
   npm start
   ```

   Then press:
   - `w` to open in web browser
   - `i` to open in iOS simulator
   - `a` to open in Android emulator

## Project Structure

```
BrowniePoints/
├── app/                    # App screens (file-based routing)
│   ├── (tabs)/            # Tab navigation screens
│   ├── couple/            # Couple creation/joining
│   ├── login.tsx          # Authentication
│   ├── tasks.tsx          # Task management
│   ├── earn.tsx           # Earn points
│   └── spend.tsx          # Spend points
├── components/            # Reusable components
├── contexts/              # React contexts (Auth)
├── lib/                   # Utilities and storage
├── types/                 # TypeScript type definitions
└── constants/             # Theme and constants
```

## Development Notes

### Current Phase: Phase 1 (Web-first Prototype)

- ✅ User authentication
- ✅ Couple pairing with invite codes
- ✅ Task management
- ✅ Points earning and spending
- ✅ Balance tracking
- ⏳ Approval workflows (planned for Phase 2)
- ⏳ Push notifications (planned for Phase 3)
- ⏳ Mobile app store deployment (planned for Phase 4)

### Data Storage

Currently uses local storage (AsyncStorage for native, localStorage for web) for prototyping. The storage layer is designed to be easily swapped out for a backend (Supabase, Firebase, etc.) when ready.

## Roadmap

- **Phase 2**: Approval workflows, activity feeds, anti-footgun rules
- **Phase 3**: Push notifications, offline support
- **Phase 4**: App store deployment

## Design Philosophy

- Focus on fairness and balance, not competition
- No leaderboards or streak-shaming
- Easy to celebrate achievements
- Customizable categories and values
- Auditable history to maintain playfulness

## License

Private project

## Contributing

This is a personal project, but feedback and suggestions are welcome!