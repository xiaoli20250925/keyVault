# API Key Manager

A modern desktop application for managing third-party LLM API keys, built with Tauri 2.0, React, and TypeScript.

## Features

- ✨ **CRUD Operations**: Add, edit, view, and delete API keys
- 🔐 **Secure Storage**: API keys are masked in the interface
- 📋 **Copy to Clipboard**: Quick copy functionality for API keys
- ✅ **Connection Testing**: Verify API key validity for multiple providers
- 🎨 **Modern UI**: Clean, dark-themed interface inspired by nof1.ai
- 🚀 **Fast & Native**: Built with Tauri for optimal performance

## Supported Providers

- OpenAI
- Anthropic (Claude)
- Google (Gemini)
- Mistral AI
- Other (custom providers)

## Tech Stack

- **Frontend**: React 18 + TypeScript
- **Desktop Framework**: Tauri 2.0
- **UI Components**: Radix UI
- **Icons**: Lucide React
- **Styling**: Custom CSS with nof1.ai inspired design

## Getting Started

### Prerequisites

- Node.js 18+
- Rust (latest stable)
- System dependencies for Tauri

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd apikey-manager
```

2. Install dependencies:
```bash
npm install
```

3. Run in development mode:
```bash
npm run tauri dev
```

4. Build for production:
```bash
npm run tauri build
```

## Usage

### Adding an API Key

1. Click the "Add API Key" button in the header
2. Fill in the name, select the provider, and enter your API key
3. Click "Add API Key" to save

### Checking Connection

Click the blue checkmark icon on any API key card to verify if the key is valid and can connect to the provider's API.

### Copying API Keys

Click the purple copy icon to copy the full API key to your clipboard.

### Editing and Deleting

Use the green edit icon to modify an API key, or the red trash icon to delete it.

## Security Notes

- API keys are stored in memory during runtime only
- Keys are not persisted to disk (for enhanced security)
- Keys are masked in the UI, showing only first 4 and last 4 characters
- Connection checks use official provider APIs

## License

MIT License - feel free to use this project for personal or commercial purposes.
