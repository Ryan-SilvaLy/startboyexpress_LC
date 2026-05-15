import { Component } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { NavbarComponent } from './components/navbar/navbar.component';
import { filter } from 'rxjs';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { SnackbarComponent } from './components/snackbar/snackbar.component';


@Component({
  selector: 'app-root',
  imports: [NavbarComponent, RouterOutlet, CommonModule, HttpClientModule, SnackbarComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent {
  showNavbar = true;


    constructor(private router: Router) {
    router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: any) => {
        const noNavbarRoutes = ['/login'];  // rotas onde NÃO mostrar navbar
        this.showNavbar = !noNavbarRoutes.includes(event.urlAfterRedirects);
      });
  }

  title = 'frontend';
}
