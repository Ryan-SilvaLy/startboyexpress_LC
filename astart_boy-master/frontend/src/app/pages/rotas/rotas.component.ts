import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';

import { Rota } from '../../models/rota.model';
import { Servico } from '../../models/servico.model';
import { RotaService } from '../../services/rota.service';

import { RotasCreateModalComponent } from './modal/rotas-create-modal/rotas-create-modal.component';
import { RotasEditModalComponent } from './modal/rotas-edit-modal/rotas-edit-modal.component';
import { RotasDeleteModalComponent } from './modal/rotas-delete-modal/rotas-delete-modal.component';
import { RotasDetalhesModalComponent } from './modal/rotas-detalhes-modal/rotas-detalhes-modal.component';
import { SnackbarService } from '../../shared/utils/snackbar.service';
import { ServicoService } from '../../services/servico.service';



interface ApiResponse<T> {
  status: string;
  message: string;
  data: T;
}

@Component({
  selector: 'app-rotas',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RotasCreateModalComponent,
    RotasEditModalComponent,
    RotasDeleteModalComponent,
    RotasDetalhesModalComponent
  ],
  templateUrl: './rotas.component.html',
  styleUrls: ['./rotas.component.scss']
})
export class RotasComponent implements OnInit, OnDestroy {

  // ===================== DADOS =====================
  rotas: Rota[] = [];
  rotasFiltradas: Rota[] = [];
  rotasPaginadas: Rota[] = [];

  loading = true;
  error: string | null = null;

  // ===================== FILTROS =====================
  filtroCliente: string = '';
  filtroInicio = '';
  filtroDataInicio: string | null = null;
  filtroDataFim: string | null = null;
  clientesSugestaoVisivel: boolean = false;
  filtroClienteSelecionado: boolean = false; // nova flag




  // ===================== PAGINAÇÃO =====================
  paginaAtual = 1;
  itensPorPagina = 25;
  totalPaginas = 1;

  // ===================== MODAIS =====================
  showCreateModal = false;
  showEditModal = false;
  showDeleteModal = false;
  showDetalhesModal = false;

  rotaSelecionada: Rota | null = null;

  private refreshSub!: Subscription;

constructor(
  private rotaService: RotaService,
  private servicosService: ServicoService,
  private snackbar: SnackbarService
) {}



  // ===================== EVENTOS DOS MODAIS =====================

// CREATE
criarRota(event: { rota: Rota }) {
  this.showCreateModal = false;
  this.rotaService.dispararRefresh();
}

// UPDATE — vindo do modal de edição
atualizarRota(event: { rota: Rota; servico?: Servico }): void {
  const { rota, servico } = event;

  const index = this.rotas.findIndex(r => r.id === rota.id);
  if (index === -1) return;

  // Atualiza dados da rota
  this.rotas[index] = {
    ...this.rotas[index],
    ...rota
  };

  // Atualiza o serviço apenas se existir
  if (servico) {
    this.rotas[index].servicos = [servico];
  }

  this.rotaSelecionada = null;
}



// DELETE
deletarRota(id: number) {
  this.rotaService.deleteRota(id).subscribe(() => {
    this.showDeleteModal = false;
    this.rotaSelecionada = null;
    this.snackbar.success('Rota deletada com sucesso!');
    this.rotaService.dispararRefresh();
  });
}


// CHECKBOX
rotasSelecionadas: Rota[] = [];

toggleRotaSelecionada(rota: Rota) {
  const index = this.rotasSelecionadas.indexOf(rota);

  if (index > -1) {
    this.rotasSelecionadas.splice(index, 1);
  } else {
    this.rotasSelecionadas.push(rota);
  }
}

todasSelecionadas(): boolean {
  return (
    this.rotasPaginadas.length > 0 &&
    this.rotasSelecionadas.length === this.rotasPaginadas.length
  );
}

// 🔥 seleciona ou limpa tudo
toggleSelecionarTodas() {
  if (this.todasSelecionadas()) {
    this.rotasSelecionadas = [];
  } else {
    this.rotasSelecionadas = [...this.rotasPaginadas];
  }
}

// concluir rotas

concluirRotasSelecionadas(): void {
  if (this.rotasSelecionadas.length === 0) {
    this.snackbar.error('Nenhuma rota selecionada.');
    return;
  }

  this.rotasSelecionadas.forEach(rota => {
    const servicoPendente = rota.servicos?.find(
      (s: Servico) => s.status === 'pendente'
    );

    if (!servicoPendente || !servicoPendente.id) return;

    this.rotaService // ❌ NÃO
    // ⬇️ usar o mesmo service do modal
    this.servicosService
      .updateServico(servicoPendente.id, { status: 'concluido' })
      .subscribe({
        next: () => {
          servicoPendente.status = 'concluido';
        },
        error: () => {
          this.snackbar.error(
            `Erro ao concluir serviço da rota ${rota.id}`
          );
        }
      });
  });

  this.snackbar.success('Serviços concluídos com sucesso!');
  this.rotasSelecionadas = [];
  this.rotaService.dispararRefresh();
}


