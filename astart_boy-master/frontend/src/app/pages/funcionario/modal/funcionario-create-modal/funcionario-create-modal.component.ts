import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Funcionario } from '../../../../models/funcionario.model';
import { ValidatorsService } from '../../../../shared/utils/validators.service';
import { FormattersService } from '../../../../shared/utils/formatters.service';
import { SnackbarService } from '../../../../shared/utils/snackbar.service';


@Component({
  selector: 'app-funcionario-create-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './funcionario-create-modal.component.html',
  styleUrls: ['./funcionario-create-modal.component.scss']
})
export class FuncionarioCreateModalComponent {

  @Output() close = new EventEmitter<void>();
  @Output() create = new EventEmitter<Partial<Funcionario>>();

  constructor(
    private validators: ValidatorsService,
    public formatters: FormattersService,
    private snackbar: SnackbarService
  ) {}

  // FORM
  form: Partial<Funcionario> = {
    nome_completo: '',
    data_admissao: '',
    cargo: '',
    endereco_completo: '',
    rg: '',
    cpf: '',
    data_nascimento: '',
    estado_civil: '',
    sexo: '',
    nome_mae: '',
    nome_pai: '',
    tipo_carteira_motorista: ''
  };

  // ERROS
  erros: Partial<Record<keyof Funcionario, string>> = {};
  // ============================================================
  // LIMPAR ERROS
  // ============================================================
  limparErros() {
    this.erros = {};
  }

  // ============================================================
  // ENVIAR FORMULÁRIO
  // ============================================================
  enviar() {
    this.limparErros();

    let invalido = false;
    const nomeRegex = /^[A-Za-zÀ-ÿ\s]+$/;

    // NOME COMPLETO
    if (!this.form.nome_completo?.trim()) {
      this.erros.nome_completo = 'Nome completo é obrigatório.';
      invalido = true;
    } else if (!nomeRegex.test(this.form.nome_completo)) {
      this.erros.nome_completo = 'Nome inválido.';
      invalido = true;
    }

    // DATA ADMISSÃO
    if (!this.form.data_admissao) {
      this.erros.data_admissao = 'Data de admissão é obrigatória.';
      invalido = true;
    }

    // CARGO
    if (!this.form.cargo?.trim()) {
      this.erros.cargo = 'Cargo é obrigatório.';
      invalido = true;
    }

    // ENDEREÇO
    if (!this.form.endereco_completo?.trim()) {
      this.erros.endereco_completo = 'Endereço é obrigatório.';
      invalido = true;
    }

    // RG
    if (!this.form.rg) {
      this.erros.rg = 'RG é obrigatório.';
      invalido = true;
    } else {
      const rg = this.form.rg.replace(/\D/g, '');
      if (rg.length < 5 || rg.length > 9) {
        this.erros.rg = 'RG deve ter entre 5 e 9 dígitos.';
        invalido = true;
      }
      this.form.rg = rg;
    }

    // CPF
    if (!this.form.cpf) {
      this.erros.cpf = 'CPF é obrigatório.';
      invalido = true;
    } else {
      const cpf = this.form.cpf.replace(/\D/g, '');
      if (!this.validators.validarCPF(cpf)) {
        this.erros.cpf = 'CPF inválido.';
        invalido = true;
      }
      this.form.cpf = cpf;
    }

    // DATA NASCIMENTO
    if (!this.form.data_nascimento) {
      this.erros.data_nascimento = 'Data de nascimento é obrigatória.';
      invalido = true;
    }

    // ESTADO CIVIL
    if (!this.form.estado_civil) {
      this.erros.estado_civil = 'Selecione o estado civil.';
      invalido = true;
    }

    // SEXO
    if (!this.form.sexo) {
      this.erros.sexo = 'Selecione o sexo.';
      invalido = true;
    }

    // NOME DA MÃE
    if (!this.form.nome_mae?.trim()) {
      this.erros.nome_mae = 'Nome da mãe é obrigatório.';
      invalido = true;
    } else if (!nomeRegex.test(this.form.nome_mae)) {
      this.erros.nome_mae = 'Nome inválido.';
      invalido = true;
    }

    // NOME DO PAI
    if (this.form.nome_pai && !nomeRegex.test(this.form.nome_pai)) {
      this.erros.nome_pai = 'Nome inválido.';
      invalido = true;
    }

    // PARAR SE TIVER ERROS
    if (invalido) return;

    // EMITIR PARA O COMPONENTE PAI SALVAR
    this.create.emit(this.form);

    // MODAL SUCESSO

      this.fechar();
            
      this.snackbar.success('Funcionário cadastrado com sucesso.');
      
  }

  // ============================================================
  fechar() {
    this.close.emit();
  }
}
