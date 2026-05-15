import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.scss']
})
export class NavbarComponent {

  open = false;

  menuItems = [
    { label: 'Clientes', icon: 'fa-user', route: '/clientes' },
    { label: 'Banco', icon: 'fa-university', route: '/banco' },
    { label: 'Rota', icon: 'fa-map-marked-alt', route: '/rotas' },
    { label: 'Funcionários', icon: 'fa-users', route: '/funcionario' },
    { label: 'Rank', icon: 'fa-trophy', route: '/rank' },
    { label: 'Contas a Pagar', icon: 'fa-money-bill-wave', route: '/contas-a-pagar' },
    { label: 'Recibo', icon: 'fa-file-invoice', route: '/recibos' },
  ];

  toggleMenu(event: Event) {
    event.stopPropagation();
    this.open = !this.open;
  }

  closeMenu() {
    this.open = false;
  }
}
