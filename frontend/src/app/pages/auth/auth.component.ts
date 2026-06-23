import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormsModule,
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router'; // 👈 Added Router to imports

@Component({
  selector: 'app-auth',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterLink],
  templateUrl: './auth.component.html',
  styleUrls: ['./auth.component.css'],
})
export class AuthComponent implements OnInit {
  isSignUpMode = false;
  isOtpMode = false;
  showPassword = false;

  serverMessage = '';
  errorMessage = '';

  loginForm: FormGroup;
  signUpForm: FormGroup;
  otpForm: FormGroup;

  private masterPosters: any[] = [];
  column1Posters: any[] = [];
  column2Posters: any[] = [];
  column3Posters: any[] = [];
  column4Posters: any[] = [];
  column5Posters: any[] = [];

  // 👈 Injected 'router' into your constructor parameters here
  constructor(
    private fb: FormBuilder,
    private router: Router,
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
    });

    this.signUpForm = this.fb.group({
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
    });

    this.otpForm = this.fb.group({
      otp: ['', [Validators.required, Validators.pattern('^[0-9]{6}$')]],
    });
  }

  async ngOnInit(): Promise<void> {
    try {
      const response = await fetch('/posters.json');
      const fileNames: string[] = await response.json();

      if (fileNames && fileNames.length > 0) {
        this.masterPosters = fileNames.map((name) => ({
          url: `/posters/${name}`,
        }));
        this.generateUniqueQueueGrid();
      }
    } catch (error) {
      console.error('Could not load automated background poster index:', error);
    }
  }

  private generateUniqueQueueGrid(): void {
    const scrambledPool = this.shuffleArray([...this.masterPosters]);
    this.column1Posters = this.buildSeamlessQueue(scrambledPool, 0);
    this.column2Posters = this.buildSeamlessQueue(scrambledPool, 1);
    this.column3Posters = this.buildSeamlessQueue(scrambledPool, 2);
    this.column4Posters = this.buildSeamlessQueue(scrambledPool, 3);
    this.column5Posters = this.buildSeamlessQueue(scrambledPool, 4);
  }

  private buildSeamlessQueue(pool: any[], offset: number): any[] {
    const queueLength = 4;
    const uniqueQueue = [];
    for (let i = 0; i < queueLength; i++) {
      const targetIndex = (offset + i) % pool.length;
      uniqueQueue.push(pool[targetIndex]);
    }
    return [...uniqueQueue, ...uniqueQueue];
  }

  private shuffleArray(array: any[]): any[] {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
  }

  toggleMode(signUp: boolean) {
    this.isSignUpMode = signUp;
    this.isOtpMode = false;
    this.clearMessages();
  }

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  clearMessages() {
    this.serverMessage = '';
    this.errorMessage = '';
  }

  async onSubmit() {
    this.clearMessages();

    // ---------------- METHOD FLOW: LOGIN ----------------
    if (!this.isSignUpMode) {
      if (this.loginForm.invalid) return;
      try {
        const res = await fetch('http://localhost:8080/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(this.loginForm.value),
        });
        const data = await res.text();

        if (res.ok) {
          this.serverMessage = 'Login Successful! Redirecting...';

          // 👈 Redirects to http://localhost:4200/ after a brief 1-second delay for UX visibility
          setTimeout(() => {
            this.router.navigate(['/home']);
          }, 1000);
        } else {
          this.errorMessage = data;
        }
      } catch (err) {
        this.errorMessage = 'Could not establish connection to server.';
      }
    }
    // ---------------- METHOD FLOW: SIGNUP INTENT (TRIGGER EMAIL OTP) ----------------
    else if (this.isSignUpMode && !this.isOtpMode) {
      if (this.signUpForm.invalid) return;
      try {
        const res = await fetch('http://localhost:8080/api/auth/signup', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(this.signUpForm.value),
        });
        const data = await res.text();

        if (res.ok) {
          this.serverMessage = data;
          this.isOtpMode = true;
        } else {
          this.errorMessage = data;
        }
      } catch (err) {
        this.errorMessage = 'Failed to request registration security token.';
      }
    }
  }

  // ---------------- METHOD FLOW: SUBMIT OTP SECURITY PIN ----------------
  async onVerifyOtp() {
    if (this.otpForm.invalid) return;
    this.clearMessages();

    try {
      const payload = {
        email: this.signUpForm.get('email')?.value,
        otp: this.otpForm.get('otp')?.value,
      };

      const res = await fetch('http://localhost:8080/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.text();

      if (res.ok) {
        this.serverMessage = 'Account active and verified! Redirecting...';

        // 👈 Redirects to http://localhost:4200/ straight away upon successful verification
        setTimeout(() => {
          this.router.navigate(['/']);
        }, 1200);
      } else {
        this.errorMessage = data;
      }
    } catch (err) {
      this.errorMessage = 'An error occurred during account confirmation.';
    }
  }
}
