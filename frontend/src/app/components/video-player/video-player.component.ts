import {
  Component,
  Input,
  OnInit,
  OnChanges,
  SimpleChanges,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { VideoService } from '../../services/video.service';

@Component({
  selector: 'app-video-player',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './video-player.component.html',
  styleUrls: ['./video-player.component.css'],
})
export class VideoPlayerComponent implements OnInit, OnChanges {
  // @Input allows the WatchComponent to pass the ID from the URL
  @Input() videoId!: number;

  videoUrl: string = '';
  captions: any[] = [];
  activeCaption: any = null;

  constructor(private videoService: VideoService) {}

  ngOnInit() {
    // Initial load if videoId is already present
    if (this.videoId) {
      this.initializePlayer();
    }
  }

  // This hook detects when the videoId changes (e.g., clicking a new video)
  ngOnChanges(changes: SimpleChanges) {
    if (changes['videoId'] && !changes['videoId'].firstChange) {
      this.initializePlayer();
    }
  }

  private initializePlayer() {
    // Update the stream URL for the new video ID
    this.videoUrl = `http://localhost:8080/api/videos/${this.videoId}/stream`;
    this.activeCaption = null; // Clear old captions
    this.loadCaptions();
  }

  loadCaptions() {
    this.videoService.getCaptions(this.videoId).subscribe((res) => {
      this.captions = res; // Fetches segments from MySQL
    });
  }

  // Logic: Tracks captions perfectly even if moving forward/backward
  onTimeUpdate(event: any) {
    const currentTime = event.target.currentTime;

    // Optimized search for the current segment
    this.activeCaption = this.captions.find((seg, index) => {
      const nextSeg = this.captions[index + 1];
      return (
        currentTime >= seg.startTime &&
        (!nextSeg || currentTime < nextSeg.startTime)
      );
    });
  }
}
