import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './landing.component.html',
  styleUrls: ['./landing.component.css'],
})
export class LandingComponent implements OnInit {
  localPosters: string[] = [];

  features = [
    {
      id: 'speaker-mapping',
      title: 'Automated Speaker Mapping',
      subtext:
        'Leverage state-of-the-art diarization pipelines to isolate distinct voices, track speaker transitions, and map dialogue timelines instantly.',
    },
    {
      id: 'sentiment',
      title: 'AI-Driven Sentiment Insights',
      subtext:
        'Analyze conversation streams to evaluate emotional intervals—tracking positive, neutral, and negative sentiment changes across video segments.',
    },
    {
      id: 'reports',
      title: 'Structured Report Generation',
      subtext:
        'Export deep analytics instantly. Compile speaker identifiers, explicit timeline logs, and confidence marks directly into production-ready CSV files.',
    },
    {
      id: 'streaming',
      title: 'Interactive Playback Orchestration',
      subtext:
        'Review results through a high-performance streaming engine featuring synchronized caption trackers and real-time visualization graphs.',
    },
  ];

  // Updated with your actual 4 developers and correct mapping initials
  founders = [
    {
      name: 'Mayur Ankushrao',
      role: 'Backend Developer',
      stats: 'Core Platform Engineering',
      avatarText: 'MA',
    },
    {
      name: 'Sanket Pawar',
      role: 'AI Developer',
      stats: 'Models & Diarization Pipelines',
      avatarText: 'SP',
    },
    {
      name: 'Vishal Mule',
      role: 'Frontend Developer',
      stats: 'UI/UX Architecture Systems',
      avatarText: 'VM',
    },
    {
      name: 'Aniket Markad',
      role: 'Systems Architect',
      stats: 'Cloud Infrastructure & Scaling',
      avatarText: 'AM',
    },
  ];

  async ngOnInit(): Promise<void> {
    try {
      const response = await fetch('/posters.json');
      const fileNames: string[] = await response.json();
      if (fileNames && fileNames.length > 0) {
        this.localPosters = fileNames.map((name) => `/posters/${name}`);
      }
    } catch (e) {
      this.localPosters = [
        'https://image.tmdb.org/t/p/w500/8S6S96m0tD1q6p6Xpntppntp.jpg',
        'https://image.tmdb.org/t/p/w500/r7D9Yn1Y4C9Kfun9pS699pntp.jpg',
        'https://image.tmdb.org/t/p/w500/bvrpT9pS699pntpS699.jpg',
        'https://image.tmdb.org/t/p/w500/v9Yn1Y4C9Kfun9pS699pntp.jpg',
        'https://image.tmdb.org/t/p/w500/q6Yn1Y4C9Kfun9pS699pntp.jpg',
      ];
    }
  }

  getPoster(index: number): string {
    if (this.localPosters.length === 0) return '';
    return this.localPosters[index % this.localPosters.length];
  }
}
