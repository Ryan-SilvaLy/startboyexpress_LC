import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { firstValueFrom } from 'rxjs';

import { Cliente } from '../../../../models/cliente.model';
import { ClienteService } from '../../../../services/cliente.service';
import { ValidatorsService } from '../../../../shared/utils/validators.service';
import { SnackbarService } from '../../../../shared/utils/snackbar.service';
import { FormattersService } from '../../../../shared/utils/formatters.service';

type ErrosCliente = Partial<Record<keyof Cliente | 'geral', string>>;

@Component({
  selector: 'app-cliente-create-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './cliente-create-modal.component.html',
  styleUrls: ['./cliente-create-modal.component.scss']
})
export class ClienteCreateModalComponent {

  @Output() close = new EventEmitter<void>();
  @Output() clienteCriado = new EventEmitter<Cliente>();

  cliente: Partial<Cliente> = this.initCliente();
  erros: ErrosCliente = this.initErros();
  loading = false;

  constructor(
    private clienteService: ClienteService,
    public validators: ValidatorsService,
    private snackbar: SnackbarService,
    public formatters: FormattersService
  ) {}

  // =============================
  // INICIALIZAÇÃO
  // =============================
  private initCliente(): Partial<Cliente> {
    return {
      nome_cliente: '',
      endereco: '',
      bairro: '',
      estado: '',
      cidade: '',
      cep: '',
      inscricao_estadual: '',
      cnpj: '',
      cpf: '',
      email: '',
      telefone_principal: '',
      observacoes: ''
    };
  }

  private initErros(): ErrosCliente {
    return {
      nome_cliente: '',
      endereco: '',
      bairro: '',
      estado: '',
      cidade: '',
      cep: '',
      email: '',
      cpf: '',
      cnpj: '',
      telefone_principal: '',
      geral: ''
    };
  }

  fechar() {
    this.close.emit();
  }

  // =============================
  // SALVAR CLIENTE
  // =============================
  async salvar() {
    this.limparErros();
    this.loading = true;

    try {
      // Cria o cliente via API e guarda o retorno
      const novoCliente = await firstValueFrom(this.clienteService.createCliente(this.cliente));

      // Mensagem de sucesso
      this.snackbar.success('Cliente criado com sucesso!');

      // Emite o cliente para o componente pai
      this.clienteCriado.emit(novoCliente);

      // Fecha o modal
      this.fechar();

    } catch (error: any) {
      console.error('Erro API:', error);
      this.tratarErroBackend(error);

      // Mensagem de erro
      this.snackbar.error('Erro ao criar cliente. Verifique os dados.');
    } finally {
      this.loading = false;
    }
  }

  // =============================
  // VALIDAÇÃO LOCAL REMOVIDA
  // =============================
  // Nenhuma validação de obrigatoriedade, CPF/CNPJ ou email é bloqueante.
  validacaoLocal(): boolean {
    return false;
  }

  // =============================
  // TRATAR ERROS BACKEND
  // =============================
  tratarErroBackend(error: any) {
    if (error?.error?.errors) {
      const errosApi = error.error.errors;
      const camposMap: Record<string, keyof ErrosCliente> = {
        nome_cliente: 'nome_cliente',
        endereco: 'endereco',
        bairro: 'bairro',
        estado: 'estado',
        cidade: 'cidade',
        cep: 'cep',
        email: 'email',
        cpf: 'cpf',
        cnpj: 'cnpj',
        telefone_principal: 'telefone_principal'
      };

      Object.entries(camposMap).forEach(([apiCampo, erroCampo]) => {
        if (errosApi[apiCampo]) {
          this.erros[erroCampo] = errosApi[apiCampo][0];
        }
      });

    } else {
      this.erros.geral = 'Erro inesperado ao criar cliente.';
    }
  }

  limparErros() {
    this.erros = this.initErros();
  }

}