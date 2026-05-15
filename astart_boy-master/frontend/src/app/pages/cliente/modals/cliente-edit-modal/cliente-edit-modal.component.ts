import { Component, EventEmitter, Input, Output, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Cliente } from '../../../../models/cliente.model';
import { ClienteService } from '../../../../services/cliente.service';
import { ValidatorsService } from '../../../../shared/utils/validators.service';
import { FormattersService } from '../../../../shared/utils/formatters.service';
import { SnackbarService } from '../../../../shared/utils/snackbar.service';

// Tipo específico para os erros do cliente
type ErrosCliente = Partial<Record<keyof Cliente | 'geralCpfCnpj', string>>;

@Component({
  selector: 'app-cliente-edit-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './cliente-edit-modal.component.html',
  styleUrls: ['./cliente-edit-modal.component.scss']
})
export class ClienteEditModalComponent implements OnChanges {

  @Input() cliente: Cliente | null = null;
  @Output() close = new EventEmitter<void>();
  @Output() update = new EventEmitter<Cliente>(); 

  clienteEdit: Partial<Cliente> = {};
  erros: ErrosCliente = {};

  constructor(
    private clienteService: ClienteService,
    private validators: ValidatorsService,
    public formatters: FormattersService,
    private snackbar: SnackbarService
  ) {}

ngOnChanges(changes: SimpleChanges): void {
  if (changes['cliente'] && this.cliente) {
    this.clienteEdit = { ...this.cliente };

    // === aplica a formatação ===
    this.clienteEdit.cpf = this.formatters.formatarCPF(this.clienteEdit.cpf);
    this.clienteEdit.cnpj = this.formatters.formatarCNPJ(this.clienteEdit.cnpj);
    this.clienteEdit.cep = this.formatters.formatarCEP(this.clienteEdit.cep);
    this.clienteEdit.telefone_principal = this.formatters.formatarTelefone(this.clienteEdit.telefone_principal);

    this.clearErrors();
  }
}


  private clearErrors() {
    this.erros = {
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
      geralCpfCnpj: ''
    };
  }

  // Helper para setar erro sem TypeScript reclamar
  private setErro<K extends keyof Cliente | 'geralCpfCnpj'>(campo: K, msg: string) {
    this.erros[campo] = msg;
  }

  fechar() {
    this.close.emit();
  }

  salvar() {
    this.clearErrors();
    let invalido = false;

    // Valida campos obrigatórios
    if (!this.clienteEdit.nome_cliente?.trim()) { this.setErro('nome_cliente', 'O nome é obrigatório.'); invalido = true; }
    if (!this.clienteEdit.endereco?.trim()) { this.setErro('endereco', 'O endereço é obrigatório.'); invalido = true; }
    if (!this.clienteEdit.estado?.trim()) { this.setErro('estado', 'O estado é obrigatório.'); invalido = true; }
    if (!this.clienteEdit.cidade?.trim()) { this.setErro('cidade', 'A cidade é obrigatória.'); invalido = true; }
    if (!this.clienteEdit.cep?.trim()) { this.setErro('cep', 'O CEP é obrigatório.'); invalido = true; }
    if (!this.clienteEdit.telefone_principal?.trim()) { this.setErro('telefone_principal', 'O telefone é obrigatório.'); invalido = true; }

    // Validações de CPF/CNPJ
    if (!this.clienteEdit.cpf && !this.clienteEdit.cnpj) { this.setErro('geralCpfCnpj', 'Informe CPF ou CNPJ.'); invalido = true; }
    if (this.clienteEdit.cpf && !this.validators.validarCPF(this.clienteEdit.cpf)) { this.setErro('cpf', 'CPF inválido.'); invalido = true; }
    if (this.clienteEdit.cnpj && !this.validators.validarCNPJ(this.clienteEdit.cnpj)) { this.setErro('cnpj', 'CNPJ inválido.'); invalido = true; }

    // Valida e-mail
    if (this.clienteEdit.email && !this.validators.validarEmail(this.clienteEdit.email)) { this.setErro('email', 'Email inválido.'); invalido = true; }

    if (invalido) return;

    if (!this.cliente) return;

    this.clienteService.updateCliente(this.cliente.id, this.clienteEdit).subscribe({
      next: (clienteAtualizado) => {
      this.update.emit(clienteAtualizado);
        this.fechar();
        this.snackbar.success('Cliente atualizado com sucesso!');
      },
      error: (err) => {
        console.error('Erro ao atualizar cliente', err);
        this.snackbar.error('Erro ao atualizar cliente.');
      }
    });
  }
}
