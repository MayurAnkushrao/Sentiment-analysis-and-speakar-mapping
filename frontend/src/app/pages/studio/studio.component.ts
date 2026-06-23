// src/app/pages/studio/studio.component.ts
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UploadComponent } from '../../components/upload/upload.component';

@Component({
  selector: 'app-studio',
  standalone: true,
  imports: [CommonModule, UploadComponent],
  template: `<app-upload></app-upload>`, // Use the upload component here
})
export class StudioComponent {}
