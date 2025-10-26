# Community Project Manager

A community-focused project and event management application with AI-powered assistance.

## Features

- 🗺️ Interactive map for visualizing projects and events
- 📅 Event management with calendar integration
- 🤝 Project collaboration tools
- 🤖 AI-powered chatbot for recommendations
- 👤 User profiles with interest tracking
- 🎯 Personalized "For You" recommendations
- 🔒 Private event and project support
- 🚨 Real-time community alerts
- 📍 Drag & drop location setting

## Getting Started

### Prerequisites

- Node.js (v14 or higher recommended)
- npm or yarn
- An OpenAI API key (optional, for AI chatbot features)

### Installation

1. **Install dependencies:**
```bash
npm install
```

2. **Create a `.env` file in the root directory:**
```bash
# On Windows
type nul > .env

# On Mac/Linux
touch .env
```

3. **Add your OpenAI API key to the `.env` file:**
```
VITE_OPENAI_API_KEY=your_openai_api_key_here
```

**Note:** The AI chatbot is optional. If you don't provide an API key, the app will still work but the AI chat feature will be disabled.

### Running the Application

1. **Start the development server:**
```bash
npm run dev
```

2. **Open your browser:**
   - The app will be available at `http://localhost:5173` (or the port shown in your terminal)
   - Allow location access when prompted for the best experience

3. **Build for production:**
```bash
npm run build
npm run preview
```

## Usage Guide

### Creating Projects
1. Click the "Add" tab in the sidebar
2. Drag the project card to the map or click "Create Project"
3. Fill in the project details
4. Set the location by dragging to the map

### Creating Events
1. Click the "Add" tab in the sidebar
2. Drag the event card to the map or click "Create Event"
3. Add event details including date and time
4. Choose if the event is public or private

### Joining Events
- The map shows all public events, even if you haven't joined them
- Click on an event marker to see details and join
- Use the search bar in the Events tab to find specific events
- Toggle "Show only joined events" to filter your joined events in the sidebar

### Viewing on Map
- All public events appear on the map automatically
- Private events only appear if you're invited, attending, or the creator
- Click any marker to see details and get directions

## AI Chatbot

The application includes an AI-powered chatbot that can:
- Answer questions about community projects and events
- Provide personalized recommendations based on your interests
- Help you discover opportunities to get involved
- Give information about timing, locations, and how to participate

**Note:** The chatbot requires an OpenAI API key to function. Get your API key from [OpenAI's platform](https://platform.openai.com/api-keys).

### Security Note

The current implementation uses `dangerouslyAllowBrowser: true` for the OpenAI client, which is suitable for development but **not recommended for production**. In a production environment, you should:

1. Create a backend API endpoint
2. Store the API key securely on the server
3. Make requests through your backend
4. Never expose your API key in the frontend code

## Technologies

- React + TypeScript
- Vite
- TailwindCSS
- Leaflet (Maps)
- OpenAI API
- LocalStorage for data persistence

## Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Contributing

Feel free to submit issues, fork the repository, and create pull requests.

## License

MIT
