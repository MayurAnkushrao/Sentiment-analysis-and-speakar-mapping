# Step 1: Initialize an official Python workspace image
FROM python:3.10-slim

# Step 2: Install system audio-video extraction packages (Needed for moviepy & librosa)
RUN apt-get update && apt-get install -y \
    ffmpeg \
    libsndfile1 \
    && rm -rf /var/lib/apt/lists/*

# Step 3: Set up an internal application directory inside the cloud container
WORKDIR /app

# Step 4: Cache and install Python dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Step 5: Copy your local files (app.py, model.pkl, vectorizer.pkl) into the container
COPY . .

# Step 6: Grant universal read/write permissions for file processing uploads
RUN chmod -R 777 /app

# Step 7: Launch the Flask app using Gunicorn on Hugging Face's default port 7860
CMD ["gunicorn", "--bind", "0.0.0.0:7860", "--workers", "1", "--timeout", "0", "app:app"]