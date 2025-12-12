# Expense Tracker

A mobile expense tracking application built with React Native and Expo. Track your transactions by manually importing SMS messages from your bank or adding transactions manually.

## Overview

**Purpose:** Help users track their expenses by parsing bank SMS messages and displaying spending insights.

**Current State:** Frontend prototype with all screens implemented using in-memory storage.

## Features

- **Transaction Management:** Add, edit, and delete transactions
- **SMS Import:** Paste bank SMS messages to automatically parse transaction details
- **Smart Parser:** Supports 15+ Indian banks (HDFC, ICICI, SBI, Axis, Kotak, etc.)
- **Monthly Summary:** View total spent, received, and balance
- **Categories:** Organize transactions by category (Food, Shopping, Bills, etc.)
- **Analytics:** Spending breakdown by category and top payees
- **Export:** Export transactions to CSV format

## Project Structure

```
client/
├── App.tsx                 # Main app entry with providers
├── components/             # Reusable UI components
│   ├── Button.tsx
│   ├── Card.tsx
│   ├── ErrorBoundary.tsx
│   ├── HeaderTitle.tsx
│   ├── KeyboardAwareScrollViewCompat.tsx
│   ├── ThemedText.tsx
│   └── ThemedView.tsx
├── constants/
│   └── theme.ts           # Colors, spacing, typography
├── hooks/                  # Custom React hooks
├── navigation/             # React Navigation setup
│   ├── RootStackNavigator.tsx
│   ├── MainTabNavigator.tsx
│   ├── HomeStackNavigator.tsx
│   ├── AnalyticsStackNavigator.tsx
│   ├── CategoriesStackNavigator.tsx
│   └── ProfileStackNavigator.tsx
├── screens/                # App screens
│   ├── HomeScreen.tsx
│   ├── AnalyticsScreen.tsx
│   ├── CategoriesScreen.tsx
│   ├── ProfileScreen.tsx
│   ├── AddTransactionScreen.tsx
│   ├── ImportSMSScreen.tsx
│   └── TransactionDetailScreen.tsx
├── stores/
│   └── transactionStore.ts # In-memory state management
├── types/
│   └── transaction.ts     # TypeScript interfaces
└── utils/
    └── smsParser.ts       # SMS parsing logic

server/
├── index.ts               # Express server setup
├── routes.ts              # API routes
└── storage.ts             # Storage interface

shared/
└── schema.ts              # Database schema (Drizzle ORM)
```

## Design System

- **Primary Color:** Teal (#14B8A6)
- **Debit/Expense:** Red (#EF4444)
- **Credit/Income:** Green (#10B981)
- **Typography:** iOS-style with San Francisco system font
- **Navigation:** 4 tabs (Home, Analytics, Categories, Profile)

## Development

The app runs on Expo's Metro bundler:
- **Port 8081:** Expo development server
- **Port 5000:** Express backend server

## Next Phase

Backend development will include:
- PostgreSQL database for persistent storage
- User authentication
- Transaction sync across devices
- Export functionality

## Recent Changes

- 2025-12-12: Initial prototype created with all core screens
