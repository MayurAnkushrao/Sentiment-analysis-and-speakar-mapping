// src/app/app.component.ts
import { Component } from '@angular/core';
import { RouterOutlet, RouterLink } from '@angular/router'; // Keep these

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, ], // Remove UploadComponent and VideoPlayerComponent
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css'],
})
export class AppComponent {
  title = 'youtube-clone-ui';
}
