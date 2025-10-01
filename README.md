# AI Character Chatbot

A Next.js 14 application featuring a local AI character chatbot with image generation capabilities. Chat with Luna, your creative AI companion powered by local AI models.

## Features

- 🤖 **Local AI Integration**: Uses Ollama for text generation (LLaMA3, Mistral, etc.)
- 🎨 **Image Generation**: Stable Diffusion WebUI integration for creating images
- 💬 **Instagram-style Chat**: Clean, modern chat interface
- 🎭 **Character Personality**: Customizable AI character with personality traits
- 🔄 **Message History**: Keeps conversation context with last 10 messages
- 📱 **Responsive Design**: Works on desktop and mobile devices

## Prerequisites

Before running this application, you need to set up the local AI services:

### 1. Install Ollama

```bash
# macOS
brew install ollama

# Linux
curl -fsSL https://ollama.ai/install.sh | sh

# Windows
# Download from https://ollama.ai/download
```

### 2. Pull AI Models

```bash
# Pull LLaMA3 (recommended)
ollama pull llama3

# Or pull Mistral
ollama pull mistral

# Or any other model you prefer
ollama list  # See available models
```

### 3. Install Stable Diffusion WebUI

```bash
# Clone the repository
git clone https://github.com/AUTOMATIC1111/stable-diffusion-webui.git
cd stable-diffusion-webui

# Run the web UI
./webui.sh
```

The WebUI will be available at `http://127.0.0.1:7860`

## Installation

1. Clone this repository:
```bash
git clone <your-repo-url>
cd aibot
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables:
```bash
cp .env.local.example .env.local
```

Edit `.env.local` to match your setup:
```env
# Local AI Configuration
OLLAMA_API_URL=http://localhost:11434/api/generate
OLLAMA_MODEL=llama3

# Stable Diffusion Configuration
STABLE_DIFFUSION_API_URL=http://127.0.0.1:7860/sdapi/v1/txt2img

# Use local APIs by default
USE_LOCAL_APIS=true
```

## Running the Application

1. Start Ollama (if not already running):
```bash
ollama serve
```

2. Start Stable Diffusion WebUI (if not already running):
```bash
cd stable-diffusion-webui
./webui.sh
```

3. Start the Next.js application:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

5. Click "Start Chatting" to begin chatting with Luna!

## Usage

### Chat Interface

- Type your message in the input box
- Press Enter to send
- Luna will respond with text and can generate images when requested

### Image Generation

To request an image, Luna will automatically detect when you want to see an image. You can also explicitly ask Luna to generate images by saying things like:

- "Can you show me a picture of a sunset?"
- "Generate an image of a robot"
- "I'd like to see a painting of a forest"

Luna will respond with `!image:your_description` and the system will automatically generate the image.

### Character Customization

Edit `src/characterConfig.ts` to customize Luna's personality:

```typescript
export const characterConfig: CharacterConfig = {
  name: "Luna",
  personality: "Your custom personality description...",
  relationship: "Your relationship description...",
  scenario: "Your scenario description...",
};
```

## API Routes

### `/api/chat`
- **Method**: POST
- **Body**: `{ message: string, messages: Message[] }`
- **Response**: `{ message: string }`

### `/api/image`
- **Method**: POST
- **Body**: `{ prompt: string }`
- **Response**: `{ imageUrl: string }`

## Configuration

### Switching to Hosted APIs

To use hosted APIs instead of local ones, update `.env.local`:

```env
USE_LOCAL_APIS=false
OPENAI_API_KEY=your_openai_key_here
REPLICATE_API_TOKEN=your_replicate_token_here
```

### Available Models

You can use any Ollama model. Popular options:
- `llama3` - Meta's LLaMA 3
- `mistral` - Mistral 7B
- `codellama` - Code-focused LLaMA
- `phi3` - Microsoft's Phi-3

## Troubleshooting

### Ollama Issues
- Make sure Ollama is running: `ollama serve`
- Check if the model is installed: `ollama list`
- Pull the model if needed: `ollama pull llama3`

### Stable Diffusion Issues
- Ensure WebUI is running on port 7860
- Check the API is enabled in WebUI settings
- Verify the API URL in `.env.local`

### General Issues
- Check browser console for errors
- Verify all environment variables are set correctly
- Ensure all services are running before starting the app

## Development

### Project Structure

```
src/
├── app/
│   ├── api/
│   │   ├── chat/route.ts      # Chat API endpoint
│   │   └── image/route.ts     # Image generation API
│   ├── chat/
│   │   └── page.tsx           # Chat interface
│   ├── layout.tsx
│   └── page.tsx               # Home page
├── characterConfig.ts         # Character personality config
└── globals.css               # Global styles
```

### Adding New Features

1. **New Character Types**: Modify `characterConfig.ts`
2. **Additional AI Models**: Update API routes
3. **UI Improvements**: Edit chat interface components
4. **New Message Types**: Extend the Message interface

## License

MIT License - feel free to use this project for your own AI chatbot applications!