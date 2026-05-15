import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { ServicoService } from '../../services/servico.service';
import { FormattersService } from '../../shared/utils/formatters.service';
import { SnackbarService } from '../../shared/utils/snackbar.service';

import { Recibo, ClienteRecibo } from '../../models/servico.model';

// 🔹 MODAL DE EDIÇÃO DO RECIBO
import { ReciboEditModalComponent } from './modals/recibo-edit-modal/recibo-edit-modal.component';

@Component({
  selector: 'app-recibos',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReciboEditModalComponent
  ],
  templateUrl: './recibos.component.html',
  styleUrl: './recibos.component.scss'
})
export class RecibosComponent implements OnInit {

  // =========================
  // DADOS
  // =========================
  clientes: ClienteRecibo[] = [];
  clientesFiltrados: ClienteRecibo[] = [];

  recibos: Recibo[] = [];
  recibosFiltrados: Recibo[] = [];

  clienteSelecionado?: ClienteRecibo;

  // =========================
  // FILTROS
  // =========================
  filtroNumero = '';
  filtroData = '';
  filtroStatus = 'recibo_gerado';
  filtroClienteNome = '';

  loading = false;

  // =========================
  // PAGAMENTO
  // =========================
  reciboParaConfirmar?: Recibo;
  confirmandoPagamento = false;

  // =========================
  // MODAL GENÉRICO (CANCELAR)
  // =========================
  modalAberto = false;
  modalTipo: 'pagar' | 'cancelar' | null = null;
  reciboSelecionado?: Recibo;
  processando = false;

  // =========================
  // 🟢 MODAL EDIÇÃO RECIBO
  // =========================
  reciboEmEdicao?: Recibo;
  // Modal de edição
modalEditarAberto = false;



  constructor(
    private servicoService: ServicoService,
    public formatters: FormattersService,
    private snackbar: SnackbarService
  ) {}

  ngOnInit(): void {
    this.carregarRecibos();
  }

  // =========================
  // CARREGAR RECIBOS
  // =========================
  carregarRecibos(): void {
    this.loading = true;

    this.servicoService.getRecibos().subscribe({
      next: (res: any) => {
        this.recibos = res.data;

        const clientesMap = new Map<number, ClienteRecibo>();
        this.recibos.forEach(recibo => {
          clientesMap.set(recibo.cliente.id, recibo.cliente);
        });

        this.clientes = Array.from(clientesMap.values());
        this.clientesFiltrados = [...this.clientes];

        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.snackbar.error('Erro ao carregar recibos');
      }
    });
  }

  // =========================
  // CLIENTE
  // =========================
  selecionarCliente(cliente: ClienteRecibo): void {
    if (this.clienteSelecionado?.id === cliente.id) {
      this.limparSelecaoCliente();
      return;
    }

    this.clienteSelecionado = cliente;
    this.filtroNumero = '';
    this.filtroData = '';
    this.filtroStatus = 'recibo_gerado';
    this.reciboParaConfirmar = undefined;

    this.aplicarFiltros();
  }

  limparSelecaoCliente(): void {
    this.clienteSelecionado = undefined;
    this.recibosFiltrados = [];
    this.reciboParaConfirmar = undefined;
    this.filtroNumero = '';
    this.filtroData = '';
    this.filtroStatus = '';
  }

  // =========================
  // FILTROS
  // =========================
  aplicarFiltros(): void {
    if (!this.clienteSelecionado) {
      this.recibosFiltrados = [];
      return;
    }

    this.recibosFiltrados = this.recibos.filter(recibo => {
      const matchCliente =
        recibo.cliente.id === this.clienteSelecionado!.id;

      const matchNumero =
        this.filtroNumero
          ? recibo.numero_recibo.includes(this.filtroNumero)
          : true;

      const matchData =
        this.filtroData
          ? recibo.data_recibo.startsWith(this.filtroData)
          : true;

      const matchStatus =
        this.filtroStatus
          ? recibo.status === this.filtroStatus
          : true;

      return matchCliente && matchNumero && matchData && matchStatus;
    });
  }

  filtrarClientes(): void {
    const termo = this.filtroClienteNome.toLowerCase().trim();

    if (!termo) {
      this.clientesFiltrados = [...this.clientes];
      return;
    }

    this.clientesFiltrados = this.clientes.filter(cliente =>
      cliente.nome.toLowerCase().includes(termo)
    );
  }

  getPendentesPorCliente(clienteId: number): number {
    return this.recibos.filter(
      recibo =>
        recibo.cliente.id === clienteId &&
        recibo.status === 'recibo_gerado'
    ).length;
  }

  // =========================
  // PAGAMENTO
  // =========================
  abrirConfirmacaoPagamento(recibo: Recibo): void {
    this.reciboParaConfirmar = recibo;
  }

