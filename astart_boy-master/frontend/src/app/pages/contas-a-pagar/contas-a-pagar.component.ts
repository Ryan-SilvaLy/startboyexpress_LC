import { Component, OnInit } from '@angular/core';
import { Servico, PagamentoStatus } from '../../models/servico.model';
import { ServicoService } from '../../services/servico.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { GerarReciboComponent } from './modals/gerar-recibo/gerar-recibo.component';
import { Router } from '@angular/router';
import { FormattersService } from '../../shared/utils/formatters.service';
import { SnackbarService } from '../../shared/utils/snackbar.service';
import { DeletarServicoComponent } from './modals/deletar-servico/deletar-servico.component';


interface ClienteAgrupado {
  clienteId: number;
  nome: string;
  endereco?: string;
  cpf?: string | null;
  cnpj?: string | null;
  servicos: Servico[];
}


@Component({
  selector: 'app-contas-a-pagar',
  standalone: true,
  imports: [CommonModule, FormsModule, GerarReciboComponent, DeletarServicoComponent],
  templateUrl: './contas-a-pagar.component.html',
  styleUrls: ['./contas-a-pagar.component.scss']
})
export class ContasAPagarComponent implements OnInit {
  clientes: ClienteAgrupado[] = [];
  clientesFiltrados: ClienteAgrupado[] = [];
  filtroCliente: string = '';
  selectedClienteId: number | null = null;

  filtroStatus: 'pendente' | 'todos' = 'pendente';
  servicosSelecionados: Servico[] = [];
  servicosDoClienteSelecionado: Servico[] = [];
  showModalRecibo = false;

  showModalExcluir = false;
  servicoParaExcluir: Servico | null = null;

  constructor(
    private servicoService: ServicoService, 
    private router: Router,
    public formatters: FormattersService,
    private snackbar: SnackbarService
  ) {}

  ngOnInit(): void {
    this.carregarServicosConcluidos();
  }

  /**
   * Converte e valida a data para o formato esperado pelo pipe date do Angular
   */
  formatarData(data: string | Date | null | undefined): Date | null {
    if (!data) return null;
    try {
      const dataObj = new Date(data);
      return isNaN(dataObj.getTime()) ? null : dataObj;
    } catch {
      return null;
    }
  }


  // ====================
  // STATUS E PENDÊNCIAS
  // ====================
  getStatusPagamento(cliente: ClienteAgrupado): string {
    return cliente.servicos.some(s => s.a_pagar === 'pendente') ? 'pendente' : 'Emitidos';
  }

  getQuantidadePendentes(cliente: ClienteAgrupado): number {
    return cliente.servicos.filter(s => s.a_pagar === 'pendente').length;
  }

  // ====================
  // CARREGAR SERVIÇOS
  // ====================
  carregarServicosConcluidos(): void {
    this.servicoService.getConcluidos().subscribe(servicos => {
      const agrupadoMap = new Map<number, ClienteAgrupado>();
      servicos.forEach(servico => {
        const clienteId = servico.cliente_id;
        if (!agrupadoMap.has(clienteId)) {
          agrupadoMap.set(clienteId, {
            clienteId,
            nome: servico.cliente?.nome_cliente || 'Cliente sem nome',
            endereco: servico.cliente?.endereco,
            cpf: servico.cliente?.cpf ?? null,
            cnpj: servico.cliente?.cnpj ?? null,
            servicos: []
          });
        }
        if (!servico.a_pagar) servico.a_pagar = 'pendente';
        agrupadoMap.get(clienteId)?.servicos.push(servico);
      });
      this.clientes = Array.from(agrupadoMap.values());
      this.clientesFiltrados = [...this.clientes];
      console.log(this.clientes);
    });
  }

  // ====================
  // FILTRO DE CLIENTE
  // ====================
  onFiltroClienteChange() {
    this.clientesFiltrados = this.clientes.filter(cliente =>
      cliente.nome.toLowerCase().includes(this.filtroCliente.toLowerCase())
    );
    if (this.selectedClienteId) {
      const cliente = this.clientesFiltrados.find(c => c.clienteId === this.selectedClienteId);
      this.servicosDoClienteSelecionado = cliente ? this.filtrarServicos(cliente.servicos) : [];
    }
  }

  // ====================
  // SELECIONAR CLIENTE (DESKTOP)
  // ====================
 selecionarCliente(clienteId: number) {

  // 👉 Toggle: se clicar no mesmo cliente, fecha
  if (this.selectedClienteId === clienteId) {
    this.selectedClienteId = null;
    this.servicosDoClienteSelecionado = [];
    this.servicosSelecionados = [];
    return;
  }

  // 👉 Abre para novo cliente
  this.selectedClienteId = clienteId;
  this.servicosSelecionados = [];

  const cliente = this.clientes.find(c => c.clienteId === clienteId);
  this.servicosDoClienteSelecionado = cliente
    ? this.ordenarPorData(this.filtrarServicos(cliente.servicos))
    : [];
}

