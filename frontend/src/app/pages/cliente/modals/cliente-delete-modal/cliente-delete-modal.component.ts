import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Cliente } from '../../../../models/cliente.model';
import { SnackbarService } from '../../../../shared/utils/snackbar.service';

@Component({
  selector: 'app-cliente-delete-modal',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './cliente-delete-modal.component.html',
  styleUrl: './cliente-delete-modal.component.scss'
})
export class ClienteDeleteModalComponent {

  constructor (
    private snackbar: SnackbarService
  ) {}

  @Input() cliente!: Cliente;

  @Output() close = new EventEmitter<void>();
  @Output() confirm = new EventEmitter<number>();

  fechar() {
    this.close.emit();

  }

  confirmar() {
    this.confirm.emit(this.cliente.id);
    this.snackbar.success('Cliente deletado com sucesso!');
  }
}
