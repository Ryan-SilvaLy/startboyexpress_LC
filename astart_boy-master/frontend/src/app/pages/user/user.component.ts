import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import { UserService } from '../../services/user.service';
import { AuthenticationService } from '../../services/authentication.service';
import { User } from '../../models/user.model';

@Component({
  selector: 'app-user',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './user.component.html',
})
export class UserComponent implements OnInit {

  user!: User;
  form!: FormGroup;
  loading = false;

  constructor(
    private fb: FormBuilder,
    private userService: UserService,
    private authService: AuthenticationService,
    private router: Router
  ) {}

ngOnInit(): void {
  this.form = this.fb.group({
    name: [''],
    email: [''],
    username: [''],
    nivel_permissao: [{ value: '', disabled: true }]
  });

  this.loadMe();
}

loadMe() {
  this.loading = true;

  this.authService.getMe().subscribe({
    next: (user) => {
      this.user = user;
      this.form.patchValue(user);
      this.loading = false;
    },
    error: () => {
      this.loading = false;
      // opcional: redirecionar para login
    }
  });
}

save() {
  if (this.form.invalid || !this.form.dirty) return;

  this.loading = true;

  this.userService.update(this.user.id, this.form.value).subscribe({
    next: (updatedUser) => {
      this.user = updatedUser;
      this.form.patchValue(updatedUser);
      this.form.markAsPristine(); 
      this.loading = false;
    },
    error: () => {
      this.loading = false;
    }
  });
}


  logout() {
    this.authService.logout().subscribe({
      next: () => {
        this.authService.clearToken();
        this.router.navigate(['/login']);
      },
      error: () => {
        this.authService.clearToken();
        this.router.navigate(['/login']);
      }
    });
  }
}
