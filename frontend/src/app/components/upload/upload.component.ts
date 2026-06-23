import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { VideoService } from '../../services/video.service';

@Component({
  selector: 'app-upload',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './upload.component.html',
  styleUrls: ['./upload.component.css'],
})
export class UploadComponent {
  selectedFile: File | null = null;
  videoId: number | null = null;
  isDragOver = false;

  // Pipeline tracking states: 'idle' | 'uploading' | 'analyzing'
  currentStep: 'idle' | 'uploading' | 'analyzing' = 'idle';
  statusMessage = '';
  errorMessage = '';

  constructor(
    private videoService: VideoService,
    private router: Router,
  ) {}

  // Handles standard file collection via the click browsing path
  onFileSelected(event: any): void {
    const files = event.target.files;
    if (files && files.length > 0) {
      this.selectedFile = files[0];
      this.clearMessages();
    }
  }

  // Activates container style states when files move across the element border
  onDragOver(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragOver = true;
  }

  onDragLeave(): void {
    this.isDragOver = false;
  }

  // Extracts binary file objects dropped onto the desk target
  onFileDrop(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragOver = false;

    const files = event.dataTransfer?.files;
    if (files && files.length > 0) {
      const file = files[0];
      // Verify file is a video segment before attachment
      if (file.type.startsWith('video/') || file.name.endsWith('.mp4')) {
        this.selectedFile = file;
        this.clearMessages();
      } else {
        this.errorMessage =
          '❌ Unsupported format. Please drop a valid video file.';
      }
    }
  }

  clearMessages(): void {
    this.statusMessage = '';
    this.errorMessage = '';
  }

  // ================= PIPELINE ORCHESTRATION SUBSCRIPTIONS =================
  startUploadAndAnalysisPipeline(): void {
    if (!this.selectedFile) return;
    this.clearMessages();

    // Stage 1: File Transfer initialization
    this.currentStep = 'uploading';
    this.statusMessage =
      'Uploading multimedia data packets to database target storage...';

    this.videoService.uploadVideo(this.selectedFile).subscribe({
      next: (res) => {
        this.videoId = res.videoId;

        // Stage 2: Trigger local AI computation modeling sequence
        this.currentStep = 'analyzing';
        this.statusMessage =
          'Diarization pipeline active. Mapping speakers & timeline sentiment...';
        this.analyze();
      },
      error: (err) => {
        this.currentStep = 'idle';
        this.errorMessage =
          '❌ Storage transfer fault. Server failed to process media stream file upload.';
        console.error('Upload phase malfunction details:', err);
      },
    });
  }

  private analyze(): void {
    if (!this.videoId) return;

    this.videoService.analyzeVideo(this.videoId).subscribe({
      next: (res) => {
        this.statusMessage =
          '✅ Analysis complete! Preparing workspace dashboard...';

        // Redirect user back home automatically after 1.5 seconds to see their fresh project track card
        setTimeout(() => {
          this.router.navigate(['/home']);
        }, 1500);
      },
      error: (err) => {
        this.currentStep = 'idle';
        this.statusMessage = '';
        this.errorMessage =
          '❌ Python computation failure. Video analysis process timed out or crashed.';
        console.error('Analysis phase engine execution error logs:', err);
      },
    });
  }
}
