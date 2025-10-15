Livestream Application Documentation
This document provides instructions on how to set up, use, and interact with the livestreaming application and its API.

1. User Documentation
This section guides you through setting up and running the application on your local machine.

Prerequisites

Before you begin, ensure you have the following installed:

Python 3.8+: For running the backend server.

Node.js and npm: For running the React frontend.

MongoDB: The database for storing overlay settings.

FFmpeg: This is a critical dependency for handling video transcoding from RTSP to HLS. You must install it and ensure it's available in your system's PATH. You can download it from ffmpeg.org.

Backend Setup (Flask)

Clone the Repository:

git clone <your-repo-url>
cd <your-repo-folder>

Create a Virtual Environment:

python -m venv venv
source venv/bin/activate  # On Windows, use `venv\Scripts\activate`

Install Dependencies:
The backend requires Flask, Flask-Cors, and pymongo.

pip install Flask Flask-Cors pymongo

Configure the Application:
Open app.py and modify the MONGO_URI if your MongoDB instance is running on a different host or port.

MONGO_URI = "mongodb://localhost:27017/"
DB_NAME = "livestream_db"

Run the Backend Server:

python app.py

The server will start on http://localhost:5000.

Frontend Setup (React)

Navigate to the Frontend Directory:
Assuming the livestream-app.jsx file is inside a standard React project structure.

npx create-react-app my-livestream-app
cd my-livestream-app
# Replace src/App.js with the content of livestream-app.jsx

Install Dependencies:
The frontend requires react-player.

npm install react-player

You will also need Tailwind CSS for styling. Follow the official guide to add it to your Create React App project.

Run the Frontend Application:

npm start

The React development server will start, and the application will be accessible at http://localhost:3000.

How to Use the App

Get an RTSP URL: You can find public RTSP streams online or create one using a tool like rtsp-simple-server.

Start the Stream: Open the web application, paste the RTSP URL into the input field, and click "Play Stream".

Watch the Livestream: The video will appear in the player. Use the standard controls for play, pause, and volume.

Manage Overlays:

Add: Click "Add Text" or "Add Logo" to create a new overlay on the video.

Select: Click on an overlay to select it. A border will indicate it's selected.

Move: Click and drag the body of a selected overlay to move it.

Resize: Click and drag the small square in the bottom-right corner of a selected overlay to resize it.

Edit: Once an overlay is selected, its properties (content, font size, color) will appear in the right-hand control panel. Modify them as needed.

Delete: Select an overlay and click the "Delete Selected Overlay" button.

2. API Documentation
The backend exposes a RESTful API for managing the stream and overlay settings.

Base URL: http://localhost:5000

Stream Endpoint

POST /stream

Starts the RTSP to HLS conversion process on the server.

Request Body:

{
  "rtsp_url": "rtsp://your.stream.url/live"
}

Success Response (200 OK):
Returns the URL for the HLS playlist file (.m3u8) that can be used in a video player.

{
  "message": "Stream started",
  "hls_url": "[http://127.0.0.1:5000/static/stream/stream.m3u8](http://127.0.0.1:5000/static/stream/stream.m3u8)"
}

Error Response (400 Bad Request):
If the rtsp_url is not provided.

{
  "error": "rtsp_url is required"
}

Overlays Endpoints

GET /overlays

Retrieves a list of all saved overlay configurations.

Success Response (200 OK):
Returns an array of overlay objects.

[
  {
    "_id": "634d9a1b1a0d3b1e3e8c7c7a",
    "type": "text",
    "content": "Live Coverage",
    "x": 100,
    "y": 50,
    "width": 250,
    "height": 40,
    "fontSize": 30,
    "color": "#FF0000"
  }
]

POST /overlays

Creates a new overlay configuration.

Request Body:
An overlay object.

{
  "type": "logo",
  "content": "[https://path.to/your/logo.png](https://path.to/your/logo.png)",
  "x": 500,
  "y": 380,
  "width": 120,
  "height": 45,
  "fontSize": 12,
  "color": "#FFFFFF"
}

Success Response (201 Created):
Returns the newly created overlay object, including its unique _id.

PUT /overlays/:overlay_id

Updates an existing overlay configuration by its ID.

URL Parameter:

overlay_id: The unique ID of the overlay to update.

Request Body:
An object containing the fields to be updated.

{
  "x": 110,
  "y": 55,
  "content": "Updated Text"
}

Success Response (200 OK):
Returns the full, updated overlay object.

Error Response (404 Not Found):
If an overlay with the given ID does not exist.

DELETE /overlays/:overlay_id

Deletes an overlay configuration by its ID.

URL Parameter:

overlay_id: The unique ID of the overlay to delete.

Success Response (200 OK):

{
  "message": "Overlay deleted successfully"
}

Error Response (404 Not Found):
If an overlay with the given ID does not exist.

ith the given ID does not exist.