  // ===================== INIT =====================
  ngOnInit() {
    this.carregarRotas();

    // Escuta refresh global do service
    this.refreshSub = this.rotaService.refresh$.subscribe(() => {
      this.carregarRotas();
    });
  }

  ngOnDestroy() {
    this.refreshSub?.unsubscribe();
  }

  // ===================== UTIL DATA =====================
  private parseData(data: string | null | undefined): Date | null {
    if (!data) return null;
    const d = new Date(data);
    return isNaN(d.getTime()) ? null : d;
  }

  // ===================== CARREGAR =====================
  carregarRotas() {
    this.loading = true;

    this.rotaService.getRotas().subscribe({
      next: (res: ApiResponse<Rota[]>) => {
        this.rotas = res.data || [];
        this.aplicarFiltroPadraoPorData();
        this.loading = false;
      },
      error: () => {
        this.error = 'Erro ao carregar rotas.';
        this.loading = false;
      }
    });
  }




get clientesSugestao(): string[] {
  // Se já selecionou, não mostrar
  if (this.filtroClienteSelecionado) return [];

  if (!this.filtroCliente || this.filtroCliente.length < 1) {
    this.clientesSugestaoVisivel = false;
    return [];
  }

  const termo = this.filtroCliente.toLowerCase();

  const nomes = this.rotas
    .map(r => r?.cliente?.nome_cliente)
    .filter((nome): nome is string => !!nome)
    .filter(nome => nome.toLowerCase().startsWith(termo));

  const sugestoes = [...new Set(nomes)].slice(0, 10);

  this.clientesSugestaoVisivel = sugestoes.length > 0;
  return sugestoes;
}

// Função para selecionar cliente
selecionarCliente(nome: string) {
  this.filtroCliente = nome;
  this.clientesSugestaoVisivel = false; // fecha o dropdown
  this.filtroClienteSelecionado = true; // bloqueia reabertura
  this.filtrarRotas();
}

// Ao digitar algo novo, resetar a flag
filtrarRotas() {
  this.filtroClienteSelecionado = false; // permite sugestões novamente

  let resultado = this.rotas.filter(r =>
    r.servicos?.some(s => s.status === 'pendente')
  );

  if (this.filtroCliente) {
    resultado = resultado.filter(r =>
      (r?.cliente?.nome_cliente || '')
        .toLowerCase()
        .includes(this.filtroCliente.toLowerCase())
    );
  }

  if (this.filtroInicio) {
    resultado = resultado.filter(r =>
      (r.endereco_inicio || '')
        .toLowerCase()
        .includes(this.filtroInicio.toLowerCase())
    );
  }

  if (this.filtroDataInicio) {
    const d = new Date(this.filtroDataInicio);
    d.setHours(0, 0, 0, 0);

    resultado = resultado.filter(r => {
      const dataRota = this.parseData(r.created_at);
      return dataRota && dataRota >= d;
    });
  }

  if (this.filtroDataFim) {
    const d = new Date(this.filtroDataFim);
    d.setHours(23, 59, 59, 999);

    resultado = resultado.filter(r => {
      const dataRota = this.parseData(r.created_at);
      return dataRota && dataRota <= d;
    });
  }

  this.rotasFiltradas = resultado;
  this.paginaAtual = 1;
  this.atualizarPaginacao();
}


// Sugestões de início da rota (se quiser, mesmo esquema)
get inicioSugestao(): string[] {
  if (!this.filtroInicio || this.filtroInicio.length < 1) return [];

  const termo = this.filtroInicio.toLowerCase();

  const inicios = this.rotas
    .map(r => r.endereco_inicio)
    .filter((inicio): inicio is string => !!inicio)
    .filter(inicio => inicio.toLowerCase().startsWith(termo));

  return [...new Set(inicios)].slice(0, 10);
}




