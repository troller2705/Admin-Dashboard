import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-auth-callback',
  imports: [CommonModule],
  templateUrl: './auth-callback.component.html',
  styleUrls: ['./auth-callback.component.css']
})
export class AuthCallbackComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  ngOnInit() {
    // 1. Grab the token from the URL query params
    const token = this.route.snapshot.queryParamMap.get('token');

    if (token) {
      // 2. Save it to LocalStorage (The Interceptor looks for 'auth_token')
      localStorage.setItem('auth_token', token);

      // 3. Success! Go to Dashboard
      this.router.navigate(['/dashboard']);
    } else {
      // 4. Failure? Go back to Login
      console.error('No token found in callback URL');
      this.router.navigate(['/login']);
    }
  }
}
