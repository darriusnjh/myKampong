# Community Project Manager

A community-focused project and event management application with AI-powered assistance.

## Features

- 🗺️ Interactive map for visualizing projects and events
- 📅 Event management with calendar integration
- 🤝 Project collaboration tools
- 🤖 AI-powered chatbot for recommendations
- 👤 User profiles with interest tracking
- 🎯 Personalized "For You" recommendations

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create a `.env` file in the root directory:
```bash
cp .env.example .env
```

3. Add your OpenAI API key to the `.env` file:
```
VITE_OPENAI_API_KEY=your_openai_api_key_here
```

4. Start the development server:
```bash
npm run dev
```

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
