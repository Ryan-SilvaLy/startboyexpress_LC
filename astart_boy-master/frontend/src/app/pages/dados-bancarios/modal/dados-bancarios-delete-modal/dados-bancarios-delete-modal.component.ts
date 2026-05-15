import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DadosBancarios } from '../../../../models/dados-bancarios.model';

@Component({
  selector: 'app-dados-bancarios-delete-modal',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dados-bancarios-delete-modal.component.html',
  styleUrl: './dados-bancarios-delete-modal.component.scss'
})
export class DadosBancariosDeleteModalComponent {

  @Input() dados!: DadosBancarios;

  @Output() close = new EventEmitter<void>();
  @Output() confirmDelete = new EventEmitter<number>();

  fechar() {
    this.close.emit();
  }

  confirmar() {
    this.confirmDelete.emit(this.dados.id!);
  }
}
