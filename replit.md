# Discord Vault Bot

A Discord bot for managing a virtual vault system with secure account management.

## Overview
This bot allows users to create vault accounts with passwords and account IDs, check their balances, and provides administrators the ability to manage user balances.

## Features
- **User Account Creation**: Users can create vault accounts with secure password hashing
- **Balance Checking**: Users can check their balance using account ID and password
- **Admin Commands**: Administrators can add, remove, or set user balances
- **Secure Storage**: Account data is stored in encrypted format with bcrypt password hashing
- **Ephemeral Messages**: All sensitive information is only visible to the command user

## Bot Commands

### User Commands
- `/createaccount password:<your_password>` - Create a new vault account
  - Generates a unique 10-character account ID
  - Securely hashes your password
  - Returns your account ID (save this!)

- `/checkmoney accountid:<id> password:<password>` - Check your vault balance
  - Shows your current balance
  - Provides withdraw/deposit buttons for ticket instructions

### Admin Commands (Administrator permission required)
- `/vault add @user amount:<number>` - Add money to a user's vault
- `/vault remove @user amount:<number>` - Remove money from a user's vault
- `/vault set @user amount:<number>` - Set a user's vault balance
- `/vault view @user` - View a user's vault information

### Button Interactions
- **Withdraw Money** - Shows instructions to create a ticket in the withdraw money channel
- **Deposit Money** - Shows instructions to create a ticket in the deposit money channel

## Technical Details

### Architecture
- **Discord.js v14** for Discord API interactions
- **bcryptjs** for secure password hashing (12 rounds)
- **nanoid** for generating unique account IDs
- **JSON file-based storage** with automatic backups

### File Structure
```
server/bot/
├── index.ts                 # Bot initialization and event handling
├── commands/
│   ├── createaccount.ts    # Account creation command
│   ├── checkmoney.ts       # Balance check command
│   └── vault.ts            # Admin vault management commands
├── handlers/
│   └── buttonHandler.ts    # Button interaction handler
├── services/
│   └── vaultService.ts     # Core vault logic and persistence
└── data/
    ├── vault.json          # Account database
    └── backups/            # Automated backups (last 10)
```

### Security Features
- Passwords are hashed with bcrypt (never stored in plaintext)
- All user responses are ephemeral (only visible to the user)
- Admin commands require Administrator permission
- Automatic backup rotation (keeps last 10 backups)
- Concurrent write protection

### Environment Variables
- `DISCORD_TOKEN` - Bot token from Discord Developer Portal
- `DISCORD_CLIENT_ID` - Application ID from Discord Developer Portal

## Setup Notes
- The bot runs automatically when the Replit app starts
- Slash commands are registered globally (may take up to 1 hour to propagate)
- Bot requires the following permissions in your Discord server:
  - Send Messages
  - Use Slash Commands
  - View Channels

## Data Persistence
Account data is stored in `server/bot/data/vault.json` and automatically backed up on each change. The system keeps the last 10 backups in the `backups` folder.

## User declined Discord integration
User chose to manually provide Discord credentials instead of using Replit's Discord connector. Credentials are stored as Replit secrets.
