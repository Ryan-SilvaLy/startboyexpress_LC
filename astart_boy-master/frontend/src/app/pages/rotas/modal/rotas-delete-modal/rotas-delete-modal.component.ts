import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Rota } from '../../../../models/rota.model';
import { SnackbarService } from '../../../../shared/utils/snackbar.service';

@Component({
  selector: 'app-rotas-delete-modal',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './rotas-delete-modal.component.html',
})

export class RotasDeleteModalComponent {
  @Input() rota: Rota | null = null;
  @Output() close = new EventEmitter<void>();
  @Output() confirm = new EventEmitter<number>();

    constructor(
      private snackbar: SnackbarService
    ) {}
  
  fechar() {
    this.close.emit();
  }

  confirmarDelete() {
    if (this.rota?.id) this.confirm.emit(this.rota.id);
  }
}
