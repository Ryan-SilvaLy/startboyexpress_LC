import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Cliente } from '../../models/cliente.model';
import { ClienteService } from '../../services/cliente.service';
import { ClienteCreateModalComponent } from './modals/cliente-create-modal/cliente-create-modal.component';
import { ClienteEditModalComponent } from './modals/cliente-edit-modal/cliente-edit-modal.component';
import { ClienteDeleteModalComponent } from './modals/cliente-delete-modal/cliente-delete-modal.component';
import { ClienteDetalhesModalComponent } from './modals/cliente-detalhes-modal/cliente-detalhes-modal.component';
import { FormattersService } from '../../shared/utils/formatters.service';

@Component({
  selector: 'app-cliente',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    ClienteCreateModalComponent,
    ClienteEditModalComponent,
    ClienteDeleteModalComponent,
    ClienteDetalhesModalComponent
  ],
  templateUrl: './cliente.component.html',
  styleUrl: './cliente.component.scss'
})
export class ClienteComponent implements OnInit {

  clientes: Cliente[] = [];
  clientesFiltrados: Cliente[] = [];
  clientesPaginados: Cliente[] = [];

  loading = true;
  error: string | null = null;

  // filtros
  filtroNome = '';
  filtroCnpj = '';

  // paginação
  paginaAtual = 1;
  itensPorPagina = 25;
  totalPaginas = 1;

  // modais
  showCreateModal = false;
  showEditModal = false;
  showDeleteModal = false;
  showDetalhesModal = false;

  clienteSelecionado: Cliente | null = null;

  constructor(
    private clienteService: ClienteService,
    public formatters: FormattersService
  ) {}

  // ===================== INIT =====================
  ngOnInit(): void {
    this.carregarClient();
  }

  // ===================== LOAD BACKEND =====================
  carregarClient(): void {
    this.loading = true;

    this.clienteService.getClientes().subscribe({
      next: (data) => {
        this.clientes = data || [];
        this.filtrarClientes();
        this.loading = false;
      },
      error: (error) => {
        this.error = 'Erro ao carregar clientes.';
        this.loading = false;
        console.error(error);
      }
    });
  }

  // ===================== CPF / CNPJ =====================
  getCpfCnpjLabel(cliente: Cliente): string {
    const cpf = (cliente.cpf || '').trim();
    const cnpj = (cliente.cnpj || '').trim();

    if (!cpf && !cnpj) return 'Sem CPF / Sem CNPJ';
    if (cpf) return this.formatters.formatarCPF(cpf);
    if (cnpj) return this.formatters.formatarCNPJ(cnpj);

    return 'Sem CPF / Sem CNPJ';
  }

  // ===================== FILTRO =====================
  filtrarClientes(): void {
    const nome = (this.filtroNome || '').trim().toLowerCase();
    const cnpjCpfDigits = this.digitsOnly(this.filtroCnpj);

    this.clientesFiltrados = this.clientes.filter(c => {
      const nomeMatch = nome
        ? (c.nome_cliente || '').toLowerCase().includes(nome)
        : true;

      const cnpjDigits = this.digitsOnly(c.cnpj);
      const cpfDigits = this.digitsOnly(c.cpf);

      const docMatch = cnpjCpfDigits
        ? cnpjDigits.includes(cnpjCpfDigits) || cpfDigits.includes(cnpjCpfDigits)
        : true;

      return nomeMatch && docMatch;
    });

    this.paginaAtual = 1;
    this.atualizarPaginacao();
  }

  private digitsOnly(value?: string | null): string {
    return (value || '').replace(/\D/g, '');
  }

  // ===================== PAGINAÇÃO =====================
  atualizarPaginacao(): void {
    this.totalPaginas = Math.ceil(this.clientesFiltrados.length / this.itensPorPagina);
    const inicio = (this.paginaAtual - 1) * this.itensPorPagina;
    const fim = inicio + this.itensPorPagina;
    this.clientesPaginados = this.clientesFiltrados.slice(inicio, fim);
  }

  mudarPagina(pagina: number): void {
    if (pagina < 1 || pagina > this.totalPaginas) return;
    this.paginaAtual = pagina;
    this.atualizarPaginacao();
  }

  // ===================== CRIAR =====================
  abrirModalCriar(): void {
    this.showCreateModal = true;
  }

  fecharModalCriar(): void {
    this.showCreateModal = false;
  }

criarCliente(cliente: Cliente): void {
  // Adiciona na lista principal
  this.clientes.push(cliente);

  // Atualiza filtros e paginação
  this.filtrarClientes();

  // Fecha o modal
  this.fecharModalCriar();
}

  // ===================== EDITAR =====================
  abrirModalEditar(cliente: Cliente): void {
    this.clienteSelecionado = { ...cliente };
    this.showEditModal = true;
  }

  fecharModalEditar(): void {
    this.showEditModal = false;
    this.clienteSelecionado = null;
  }

  editarCliente(data: any): void {
    if (!this.clienteSelecionado) return;

    this.clienteService.updateCliente(this.clienteSelecionado.id, data).subscribe({
      next: () => {
        this.fecharModalEditar();
        this.carregarClient();
      },
      error: (error) => console.error('Erro ao editar cliente', error)
    });
  }

  // ===================== DELETE =====================
  abrirModalDelete(cliente: Cliente): void {
    this.clienteSelecionado = cliente;
    this.showDeleteModal = true;
  }

  fecharModalDelete(): void {
    this.showDeleteModal = false;
    this.clienteSelecionado = null;
  }

  deletarCliente(id: number): void {
    this.clienteService.deleteCliente(id).subscribe({
      next: () => {
        this.fecharModalDelete();
        this.carregarClient();
      },
      error: (err) => console.error('Erro ao deletar', err)
    });
  }

  // ===================== DETALHES =====================
  abrirModalDetalhes(cliente: Cliente): void {
    this.clienteSelecionado = cliente;
    this.showDetalhesModal = true;
  }

  fecharModalDetalhes(): void {
    this.showDetalhesModal = false;
    this.clienteSelecionado = null;
  }
}
