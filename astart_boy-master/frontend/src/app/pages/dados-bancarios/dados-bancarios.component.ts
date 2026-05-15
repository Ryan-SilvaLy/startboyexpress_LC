import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DadosBancariosService } from '../../services/dados-bancarios.service';
import { DadosBancarios } from '../../models/dados-bancarios.model';
import { DadosBancariosCreateModalComponent } from './modal/dados-bancarios-create-modal/dados-bancarios-create-modal.component';
import { DadosBancariosEditModalComponent } from './modal/dados-bancarios-edit-modal/dados-bancarios-edit-modal.component';
import { DadosBancariosDeleteModalComponent } from './modal/dados-bancarios-delete-modal/dados-bancarios-delete-modal.component';
import { FormattersService } from '../../shared/utils/formatters.service';
import { SnackbarService } from '../../shared/utils/snackbar.service';
import { ErrorHandlerHelper } from '../../shared/helpers/error-handler.helper';


@Component({
  selector: 'app-dados-bancarios',
  standalone: true,
  imports: [
    CommonModule,
    DadosBancariosCreateModalComponent,
    DadosBancariosEditModalComponent,
    DadosBancariosDeleteModalComponent
  ],
  templateUrl: './dados-bancarios.component.html',
  styleUrls: ['./dados-bancarios.component.scss']
})
export class DadosBancariosComponent implements OnInit {

  dados: DadosBancarios[] = [];
  loading = true;
  error: string | null = null;

  // modais
  showCreateModal = false;
  showEditModal = false;
  showDeleteModal = false;

  dadoSelecionado!: DadosBancarios;

  constructor(
    private dadosService: DadosBancariosService,
    public formatters: FormattersService,
    private snackbar: SnackbarService
  ) {}

  ngOnInit(): void {
    this.carregarDados();
  }

  carregarDados() {
    this.dadosService.getDados().subscribe({
      next: (res) => {
        this.dados = res;
        this.loading = false;
      },
      error: (err) => {
        this.snackbar.error('Erro ao carregar dados bancários.');
        this.loading = false;
      }
    });
  }

  // =============================
  // MODAIS
  // =============================
  abrirModalCriar() {
    this.showCreateModal = true;
  }

  fecharModalCriar() {
    this.showCreateModal = false;
  }

  criarDado(data: Partial<DadosBancarios>) {
    this.dadosService.createDado(data).subscribe({
      next: () => {
        this.carregarDados();
        this.showCreateModal = false;
        this.snackbar.success('Dados bancários cadastrados com sucesso.');
      },
      error: (err) => {
        ErrorHandlerHelper.tratarErro(
          err,
          this.snackbar,
          'Erro ao cadastrar dados bancários.'
        );
      }
    });
  }


  abrirModalEditar(dado: DadosBancarios) {
    this.dadoSelecionado = dado;
    this.showEditModal = true;
  }

  fecharModalEditar() {
    this.showEditModal = false;
  }

  atualizarDado(dado: DadosBancarios) {
    this.dadosService.updateDado(dado.id!, dado).subscribe({
      next: () => {
        this.fecharModalEditar();
        this.carregarDados();
        this.snackbar.success('Dados bancários atualizados com sucesso.');
      },
      error: (err) => {
        ErrorHandlerHelper.tratarErro(
          err,
          this.snackbar,
          'Erro ao atualizar dados bancários.'
        );
      }
    });
  }


  abrirModalDelete(dado: DadosBancarios) {
    this.dadoSelecionado = dado;
    this.showDeleteModal = true;
  }

  fecharModalDelete() {
    this.showDeleteModal = false;
  }

  confirmarDelete(id: number) {
    this.dadosService.deleteDado(id).subscribe({
      next: () => {
        this.fecharModalDelete();
        this.carregarDados();
        this.snackbar.success('Dados bancários excluídos com sucesso.');
      },
    error: (err) => {
      ErrorHandlerHelper.tratarErro(
        err,
        this.snackbar,
        'Erro ao excluir dados bancários.'
      );
    }
    });
  }

}
