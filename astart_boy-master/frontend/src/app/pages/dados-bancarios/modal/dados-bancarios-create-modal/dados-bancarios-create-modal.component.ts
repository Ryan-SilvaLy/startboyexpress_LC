import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DadosBancarios } from '../../../../models/dados-bancarios.model';
import { AuthenticationService } from '../../../../services/authentication.service';
import { SnackbarService } from '../../../../shared/utils/snackbar.service';


@Component({
  selector: 'app-dados-bancarios-create-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './dados-bancarios-create-modal.component.html',
  styleUrl: './dados-bancarios-create-modal.component.scss'
})
export class DadosBancariosCreateModalComponent {

  @Output() close = new EventEmitter<void>();
  @Output() create = new EventEmitter<Partial<DadosBancarios>>();

  constructor(
    private authService: AuthenticationService,
    private snackbar: SnackbarService
  ) {}

  // =======================================================
  // FORM DATA
  // =======================================================
  form: Partial<DadosBancarios> = {
    user_id: null!,
    nome_conta: '',
    pix: '',
    agencia: '',
    conta_corrente: '',
    correntista: ''
  };

  carregandoUsuario = true;

  ngOnInit() {
    this.authService.getMe().subscribe({
      next: (user) => {
        this.form.user_id = user.id;
        this.carregandoUsuario = false;
      },
      error: () => {
        this.snackbar.error('Erro ao buscar usuário logado.');
        this.carregandoUsuario = false;
      }
    });
  }

  // =======================================================
  // ERROS DE VALIDAÇÃO (PADRÃO DO BASE)
  // =======================================================
  erros = {
    nome_conta: '',
    pix: '',
    agencia: '',
    conta_corrente: '',
    correntista: ''
  };

  fechar() {
    this.close.emit();
  }

  // =======================================================
  // VALIDAR E ENVIAR
  // =======================================================
  enviar() {

    this.erros = {
      nome_conta: '',
      pix: '',
      agencia: '',
      conta_corrente: '',
      correntista: ''
    };

    let invalido = false;

    if (!this.form.nome_conta?.trim()) {
      this.erros.nome_conta = "Selecione um banco.";
      invalido = true;
    }

    if (this.form.pix && this.form.pix.length < 3) {
      this.erros.pix = "Chave Pix inválida.";
      invalido = true;
    }

    if (!this.form.agencia?.trim()) {
      this.erros.agencia = "A agência é obrigatória.";
      invalido = true;
    }

    if (!this.form.conta_corrente?.trim()) {
      this.erros.conta_corrente = "A conta corrente é obrigatória.";
      invalido = true;
    }

    if (!this.form.correntista?.trim()) {
      this.erros.correntista = "O nome do correntista é obrigatório.";
      invalido = true;
    }

    if (invalido) return;

    this.create.emit(this.form);
    this.snackbar.success('Dados bancários cadastrados com sucesso.');
      this.fechar();
  }

  // =======================================================
  // MÁSCARAS
  // =======================================================

  mascaraAgencia(event: any) {
    let v = event.target.value.replace(/\D/g, '');
    v = v.slice(0, 4);
    event.target.value = v;
    this.form.agencia = v;
  }

  mascaraContaCorrente(event: any) {
    let v = event.target.value.replace(/\D/g, '');

    if (v.length > 1) {
      v = v.slice(0, -1) + '-' + v.slice(-1);
    }

    event.target.value = v;
    this.form.conta_corrente = v;
  }

  mascaraPix(event: any) {
    let v = event.target.value;

    const num = v.replace(/\D/g, '');

    // CPF
    if (num.length === 11) {
      v = num.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
    }
    // CNPJ
    else if (num.length === 14) {
      v = num.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, "$1.$2.$3/$4-$5");
    }
    // Telefone
    else if (num.length >= 8 && num.length <= 11) {
      let t = num;
      if (t.length > 2) t = '(' + t.slice(0, 2) + ') ' + t.slice(2);
      if (t.length > 9) t = t.slice(0, 9) + '-' + t.slice(9);
      v = t;
    }

    event.target.value = v;
    this.form.pix = v;
  }

  validarPix() {
  const pix = this.form.pix?.trim() || "";

  // Se tem letra, ele provavelmente está digitando um email
  const temLetras = /[A-Za-z]/.test(pix);

  // Email válido precisa ter @ e .
  const formatoEmailInvalido = temLetras && (!pix.includes("@") || !pix.includes("."));

  if (formatoEmailInvalido) {
    this.erros.pix = "Se a chave for um email, coloque um endereço válido (ex: nome@dominio.com).";
  } else {
    this.erros.pix = "";
  }
}

}