  confirmarPagamento(): void {
    if (!this.reciboParaConfirmar) return;

    this.confirmandoPagamento = true;

    this.servicoService
      .pagarRecibo(this.reciboParaConfirmar.numero_recibo)
      .subscribe({
        next: () => {
          this.reciboParaConfirmar!.status = 'pago';

          this.reciboParaConfirmar!.servicos.forEach(s => {
            s.a_pagar = 'pago';
            s.data_pagamento = new Date().toISOString();
          });

          this.fecharModal();
        },
        error: () => {
          this.snackbar.error('Erro ao confirmar pagamento do recibo');
        },
        complete: () => {
          this.confirmandoPagamento = false;
        }
      });
  }

  visualizarPdf(recibo: Recibo): void {
    console.log('[PDF] visualizarPdf chamado', recibo);

    if (!recibo?.numero_recibo) {
      console.warn('[PDF] Recibo inválido ou sem número', recibo);
      return;
    }

    console.log('[PDF] Número do recibo:', recibo.numero_recibo);

    try {
      this.servicoService.visualizarReciboPdf(recibo.numero_recibo);
      console.log('[PDF] Chamada para visualizarReciboPdf disparada');
    } catch (error) {
      console.error('[PDF] Erro ao chamar visualizarReciboPdf', error);
    }
  }

  // =========================
  // CANCELAR RECIBO
  // =========================
  cancelarServico(recibo: Recibo): void {
    if (recibo.status === 'pago') return;
    this.abrirModal('cancelar', recibo);
  }

  abrirModal(tipo: 'pagar' | 'cancelar', recibo: Recibo): void {
    this.modalTipo = tipo;
    this.reciboSelecionado = recibo;
    this.modalAberto = true;
  }

  fecharModal(): void {
    this.modalAberto = false;
    this.modalTipo = null;
    this.reciboSelecionado = undefined;
    this.processando = false;
    this.reciboParaConfirmar = undefined;
  }

  confirmarAcao(): void {
    if (!this.reciboSelecionado || !this.modalTipo) return;

    this.processando = true;

    if (this.modalTipo === 'cancelar') {
      this.servicoService
        .cancelarRecibo(this.reciboSelecionado.numero_recibo)
        .subscribe({
          next: () => {
            this.recibos = this.recibos.filter(
              r => r.numero_recibo !== this.reciboSelecionado!.numero_recibo
            );

            this.aplicarFiltros();

            this.snackbar.success('Recibo cancelado com sucesso');
            this.fecharModal();
          },
          error: (err) => {
            this.snackbar.error(
              err?.error?.message || 'Erro ao cancelar o recibo'
            );
            this.processando = false;
          }
        });
    }
  }

  // =========================
  // 🟢 MODAL EDITAR RECIBO
  // =========================
editarRecibo(recibo: Recibo): void {
  if (!recibo) return;

  // Clona o recibo para edição
  this.reciboEmEdicao = {
    ...recibo,
    servicos: recibo.servicos ? [...recibo.servicos] : [] // garante array não nulo
  };

  // Abre o modal
  this.modalEditarAberto = true;
}


alturaMenu = 160; // ajuste fino se necessário



  onServicoRemovido(servicoId: number): void {
    if (!this.reciboEmEdicao) return;

    // remove do modal
    this.reciboEmEdicao.servicos =
      this.reciboEmEdicao.servicos.filter(s => s.id !== servicoId);

    // remove do recibo original
    const reciboOriginal = this.recibos.find(
      r => r.numero_recibo === this.reciboEmEdicao!.numero_recibo
    );

    if (reciboOriginal) {
      reciboOriginal.servicos =
        reciboOriginal.servicos.filter(s => s.id !== servicoId);

      // se zerou, remove recibo inteiro
      if (reciboOriginal.servicos.length === 0) {
        this.recibos = this.recibos.filter(
          r => r.numero_recibo !== reciboOriginal.numero_recibo
        );
        this.reciboEmEdicao = undefined;
      }
    }

    this.aplicarFiltros();
  }
  
// Alterar o Set para string
menuAbertoIds: Set<string> = new Set<string>();

abrirFecharMenu(id: string) {
  if (this.menuAbertoIds.has(id)) {
    this.menuAbertoIds.delete(id);
  } else {
    this.menuAbertoIds.add(id);
  }
}

menuEstaAberto(id: string): boolean {
  return this.menuAbertoIds.has(id);
}

getMenuPosition(btn: HTMLElement): { top: number; left: number } {
  const rect = btn.getBoundingClientRect();
  const menuWidth = 192; // w-48 = 48 * 4px = 192px
  const padding = 8;     // margem mínima da tela

  let left = rect.left;
  if (left + menuWidth + padding > window.innerWidth) {
    // se o menu ultrapassa a tela, puxa para a esquerda
    left = window.innerWidth - menuWidth - padding;
  }

  const top = rect.bottom + window.scrollY; // corrige scroll vertical
  return { top, left };
}


}