  // ===================== PADRÃO HOJE → MÊS =====================
  aplicarFiltroPadraoPorData() {
    const hoje = new Date();

    const inicioDia = new Date(hoje);
    inicioDia.setHours(0, 0, 0, 0);

    const fimDia = new Date(hoje);
    fimDia.setHours(23, 59, 59, 999);
const rotasPendentes = this.rotas.filter(r =>
  r.servicos?.some(s => s.status === 'pendente')
);


    const rotasHoje = rotasPendentes.filter(r => {
      const dataRota = this.parseData(r.created_at);
      return dataRota && dataRota >= inicioDia && dataRota <= fimDia;
    });

    if (rotasHoje.length > 0) {
      this.rotasFiltradas = rotasHoje;
      this.filtroDataInicio = inicioDia.toISOString().split('T')[0];
      this.filtroDataFim = fimDia.toISOString().split('T')[0];
    } else {
      const inicioMes = new Date(hoje.getFullYear(), hoje.getMonth(), 1);
      inicioMes.setHours(0, 0, 0, 0);

      const fimMes = new Date(hoje.getFullYear(), hoje.getMonth() + 1, 0);
      fimMes.setHours(23, 59, 59, 999);

      this.rotasFiltradas = rotasPendentes.filter(r => {
        const dataRota = this.parseData(r.created_at);
        return dataRota && dataRota >= inicioMes && dataRota <= fimMes;
      });

      this.filtroDataInicio = inicioMes.toISOString().split('T')[0];
      this.filtroDataFim = fimMes.toISOString().split('T')[0];
    }

    this.paginaAtual = 1;
    this.atualizarPaginacao();
  }

  // ===================== FILTROS =====================
  aplicarFiltroUltimos30Dias() {
    const hoje = new Date();
    hoje.setHours(23, 59, 59, 999);

    const inicio = new Date();
    inicio.setDate(hoje.getDate() - 30);
    inicio.setHours(0, 0, 0, 0);

    this.filtroDataInicio = inicio.toISOString().split('T')[0];
    this.filtroDataFim = hoje.toISOString().split('T')[0];

    this.filtrarRotas();
  }

  mostrarTodasRotas() {
    this.filtroDataInicio = null;
    this.filtroDataFim = null;

    this.rotasFiltradas = this.rotas.filter(r =>
      r.servicos?.some(s => s.status === 'pendente')
    );

    this.paginaAtual = 1;
    this.atualizarPaginacao();
  }


  // ===================== PAGINAÇÃO =====================
atualizarPaginacao() {
  this.totalPaginas = Math.ceil(this.rotasFiltradas.length / this.itensPorPagina);
  const inicio = (this.paginaAtual - 1) * this.itensPorPagina;
  const fim = inicio + this.itensPorPagina;

  this.rotasPaginadas = this.rotasFiltradas.slice(inicio, fim);

  // 🔥 limpa seleção ao mudar página
  this.rotasSelecionadas = [];
}


  mudarPagina(p: number) {
    if (p < 1 || p > this.totalPaginas) return;
    this.paginaAtual = p;
    this.atualizarPaginacao();
  }

  // ===================== MODAIS =====================
  abrirModalCriar() {
    this.showCreateModal = true;
  }

  fecharModalCriar() {
    this.showCreateModal = false;
    this.rotaService.dispararRefresh();
  }

abrirModalEditar(rota: Rota) {
  if (!rota.id) return;

  this.rotaService.getRotaById(rota.id).subscribe(res => {
    this.rotaSelecionada = res.data;
    this.showEditModal = true;
  });
}


  fecharModalEditar() {
    this.showEditModal = false;
    this.rotaSelecionada = null;
    this.rotaService.dispararRefresh();
  }

  abrirModalDelete(rota: Rota) {
    this.rotaSelecionada = rota;
    this.showDeleteModal = true;
  }

  fecharModalDelete() {
    this.showDeleteModal = false;
    this.rotaSelecionada = null;
    this.rotaService.dispararRefresh();
  }

  abrirModalDetalhes(rota: Rota) {
    if (!rota.id) return;

    this.rotaService.getRotaById(rota.id).subscribe(res => {
      this.rotaSelecionada = res.data;
      this.showDetalhesModal = true;
    });
  }

  fecharModalDetalhes() {
    this.showDetalhesModal = false;
    this.rotaSelecionada = null;
    this.rotaService.dispararRefresh();
  }

  
}
