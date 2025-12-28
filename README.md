# Wispr Flow Clone

A real-time voice-to-text application that leverages Deepgram's speech-to-text API for live transcription with a modern UI.

## Architecture Overview

### Frontend
- **React 18** with TypeScript for type safety
- **Vite** for fast development and building
- **Tailwind CSS** for styling
- **Custom UI components** following shadcn/ui patterns

### Backend
- **Python Flask** server to handle Deepgram WebSocket connections
- **WebSocket client** to connect to Deepgram's API (bypassing browser CORS issues)
- **Audio processing** and forwarding to transcription service

### Audio Pipeline
1. Browser captures audio via `getUserMedia()` and `AudioContext`
2. Audio data is processed through `ScriptProcessorNode` (with plans to migrate to `AudioWorkletNode`)
3. Audio chunks are sent to Flask backend via HTTP POST
4. Flask backend forwards audio to Deepgram via WebSocket
5. Transcription results are polled from Flask backend and displayed in real-time

## Key Architectural Choices

### 1. Proxy Architecture
The application uses a Flask backend as a proxy to Deepgram's WebSocket API because:
- Browser-based WebSocket connections to Deepgram directly face CORS restrictions
- Authentication tokens are kept server-side for security
- Better error handling and connection management

### 2. Push-to-Talk Interface
- Clean, minimal UI with prominent recording button
- Visual feedback during recording (animated microphone with audio level visualization)
- Status indicators for connection states

### 3. Real-time Transcription Display
- Two-tier display: interim (live) and final transcriptions
- Textarea component for better text visibility and selection
- Copy-to-clipboard functionality

## Known Limitations

### 1. Audio Processing
- Currently uses deprecated `ScriptProcessorNode` (should migrate to `AudioWorkletNode`)
- Audio quality may vary based on browser/OS audio processing

### 2. Connection Reliability
- WebSocket connections to Deepgram may timeout during long pauses
- Requires stable internet connection for real-time transcription
- No automatic reconnection mechanism implemented

### 3. Performance
- Audio data is sent in small chunks which may cause overhead
- Polling mechanism for transcription results (could use Server-Sent Events or WebSocket)

### 4. Browser Compatibility
- Requires modern browser support for Web Audio API
- Microphone permissions must be granted by user

## Assumptions Made

### 1. Development Environment
- Node.js 16+ and npm for frontend development
- Python 3.8+ with pip for backend
- Access to Deepgram API with valid credentials

### 2. User Experience
- Users understand push-to-talk interaction model
- Users have microphone access and proper permissions
- Users expect real-time transcription with minor latency

### 3. Security
- Deepgram API key is stored server-side and never exposed to client
- CORS is configured to allow only necessary origins

## Setup Instructions

### Prerequisites
- Node.js 16+
- Python 3.8+
- Deepgram API key

### Frontend Setup
```bash
npm install
npm run dev
```

### Backend Setup
```bash
cd backend
pip install -r requirements.txt
```

Create a `.env` file in the `backend` directory:
```
DEEPGRAM_API_KEY=your_deepgram_api_key_here
```

Start the backend server:
```bash
cd backend
python app.py
```

The application runs on:
- Frontend: http://localhost:8081
- Backend: http://localhost:5001

## Features

- [x] Real-time speech-to-text transcription
- [x] Push-to-talk interface with visual feedback
- [x] Audio level visualization during recording
- [x] Copy-to-clipboard functionality
- [x] Clear transcript functionality
- [x] Responsive UI design
- [x] Status indicators for connection states

## Project Structure

```
src/
├── components/          # UI components
├── hooks/              # Custom React hooks
├── lib/                # Core libraries and services
│   ├── audio/          # Audio recording utilities
│   └── services/       # API services (Deepgram)
├── pages/              # Page components
```

## Technologies Used

- **Frontend**: React, TypeScript, Vite, Tailwind CSS
- **Backend**: Python, Flask, websocket-client
- **Audio Processing**: Web Audio API
- **Speech Recognition**: Deepgram API
- **UI Components**: Custom implementation inspired by shadcn/ui

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.