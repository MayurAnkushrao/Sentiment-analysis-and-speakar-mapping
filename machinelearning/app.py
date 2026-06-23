import os
import pickle
import librosa
import numpy as np
from flask import Flask, request, jsonify
from flask_cors import CORS
from sklearn.cluster import KMeans
from sklearn.preprocessing import StandardScaler
from faster_whisper import WhisperModel
from moviepy import VideoFileClip 
from werkzeug.utils import secure_filename
from collections import Counter
import time

app = Flask(__name__)
CORS(app)

UPLOAD_FOLDER = 'uploads'
os.makedirs(UPLOAD_FOLDER, exist_ok=True)
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER

# 🔴 FIX 1: Aligned explicitly to your exact absolute disk directory path

# 1. This finds the EXACT folder where your main.py file is sitting
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

# 2. This tells Python: "Look inside my current folder for model.pkl"
MODEL_PATH = os.path.join(BASE_DIR, "model.pkl")
VEC_PATH = os.path.join(BASE_DIR, "vectorizer.pkl")

print("🚀 Initializing Moctale AI Engine...")

# Declare global hooks explicitly so endpoints can tap into them safely
sentiment_model = None
vectorizer = None
stt_model = None

try:
    # Verify file structures are physically readable before reading binary blocks
    if not os.path.exists(MODEL_PATH):
        raise FileNotFoundError(f"Missing model binary at target destination: {MODEL_PATH}")
    if not os.path.exists(VEC_PATH):
        raise FileNotFoundError(f"Missing vectorizer binary at target destination: {VEC_PATH}")

    with open(MODEL_PATH, "rb") as f:
        sentiment_model = pickle.load(f)
    with open(VEC_PATH, "rb") as f:
        vectorizer = pickle.load(f)
    
    # Change compute_type to "float32" for absolute CPU calculation safety
    stt_model = WhisperModel("tiny", device="cpu", compute_type="float32")
    print("✅ System Ready! Both models and STT pipelines loaded successfully.")

except Exception as e:
    print("\n❌ CRITICAL CRASH DURING INITIALIZATION PIPELINE ❌")
    print(f"Error Details: {e}")
    print("Stopping application boot to prevent endpoint NameErrors.\n")
    # Hard exit the system process. If models are missing, running endpoints is useless.
    import sys
    sys.exit(1)

def extract_audio(video_path):
    """Extracts 16kHz mono audio for processing"""
    audio_output = video_path.rsplit('.', 1)[0] + ".wav"
    try:
        if os.path.exists(audio_output):
            os.remove(audio_output)
            
        with VideoFileClip(video_path) as video:
            video.audio.write_audiofile(audio_output, fps=16000, logger=None)
            
        # Give the OS a tiny 500ms breather window to unlock the file handle
        time.sleep(0.5) 
        return audio_output
    except Exception as e:
        print(f"Audio Extraction Crash: {e}")
        return None

def get_consensus_labels(features):
    if len(features) < 1: 
        return []
    if len(features) == 1: 
        return [0]
    
    scaled_feats = StandardScaler().fit_transform(features)
    seeds = [1, 42, 100]
    results = []
    
    n_clusters = 2 if len(features) >= 2 else 1
    
    km_ref = KMeans(n_clusters=n_clusters, random_state=seeds[0], n_init=10).fit(scaled_feats)
    ref_labels = km_ref.labels_
    results.append(ref_labels)
    
    for s in seeds[1:]:
        labels = KMeans(n_clusters=n_clusters, random_state=s, n_init=10).fit_predict(scaled_feats)
        if n_clusters == 2 and np.sum(labels == ref_labels) < np.sum((1 - labels) == ref_labels):
            results.append(1 - labels)
        else:
            results.append(labels)
            
    return [Counter([run[i] for run in results]).most_common(1)[0][0] for i in range(len(features))]

@app.route('/test-sentiment', methods=['POST'])
def test_sentiment():
    """Direct text-based sentiment analysis testing endpoint for Postman"""
    try:
        data = request.get_json()
        if not data or 'text' not in data:
            return jsonify({"error": "Missing 'text' field in JSON body"}), 400
        
        text_input = data['text']
        
        # Transform using your loaded vectorizer
        vec = vectorizer.transform([text_input])
        
        # Predict probability using your loaded sentiment model
        try:
            probs = sentiment_model.predict_proba(vec)[0]
            pos_score = probs[1] 
        except:
            pos_score = 1.0 if sentiment_model.predict(vec)[0] == 1 else 0.0

        # Apply your exact platform threshold rules
        if 0.35 <= pos_score <= 0.65:
            sentiment_label = "Neutral"
        elif pos_score > 0.65:
            sentiment_label = "Positive"
        else:
            sentiment_label = "Negative"

        return jsonify({
            "input_text": text_input,
            "sentiment": sentiment_label,
            "confidence_score": round(pos_score, 2)
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/upload', methods=['POST']) 
def process_video():
    try:
        file = request.files['file']
        filename = secure_filename(file.filename)
        video_path = os.path.join(app.config['UPLOAD_FOLDER'], filename)
        file.save(video_path)

        audio_path = extract_audio(video_path)
        if not audio_path or not os.path.exists(audio_path):
            return jsonify({"error": "Audio extraction file could not be created or locked."}), 500
        
        segments, _ = stt_model.transcribe(audio_path)
        segments = list(segments)

        if len(segments) == 0:
            return jsonify([])

        y, sr = librosa.load(audio_path, sr=16000)
        features, valid_segs = [], []
        
        for seg in segments:
            start, end = int(seg.start * sr), int(seg.end * sr)
            if end > start:
                chunk = y[start:end]
                mfcc = librosa.feature.mfcc(y=chunk, sr=sr, n_mfcc=20)
                features.append(np.hstack([np.mean(mfcc.T, axis=0), np.std(mfcc.T, axis=0)]))
                valid_segs.append(seg)

        speaker_labels = get_consensus_labels(features)

        final_results = []
        for i, seg in enumerate(valid_segs):
            vec = vectorizer.transform([seg.text])
            
            try:
                probs = sentiment_model.predict_proba(vec)[0]
                pos_score = probs[1] 
            except:
                pos_score = 1.0 if sentiment_model.predict(vec)[0] == 1 else 0.0

            if 0.35 <= pos_score <= 0.65:
                sentiment_label = "Neutral"
            elif pos_score > 0.65:
                sentiment_label = "Positive"
            else:
                sentiment_label = "Negative"

            final_results.append({
                "start": round(seg.start, 2),
                "speaker": f"Speaker {speaker_labels[i]}" if i < len(speaker_labels) else "Speaker 0",
                "text": seg.text.strip(),
                "sentiment": sentiment_label,
                "confidence": round(pos_score, 2)
            })

        return jsonify(final_results)

    except Exception as e:
        print(f"🔴 AI Core Pipeline Error Traceback: {e}")
        return jsonify({"error": str(e)}), 500

if __name__ == "__main__":
    app.run(port=5000, threaded=True)