import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ServicoService } from '../../../../services/servico.service';
import { Servico } from '../../../../models/servico.model';
import { FormattersService } from '../../../../shared/utils/formatters.service';
import { SnackbarService } from '../../../../shared/utils/snackbar.service';

@Component({
  selector: 'app-recibo-edit-modal',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './recibo-edit-modal.component.html',
  styleUrl: './recibo-edit-modal.component.scss'
})
export class ReciboEditModalComponent implements OnInit {

  /**
   * Número do recibo (ex: "REC-000123")
   * Vem do componente pai
   */
@Input() numeroRecibo: string = '';
@Input() servicosDoRecibo: Servico[] = [];


  @Output() fechar = new EventEmitter<void>();
  @Output() servicoRemovido = new EventEmitter<number>();

  carregando = false;
  removendoServicoId?: number;

  constructor(
    private servicoService: ServicoService,
    public formatters: FormattersService,
    private snackbar: SnackbarService
  ) {}

  ngOnInit(): void {
    this.carregarServicosDoRecibo();
  }

  /**
   * Busca todos os serviços e filtra
   * apenas os que pertencem ao recibo atual
   */
  carregarServicosDoRecibo(): void {
    if (!this.numeroRecibo) return;

    this.carregando = true;

    this.servicoService.getServicos().subscribe({
      next: (res) => {
        this.servicosDoRecibo = res.data.filter(servico =>
          servico.numero_recibo === this.numeroRecibo &&
          servico.a_pagar === 'recibo_gerado'
        );
      },
      error: () => {
        this.snackbar.error('Erro ao carregar serviços do recibo');
      },
      complete: () => {
        this.carregando = false;
      }
    });
  }

  /**
   * Remove serviço do recibo
   * (lógica original preservada)
   */
  removerServico(servico: Servico): void {
    if (!servico.id) return;

    this.removendoServicoId = servico.id;

    this.servicoService.removerServicoDoRecibo(servico.id)
      .subscribe({
        next: () => {
          this.snackbar.success('Serviço removido do recibo');

          // Remove visualmente sem nova chamada
          this.servicosDoRecibo = this.servicosDoRecibo
            .filter(s => s.id !== servico.id);

          this.servicoRemovido.emit(servico.id);
        },
        error: (err) => {
          this.snackbar.error(
            err?.error?.message || 'Erro ao remover serviço'
          );
        },
        complete: () => {
          this.removendoServicoId = undefined;
        }
      });
  }


// Flag para abrir modal de confirmação
confirmRemoverTodos = false;

// Chamada ao clicar no botão "Remover todos"
removerTodosServicos(): void {
  if (!this.servicosDoRecibo || this.servicosDoRecibo.length === 0) return;

  this.confirmRemoverTodos = true; // abre o modal
}

// Função que executa a remoção depois da confirmação
confirmarRemoverTodos(): void {
  this.confirmRemoverTodos = false;
  this.carregando = true;

  const ids = this.servicosDoRecibo.map(s => s.id).filter((id): id is number => id !== undefined);

  if (ids.length === 0) {
    this.servicosDoRecibo = [];
    this.carregando = false;
    return;
  }

  let removidos = 0;
  ids.forEach(id => {
    this.servicoService.removerServicoDoRecibo(id).subscribe({
      next: () => {
        removidos++;
        this.servicosDoRecibo = this.servicosDoRecibo.filter(s => s.id !== id);
        this.servicoRemovido.emit(id);

        if (removidos === ids.length) {
          this.snackbar.success('Todos os serviços foram removidos do recibo');
          this.carregando = false;
        }
      },
      error: (err) => {
        this.snackbar.error(err?.error?.message || 'Erro ao remover um dos serviços');
        this.carregando = false;
      }
    });
  });
}


  

  fecharModal(): void {
    this.fechar.emit();
  }
}
