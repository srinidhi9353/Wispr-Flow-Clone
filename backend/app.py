from flask import Flask, request, jsonify, render_template_string
from flask_cors import CORS
import websocket
import threading
import json
import os
from queue import Queue
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

app = Flask(__name__)
CORS(app)  # Enable CORS for all routes

# Global variables to manage WebSocket connections
connections = {}
audio_buffers = {}

@app.route('/api/transcribe', methods=['POST'])
def start_transcription():
    """Start a new transcription session"""
    try:
        # Get the API key from environment variable
        deepgram_api_key = os.getenv('DEEPGRAM_API_KEY')
        if not deepgram_api_key:
            return jsonify({'error': 'Deepgram API key not configured'}), 500
        
        # Generate a session ID for this connection
        import uuid
        session_id = str(uuid.uuid4())
        
        # Create WebSocket connection to Deepgram
        ws_url = f"wss://api.deepgram.com/v1/listen?model=nova-2&punctuate=true&encoding=linear16&sample_rate=16000"
        
        def on_message(ws, message):
            # Forward the transcription result to the frontend
            try:
                result = json.loads(message)
                if 'channel' in result and 'alternatives' in result['channel']:
                    transcript = result['channel']['alternatives'][0].get('transcript', '')
                    is_final = result.get('is_final', False)
                    
                    # Store the transcript in the session's buffer
                    if session_id in audio_buffers:
                        audio_buffers[session_id].put({'transcript': transcript, 'is_final': is_final})
            except Exception as e:
                print(f"Error processing message: {e}")
        
        def on_error(ws, error):
            print(f"WebSocket error: {error}")
        
        def on_close(ws, close_status_code, close_msg):
            print(f"WebSocket connection closed: {close_status_code} - {close_msg}")
            if session_id in connections:
                del connections[session_id]
        
        def on_open(ws):
            print("WebSocket connection opened to Deepgram")
            connections[session_id] = ws
        
        # Initialize buffer for this session
        audio_buffers[session_id] = Queue()
        
        # Create WebSocket connection
        ws = websocket.WebSocketApp(
            ws_url,
            header=[f"Authorization: Token {deepgram_api_key}"],
            on_open=on_open,
            on_message=on_message,
            on_error=on_error,
            on_close=on_close
        )
        
        # Run WebSocket in a separate thread
        wst = threading.Thread(target=ws.run_forever)
        wst.daemon = True
        wst.start()
        
        return jsonify({'session_id': session_id}), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/transcribe/<session_id>', methods=['POST'])
def send_audio(session_id):
    """Send audio data to the Deepgram WebSocket connection"""
    try:
        if session_id not in connections:
            print(f"Session {session_id} not found in connections")
            return jsonify({'error': 'Session not found'}), 404
        
        # Get the audio data from the request
        audio_data = request.data
        
        if not audio_data:
            print("No audio data received")
            return jsonify({'error': 'No audio data received'}), 400
        
        print(f"Received audio data of size: {len(audio_data)} bytes")
        
        # Send audio data to Deepgram WebSocket
        ws = connections[session_id]
        ws.send(audio_data, opcode=websocket.ABNF.OPCODE_BINARY)
        
        print(f"Sent audio data to Deepgram for session {session_id}")
        return jsonify({'status': 'audio_sent'}), 200
        
    except Exception as e:
        print(f"Error sending audio: {str(e)}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/transcribe/<session_id>/stop', methods=['POST'])
def stop_transcription(session_id):
    """Stop the transcription session"""
    try:
        if session_id not in connections:
            return jsonify({'error': 'Session not found'}), 404
        
        # Close the WebSocket connection
        ws = connections[session_id]
        ws.close()
        
        # Clean up
        if session_id in connections:
            del connections[session_id]
        if session_id in audio_buffers:
            del audio_buffers[session_id]
        
        return jsonify({'status': 'session_stopped'}), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/transcribe/<session_id>/results', methods=['GET'])
def get_results(session_id):
    """Get transcription results for a session"""
    try:
        if session_id not in audio_buffers:
            return jsonify({'error': 'Session not found'}), 404
        
        # Get all available results from the buffer
        results = []
        buffer = audio_buffers[session_id]
        
        while not buffer.empty():
            result = buffer.get()
            results.append(result)
        
        return jsonify({'results': results}), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True, port=5001)