import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Funcionario } from '../../models/funcionario.model';
import { FuncionarioService } from '../../services/funcionario.service';

import { FuncionarioCreateModalComponent } from './modal/funcionario-create-modal/funcionario-create-modal.component';
import { FuncionarioEditModalComponent } from './modal/funcionario-edit-modal/funcionario-edit-modal.component';

import { FormattersService } from '../../shared/utils/formatters.service';

@Component({
  selector: 'app-funcionario',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    FuncionarioCreateModalComponent,
    FuncionarioEditModalComponent
  ],
  templateUrl: './funcionario.component.html',
  styleUrls: ['./funcionario.component.scss']
})
export class FuncionarioComponent {

  funcionarios: Funcionario[] = [];
  funcionariosFiltrados: Funcionario[] = [];
  funcionariosPaginados: Funcionario[] = [];

  loading = true;
  error: string | null = null;

  // filtros
  filtroNome: string = '';
  filtroCpf: string = '';
  filtroCargo: string = '';

  // paginação
  paginaAtual: number = 1;
  itensPorPagina: number = 25;
  totalPaginas: number = 1;

  // modais
  showCreateModal = false;
  showEditModal = false;
  funcionarioSelecionado: Funcionario | null = null;

  constructor(
    private funcionarioService: FuncionarioService,
    public formatters: FormattersService
  ) {}

  ngOnInit(): void {
    this.funcionarioService.getFuncionarios().subscribe({
      next: (data) => {
        this.funcionarios = data;
        this.funcionariosFiltrados = data;
        this.atualizarPaginacao();
        this.loading = false;
      },
      error: (err) => {
        console.error('Erro ao carregar funcionários', err);
        this.error = 'Erro ao carregar funcionários.';
        this.loading = false;
      }
    });
  }

  // ============================================================
  // 🔎 FILTROS
  // ============================================================
  filtrarFuncionarios() {
    const nome = (this.filtroNome || '').trim().toLowerCase();
    const cpfDigits = this.digitsOnly(this.filtroCpf);
    const cargo = (this.filtroCargo || '').trim().toLowerCase();

    if (!nome && !cpfDigits && !cargo) {
      this.funcionariosFiltrados = [...this.funcionarios];
      this.paginaAtual = 1;
      this.atualizarPaginacao();
      return;
    }

    this.funcionariosFiltrados = this.funcionarios.filter(f => {
      const nomeMatch = nome
        ? (f.nome_completo || '').toLowerCase().includes(nome)
        : true;

      const cpfMatch = cpfDigits
        ? this.digitsOnly(f.cpf).includes(cpfDigits)
        : true;

      const cargoMatch = cargo
        ? (f.cargo || '').toLowerCase().includes(cargo)
        : true;

      return nomeMatch && cpfMatch && cargoMatch;
    });

    this.paginaAtual = 1;
    this.atualizarPaginacao();
  }

  private digitsOnly(v?: string | null): string {
    return (v || '').replace(/\D/g, '');
  }

  // ============================================================
  // 📄 PAGINAÇÃO
  // ============================================================
  atualizarPaginacao() {
    this.totalPaginas = Math.ceil(this.funcionariosFiltrados.length / this.itensPorPagina);

    const inicio = (this.paginaAtual - 1) * this.itensPorPagina;
    const fim = inicio + this.itensPorPagina;

    this.funcionariosPaginados = this.funcionariosFiltrados.slice(inicio, fim);
  }

  mudarPagina(pagina: number) {
    if (pagina < 1 || pagina > this.totalPaginas) return;

    this.paginaAtual = pagina;
    this.atualizarPaginacao();
  }

  // ============================================================
  // ➕ CRIAR FUNCIONÁRIO
  // ============================================================
  abrirModalCriar() {
    this.showCreateModal = true;
  }

  fecharModalCriar() {
    this.showCreateModal = false;
  }

  criarFuncionario(data: Partial<Funcionario>) {
    this.funcionarioService.createFuncionario(data).subscribe({
      next: (novoFuncionario) => {
        this.funcionarios.push(novoFuncionario);
        this.filtrarFuncionarios();
        this.fecharModalCriar();
      },
      error: (err) => console.error('Erro ao criar funcionário', err)
    });
  }

  // ============================================================
  // ✏ EDITAR FUNCIONÁRIO
  // ============================================================
  abrirModalEditar(func: Funcionario) {
    this.funcionarioSelecionado = { ...func };
    this.showEditModal = true;
  }

  fecharModalEditar() {
    this.showEditModal = false;
    this.funcionarioSelecionado = null;
  }

isDesligado(funcionario: Funcionario): boolean {
  return !!funcionario.data_desligamento &&
         funcionario.data_desligamento !== '0000-00-00' &&
         funcionario.data_desligamento !== '0000-00-00 00:00:00';
}

// Formata a data de desligamento para dd/MM/yyyy
formatarDataDesligamento(data: string | null | undefined): string {
  if (!data || data === '0000-00-00' || data === '0000-00-00 00:00:00') return '';

  const dt = new Date(data);
  const dia = String(dt.getDate()).padStart(2, '0');
  const mes = String(dt.getMonth() + 1).padStart(2, '0'); // Mes começa do 0
  const ano = dt.getFullYear();

  return `${dia}/${mes}/${ano}`;
}




  atualizarFuncionario(data: Partial<Funcionario>) {
    if (!this.funcionarioSelecionado?.id) return;

    this.funcionarioService.updateFuncionario(this.funcionarioSelecionado.id, data).subscribe({
      next: (atualizado) => {
        const index = this.funcionarios.findIndex(f => f.id === atualizado.id);
        if (index !== -1) this.funcionarios[index] = atualizado;

        this.filtrarFuncionarios();
        this.fecharModalEditar();
      },
      error: err => console.error('Erro ao atualizar funcionário', err)
    });
  }
}
