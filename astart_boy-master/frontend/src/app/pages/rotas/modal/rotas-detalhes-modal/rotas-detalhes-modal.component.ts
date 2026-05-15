import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Rota } from '../../../../models/rota.model';
import { Servico } from '../../../../models/servico.model';
import { ServicoService } from '../../../../services/servico.service';
import { SnackbarService } from '../../../../shared/utils/snackbar.service';

@Component({
  selector: 'app-rotas-detalhes-modal',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './rotas-detalhes-modal.component.html',
  styleUrls: ['./rotas-detalhes-modal.component.scss']
})
export class RotasDetalhesModalComponent {

  

  private _rota: Rota | null = null;

  @Input() set rota(value: Rota | null) {
    this._rota = value;

    if (value?.servicos?.length) {
      this.servicoSelecionado = value.servicos[0];
    } else {
      this.servicoSelecionado = null;
    }
  }

  get rota(): Rota | null {
    return this._rota;
  }

  @Output() close = new EventEmitter<void>();
  @Output() editarRota = new EventEmitter<Rota>();

  servicoSelecionado: Servico | null = null;

  fechar(): void {
    this.close.emit();
  }

  abrirEditar(): void {
    if (this.rota) {
      this.editarRota.emit(this.rota);
    }
  }

  formatarValor(valor?: number | null): string {
    if (valor == null || isNaN(Number(valor))) {
      return '0,00';
    }
    return Number(valor).toFixed(2).replace('.', ',');
  }



}
