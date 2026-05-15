import { Component, EventEmitter, Input, Output, OnChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Funcionario } from '../../../../models/funcionario.model';
import { ValidatorsService } from '../../../../shared/utils/validators.service';
import { FormattersService } from '../../../../shared/utils/formatters.service';
import { SnackbarService } from '../../../../shared/utils/snackbar.service';

@Component({
  selector: 'app-funcionario-edit-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './funcionario-edit-modal.component.html',
  styleUrls: ['./funcionario-edit-modal.component.scss']
})
export class FuncionarioEditModalComponent implements OnChanges {

  @Input() funcionario: Funcionario | null = null;

  @Output() close = new EventEmitter<void>();
  @Output() update = new EventEmitter<Partial<Funcionario>>();

  funcionarioEdit: Partial<Funcionario> = {};
  erros: Partial<Record<keyof Funcionario, string>> = {};
  sucessoEdicao: boolean = false;

  constructor(private validators: ValidatorsService,
        public formatters: FormattersService,
        private snackbar: SnackbarService
    
  ) {}

 ngOnChanges(): void {
  if (this.funcionario) {
    this.funcionarioEdit = {
      ...this.funcionario,
      data_admissao: this.normalizarData(this.funcionario.data_admissao),
      data_desligamento: this.normalizarData(this.funcionario.data_desligamento),
      data_nascimento: this.normalizarData(this.funcionario.data_nascimento)
    };
  }
}

private normalizarData(data?: string | null): string {
  if (!data) return '';
  return data.split('T')[0];
}

  fechar() {
    this.close.emit();
  }

  limparErros() {
    this.erros = {};
  }

  salvar() {
    this.limparErros();

    let invalido = false;
    const nomeRegex = /^[A-Za-zÀ-ÿ\s]+$/;

    // NOME COMPLETO
    if (!this.funcionarioEdit.nome_completo?.trim()) {
      this.erros.nome_completo = 'Nome completo é obrigatório.';
      invalido = true;
    } else if (!nomeRegex.test(this.funcionarioEdit.nome_completo)) {
      this.erros.nome_completo = 'Nome inválido.';
      invalido = true;
    }

    // DATA ADMISSÃO
    if (!this.funcionarioEdit.data_admissao) {
      this.erros.data_admissao = 'Data de admissão é obrigatória.';
      invalido = true;
    }

    // DATA DESLIGAMENTO
    if (this.funcionarioEdit.data_desligamento && isNaN(Date.parse(this.funcionarioEdit.data_desligamento))) {
      this.erros.data_desligamento = 'Data de desligamento inválida.';
      invalido = true;
    }

    // CARGO
    if (!this.funcionarioEdit.cargo?.trim()) {
      this.erros.cargo = 'Cargo é obrigatório.';
      invalido = true;
    }

    // ENDEREÇO
    if (!this.funcionarioEdit.endereco_completo?.trim()) {
      this.erros.endereco_completo = 'Endereço é obrigatório.';
      invalido = true;
    }

    // RG
    if (!this.funcionarioEdit.rg) {
      this.erros.rg = 'RG é obrigatório.';
      invalido = true;
    } else {
      const rgDigits = this.funcionarioEdit.rg.replace(/\D/g, '');
      if (rgDigits.length < 5 || rgDigits.length > 9) {
        this.erros.rg = 'RG deve ter entre 5 e 9 dígitos.';
        invalido = true;
      }
      this.funcionarioEdit.rg = rgDigits;
    }

    // CPF
    const cpfDigits = this.funcionarioEdit.cpf?.replace(/\D/g, '') || '';

    if (!cpfDigits) {
      this.erros.cpf = 'CPF é obrigatório.';
      invalido = true;
    } else if (!this.validators.validarCPF(cpfDigits)) {
      this.erros.cpf = 'CPF inválido.';
      invalido = true;
    } else {
      this.funcionarioEdit.cpf = cpfDigits;
    }


    // DATA NASCIMENTO
    if (!this.funcionarioEdit.data_nascimento) {
      this.erros.data_nascimento = 'Data de nascimento é obrigatória.';
      invalido = true;
    }

    // ESTADO CIVIL
    if (!this.funcionarioEdit.estado_civil) {
      this.erros.estado_civil = 'Selecione o estado civil.';
      invalido = true;
    }

    // SEXO
    if (!this.funcionarioEdit.sexo) {
      this.erros.sexo = 'Selecione o sexo.';
      invalido = true;
    }

    // NOME DA MÃE
    if (!this.funcionarioEdit.nome_mae?.trim()) {
      this.erros.nome_mae = 'Nome da mãe é obrigatório.';
      invalido = true;
    } else if (!nomeRegex.test(this.funcionarioEdit.nome_mae)) {
      this.erros.nome_mae = 'Nome inválido.';
      invalido = true;
    }

    // NOME DO PAI
    if (this.funcionarioEdit.nome_pai && !nomeRegex.test(this.funcionarioEdit.nome_pai)) {
      this.erros.nome_pai = 'Nome inválido.';
      invalido = true;
    }

    if (invalido) return;

    this.update.emit(this.funcionarioEdit);

      this.fechar();
      this.snackbar.success('Funcionário atualizado com sucesso.');
  }

}