  // ====================
  // TOGGLE SELEÇÃO SERVIÇOS
  // ====================
  // toggleServicoSelecionado(servico: Servico) {
  //   if (servico.a_pagar !== 'pendente') return;
  //   const index = this.servicosSelecionados.findIndex(s => s.id === servico.id);
  //   if (index >= 0) this.servicosSelecionados.splice(index, 1);
  //   else this.servicosSelecionados.push(servico);
  // }
// ====================
// Verifica se todos os serviços habilitados estão selecionados
// ====================
todasSelecionadas(): boolean {
  if (!this.servicosDoClienteSelecionado) return false;

  // Filtra apenas os serviços pendentes
  const habilitados = this.servicosDoClienteSelecionado.filter(s => s.a_pagar === 'pendente');

  // Retorna true se todos os habilitados já estiverem selecionados
  return habilitados.length > 0 && habilitados.every(s => this.servicosSelecionados.includes(s));
}

// ====================
// Alterna entre selecionar todos ou limpar
// ====================
toggleSelecionarTodas() {
  if (this.todasSelecionadas()) {
    // Limpa todos
    this.servicosSelecionados = [];
  } else {
    // Seleciona todos habilitados
    this.servicosSelecionados = this.servicosDoClienteSelecionado.filter(s => s.a_pagar === 'pendente');
  }
}


// Toggle individual (já existe, mas para referência)
toggleServicoSelecionado(servico: Servico) {
  if (servico.a_pagar !== 'pendente') return;
  const index = this.servicosSelecionados.findIndex(s => s.id === servico.id);
  if (index >= 0) this.servicosSelecionados.splice(index, 1);
  else this.servicosSelecionados.push(servico);
}




  filtrarServicos(servicos: Servico[]): Servico[] {
    if (this.filtroStatus === 'todos') return servicos;
    return servicos.filter(s => s.a_pagar === 'pendente');
  }

  onFiltroChange() {
    if (this.selectedClienteId) {
      const cliente = this.clientes.find(c => c.clienteId === this.selectedClienteId);
      this.servicosDoClienteSelecionado = cliente
        ? this.ordenarPorData(this.filtrarServicos(cliente.servicos))
        : [];
    }
  }

  ordenarPorData(servicos: Servico[]): Servico[] {
  return servicos.sort((a, b) => {
    const dataA = new Date(a.rota?.data_rota || 0).getTime();
    const dataB = new Date(b.rota?.data_rota || 0).getTime();
    return dataA - dataB;
  });
}


  // ====================
  // MODAL RECIBO
  // ====================
  abrirModalRecibo() {
    if (this.servicosSelecionados.length > 0) this.showModalRecibo = true;
  }

  fecharModalRecibo() {
    this.showModalRecibo = false;
  }

  atualizarServicosParaRecibo(event: {
    servicos: Servico[];
    dados_bancarios_id: number;
    data_pagamento: string | null;
    descontos: number;
    outras_despesas: number;
  }) {
    const ids = event.servicos.map(s => s.id).filter((id): id is number => id !== undefined);
    this.servicoService.gerarRecibo({
      servicos: ids,
      dados_bancarios_id: event.dados_bancarios_id,
      data_pagamento: event.data_pagamento,
      descontos: event.descontos,
      outras_despesas: event.outras_despesas
    }).subscribe(() => {
      event.servicos.forEach(s => s.a_pagar = 'recibo_gerado');
      this.servicosSelecionados = [];
      this.fecharModalRecibo();
      this.snackbar.success('Recibo gerado com sucesso.')
    });
  }

  // ====================
  // BOTÃO EMITIDOS
  // ====================
  irParaEmitidos() {
    this.router.navigate(['/contas-a-pagar/emitidos']);
  }

  abrirModalExcluir(servico: Servico) {
  this.servicoParaExcluir = servico;
  this.showModalExcluir = true;
}

fecharModalExcluir() {
  this.showModalExcluir = false;
  this.servicoParaExcluir = null;
}

confirmarExclusao(servicoId: number) {
  this.servicoService.deleteServico(servicoId).subscribe({
    next: () => {
      this.servicosDoClienteSelecionado =
        this.servicosDoClienteSelecionado.filter(s => s.id !== servicoId);

      this.fecharModalExcluir();
      this.snackbar.success('Serviço excluído com sucesso!');
    },

    error: (err) => {
      console.error('Erro ao excluir serviço:', err);

      this.fecharModalExcluir();
      this.snackbar.error('Erro ao excluir o serviço. Tente novamente.');
    }
  });
}




}
