import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Servico } from '../../../../models/servico.model';

@Component({
  selector: 'app-deletar-servico',
  standalone: true,
  templateUrl: './deletar-servico.component.html',
  styleUrl: './deletar-servico.component.scss'
})
export class DeletarServicoComponent {
  @Input() servico!: Servico;

  @Output() cancelar = new EventEmitter<void>();
  @Output() confirmar = new EventEmitter<number>();

  fechar() {
    this.cancelar.emit();
  }

  confirmarExclusao() {
    this.confirmar.emit(this.servico.id);
  }
}
