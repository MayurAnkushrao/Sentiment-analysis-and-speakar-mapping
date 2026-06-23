import {
  Component,
  OnInit,
  ViewChild,
  ElementRef,
  AfterViewInit,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { VideoService } from '../../services/video.service';

@Component({
  selector: 'app-watch',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './watch.component.html',
  styleUrls: ['./watch.component.css'],
})
export class WatchComponent implements OnInit, AfterViewInit {
  @ViewChild('player') playerRef!: ElementRef<HTMLVideoElement>;
  @ViewChild('videoContainer') videoContainerRef!: ElementRef<HTMLDivElement>;
  @ViewChild('sentimentCanvas') canvasRef!: ElementRef<HTMLCanvasElement>;

  videoId!: number;
  videoUrl: string = '';
  captions: any[] = [];
  activeCaption: any = null;
  sideVideos: any[] = [];

  videoDuration: number = 0;
  speakerTracks: any[] = [];
  uniqueSpeakers: string[] = [];

  isFullscreen: boolean = false;

  // NEW: Controls the visibility of the "Watch More" popup
  showWatchMoreOverlay: boolean = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private videoService: VideoService,
  ) {}

  ngOnInit() {
    this.route.params.subscribe((params) => {
      this.videoId = +params['videoId'];
      if (this.videoId) {
        this.initializePlayer();
      }
    });
    this.loadSidebarFeed();

    document.addEventListener('fullscreenchange', () => {
      this.isFullscreen = !!document.fullscreenElement;
      setTimeout(() => this.drawSentimentGraph(), 100);
    });
  }

  ngAfterViewInit() {
    window.addEventListener('resize', () => this.drawSentimentGraph());
  }

  private initializePlayer() {
    this.videoUrl = `http://localhost:8080/api/videos/${this.videoId}/stream`;
    this.activeCaption = null;
    this.speakerTracks = [];
    this.showWatchMoreOverlay = false; // Reset overlay on load
    this.loadCaptions();
  }

  loadCaptions() {
    this.videoService.getCaptions(this.videoId).subscribe((res) => {
      this.captions = res;
      this.waitForVideoMetadata();
    });
  }

  loadSidebarFeed() {
    this.videoService.getAllVideos().subscribe((res) => {
      this.sideVideos = res;
    });
  }

  onTimeUpdate(event: any) {
    const currentTime = event.target.currentTime;
    this.activeCaption = this.captions.find((seg, index) => {
      const nextSeg = this.captions[index + 1];
      return (
        currentTime >= seg.startTime &&
        (!nextSeg || currentTime < nextSeg.startTime)
      );
    });
  }

  onGenerateReport() {
    const reportUrl = `http://localhost:8080/api/videos/${this.videoId}/report`;
    window.open(reportUrl, '_blank');
  }

  seekTo(time: number) {
    if (this.playerRef && this.playerRef.nativeElement) {
      this.playerRef.nativeElement.currentTime = time;
      this.playerRef.nativeElement.play();
    }
  }

  toggleFullScreen() {
    if (!document.fullscreenElement) {
      this.videoContainerRef.nativeElement
        .requestFullscreen()
        .catch((err) => console.error(err));
    } else {
      document.exitFullscreen();
    }
  }

  // NEW: Toggles the Watch More Popup
  toggleWatchMore() {
    this.showWatchMoreOverlay = !this.showWatchMoreOverlay;
    // Pause video when overlay opens
    if (this.playerRef && this.playerRef.nativeElement) {
      if (this.showWatchMoreOverlay) {
        this.playerRef.nativeElement.pause();
      } else {
        this.playerRef.nativeElement.play();
      }
    }
  }

  navigateToVideo(id: number) {
    if (document.fullscreenElement) {
      document.exitFullscreen();
    }
    this.showWatchMoreOverlay = false;
    this.router.navigate(['/watch', id]);
  }

  private waitForVideoMetadata() {
    if (this.playerRef && this.playerRef.nativeElement) {
      const videoElement = this.playerRef.nativeElement;
      if (videoElement.readyState >= 1) {
        this.videoDuration = videoElement.duration;
        this.buildTimelineGraph();
        this.drawSentimentGraph();
      } else {
        videoElement.onloadedmetadata = () => {
          this.videoDuration = videoElement.duration;
          this.buildTimelineGraph();
          this.drawSentimentGraph();
        };
      }
    }
  }

  private buildTimelineGraph() {
    if (!this.captions || this.captions.length === 0 || !this.videoDuration)
      return;
    const speakersSet = new Set(this.captions.map((c) => c.speaker));
    this.uniqueSpeakers = Array.from(speakersSet).sort();

    this.speakerTracks = this.uniqueSpeakers.map((speakerName) => {
      const speakerCaptions = this.captions.filter(
        (c) => c.speaker === speakerName,
      );
      const blocks = speakerCaptions.map((seg) => {
        const nextSeg = this.captions.find((c) => c.startTime > seg.startTime);
        let endTime = nextSeg
          ? Math.min(nextSeg.startTime, seg.startTime + 5)
          : seg.startTime + 3;
        const duration = endTime - seg.startTime;
        return {
          ...seg,
          left: (seg.startTime / this.videoDuration) * 100 + '%',
          width: (duration / this.videoDuration) * 100 + '%',
        };
      });
      return { speaker: speakerName, blocks: blocks };
    });
  }

  private drawSentimentGraph() {
    if (
      !this.canvasRef ||
      !this.captions ||
      this.captions.length === 0 ||
      !this.videoDuration
    )
      return;

    const canvas = this.canvasRef.nativeElement;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = canvas.parentElement?.clientWidth || 800;
    canvas.height = 60;

    const width = canvas.width;
    const height = canvas.height;

    ctx.clearRect(0, 0, width, height);
    const points: { x: number; y: number }[] = [];
    points.push({ x: 0, y: height });

    this.captions.forEach((cap) => {
      const x = (cap.startTime / this.videoDuration) * width;
      let normalizedSentiment = cap.confidence;
      if (normalizedSentiment > 1) normalizedSentiment = 1;
      if (normalizedSentiment < 0) normalizedSentiment = 0;
      const y = height - normalizedSentiment * height;
      points.push({ x, y });
    });
    points.push({ x: width, y: height });

    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);

    for (let i = 0; i < points.length - 1; i++) {
      const x_mid = (points[i].x + points[i + 1].x) / 2;
      const y_mid = (points[i].y + points[i + 1].y) / 2;
      const cp_x1 = (x_mid + points[i].x) / 2;
      const cp_x2 = (x_mid + points[i + 1].x) / 2;
      ctx.quadraticCurveTo(cp_x1, points[i].y, x_mid, y_mid);
      ctx.quadraticCurveTo(
        cp_x2,
        points[i + 1].y,
        points[i + 1].x,
        points[i + 1].y,
      );
    }

    // ================= NEW: WHITE / GREY TINT COLORS =================
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)'; // Smooth light grey/white line
    ctx.stroke();

    ctx.lineTo(width, height);
    ctx.lineTo(0, height);
    ctx.closePath();

    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, 'rgba(255, 255, 255, 0.25)'); // Transparent white shade
    gradient.addColorStop(1, 'rgba(255, 255, 255, 0.0)'); // Fades to nothing

    ctx.fillStyle = gradient;
    ctx.fill();
  }

  onCanvasClick(event: MouseEvent) {
    if (!this.canvasRef || !this.videoDuration) return;
    const canvas = this.canvasRef.nativeElement;
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const percentage = x / canvas.width;
    const targetTime = percentage * this.videoDuration;
    this.seekTo(targetTime);
  }

  formatTime(seconds: number): string {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }

  deleteSession(event: Event, id: number) {
    event.stopPropagation();
    if (confirm('Permanently delete this session?')) {
      this.videoService.deleteVideo(id).subscribe(() => {
        this.sideVideos = this.sideVideos.filter((v) => v.id !== id);
        if (this.videoId === id) this.router.navigate(['/home']);
      });
    }
  }
}
