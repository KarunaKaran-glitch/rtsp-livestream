import os
import signal
import subprocess
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from pymongo import MongoClient
from bson import ObjectId
from dotenv import load_dotenv

load_dotenv()

MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017/")
DB_NAME = os.getenv("DB_NAME", "livestream_db")

# --- Flask App Initialization ---
app = Flask(__name__, static_folder="static")
CORS(app)  # Allow cross-origin requests for development

# --- Database Connection ---
try:
    client = MongoClient(MONGO_URI)
    db = client[DB_NAME]
    overlays_collection = db["overlays"]
    # Verify connection
    client.server_info()
    print("Successfully connected to MongoDB.")
except Exception as e:
    print(f"Error connecting to MongoDB: {e}")
    exit()


# --- FFmpeg Process Management ---
# Global variable to hold the FFmpeg process
ffmpeg_process = None


def start_ffmpeg_stream(rtsp_url):
    """
    Starts an FFmpeg process to convert RTSP to HLS.
    Kills any existing FFmpeg process before starting a new one.
    """
    global ffmpeg_process
    if ffmpeg_process:
        print("Stopping existing FFmpeg process...")
        # Use os.killpg to terminate the entire process group
        os.killpg(os.getpgid(ffmpeg_process.pid), signal.SIGTERM)
        ffmpeg_process.wait()
        print("Existing FFmpeg process stopped.")

    # Ensure the static/stream directory exists
    stream_output_dir = os.path.join(app.static_folder, "stream")
    os.makedirs(stream_output_dir, exist_ok=True)

    # Path for the HLS playlist
    hls_playlist = os.path.join(stream_output_dir, "stream.m3u8")

    # FFmpeg command
    # -i: input URL
    # -c:v copy: copy video codec without re-encoding (efficient)
    # -c:a aac: encode audio to AAC (widely compatible)
    # -f hls: output format is HLS
    # -hls_time 2: segment duration of 2 seconds
    # -hls_list_size 5: keep 5 segments in the playlist
    # -hls_flags delete_segments: delete old segments
    command = [
        "ffmpeg",
        "-i",
        rtsp_url,
        "-c:v",
        "copy",
        "-c:a",
        "aac",
        "-f",
        "hls",
        "-hls_time",
        "2",
        "-hls_list_size",
        "5",
        "-hls_flags",
        "delete_segments",
        hls_playlist,
    ]

    print(f"Starting FFmpeg with command: {' '.join(command)}")
    # Start the process in a new process group to manage its lifecycle
    ffmpeg_process = subprocess.Popen(
        command, stdout=subprocess.PIPE, stderr=subprocess.PIPE, preexec_fn=os.setsid
    )
    print(f"FFmpeg process started with PID: {ffmpeg_process.pid}")

    # NOTE: In a real app, you'd want to monitor ffmpeg_process.stderr for errors.


# --- API Endpoints ---

@app.route("/stream", methods=["POST"])
def handle_stream():
    """
    Starts the RTSP to HLS conversion.
    Expects JSON: { "rtsp_url": "..." }
    """
    data = request.get_json()
    rtsp_url = data.get("rtsp_url")

    if not rtsp_url:
        return jsonify({"error": "rtsp_url is required"}), 400

    try:
        start_ffmpeg_stream(rtsp_url)
        # Give FFmpeg a moment to generate the playlist file
        import time

        # from dotenv import load_dotenv
        time.sleep(2)

        # The stream URL the frontend will use
        stream_url = f"{request.host_url}static/stream/stream.m3u8"
        return jsonify({"message": "Stream started", "hls_url": stream_url}), 200
    except Exception as e:
        return jsonify({"error": f"Failed to start stream: {str(e)}"}), 500


@app.route("/static/stream/<path:filename>")
def stream_files(filename):
    """Serves the HLS files (.m3u8 and .ts segments)."""
    return send_from_directory(os.path.join(app.static_folder, "stream"), filename)


# --- CRUD API for Overlays ---


def serialize_doc(doc):
    """Converts a MongoDB doc to a JSON-serializable format."""
    doc["_id"] = str(doc["_id"])
    return doc


@app.route("/overlays", methods=["POST"])
def create_overlay():
    """Creates a new overlay."""
    data = request.get_json()
    if not data:
        return jsonify({"error": "Invalid data"}), 400

    # Basic validation
    required_fields = [
        "type",
        "content",
        "x",
        "y",
        "width",
        "height",
        "fontSize",
        "color",
    ]
    if not all(field in data for field in required_fields):
        return jsonify({"error": "Missing required fields"}), 400

    result = overlays_collection.insert_one(data)
    new_overlay = overlays_collection.find_one({"_id": result.inserted_id})
    return jsonify(serialize_doc(new_overlay)), 201


@app.route("/overlays", methods=["GET"])
def get_overlays():
    """Retrieves all overlays."""
    overlays = [serialize_doc(doc) for doc in overlays_collection.find()]
    return jsonify(overlays), 200


@app.route("/overlays/<overlay_id>", methods=["PUT"])
def update_overlay(overlay_id):
    """Updates an existing overlay."""
    data = request.get_json()
    if not data:
        return jsonify({"error": "Invalid data"}), 400

    result = overlays_collection.update_one(
        {"_id": ObjectId(overlay_id)}, {"$set": data}
    )

    if result.matched_count == 0:
        return jsonify({"error": "Overlay not found"}), 404

    updated_overlay = overlays_collection.find_one({"_id": ObjectId(overlay_id)})
    return jsonify(serialize_doc(updated_overlay)), 200


@app.route("/overlays/<overlay_id>", methods=["DELETE"])
def delete_overlay(overlay_id):
    """Deletes an overlay."""
    result = overlays_collection.delete_one({"_id": ObjectId(overlay_id)})

    if result.deleted_count == 0:
        return jsonify({"error": "Overlay not found"}), 404

    return jsonify({"message": "Overlay deleted successfully"}), 200


# --- Main Execution ---
if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
