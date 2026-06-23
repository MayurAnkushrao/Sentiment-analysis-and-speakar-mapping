import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class VideoService {
  private baseUrl = 'http://localhost:8080/api/videos';

  constructor(private http: HttpClient) {}

  // 1. Fetch all videos for the Home page grid [New function]
  getAllVideos(): Observable<any[]> {
    return this.http.get<any[]>(this.baseUrl);
  }

  // 2. Upload video file to PC storage
  uploadVideo(file: File): Observable<any> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post(`${this.baseUrl}/upload`, formData);
  }

  // 3. Trigger AI Analysis (Speaker Mapping + Sentiment)
  analyzeVideo(videoId: number): Observable<string> {
    return this.http.post(
      `${this.baseUrl}/${videoId}/analyze`,
      {},
      { responseType: 'text' },
    );
  }

  // 4. Get synchronized captions for the player
  getCaptions(videoId: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/${videoId}/captions`);
  }

  deleteVideo(videoId: number) {
    return this.http.delete(`http://localhost:8080/api/videos/${videoId}`);
  }
}
