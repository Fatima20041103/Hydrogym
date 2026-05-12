import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ApiService } from '../services/api';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: './register.css'
})
export class RegisterComponent {
  form = { username: '', email: '', password: '', weight: '', height: '', goal: 'muscle_gain' };
  error = '';

  constructor(private api: ApiService, private router: Router) {}

  handleRegister() {
    const { username, email, password, weight, height } = this.form;
    if (!username || !email || !password || !weight || !height) { this.error = 'Please fill in all fields'; return; }
    this.api.post('/api/auth/register', this.form).subscribe({
      next: (res: any) => {
        localStorage.setItem('token', res.token);
        localStorage.setItem('username', res.username);
        this.router.navigate(['/dashboard']);
      },
      error: (err: any) => { this.error = err.error?.message || 'Registration problem!'; }
    });
  }
}
