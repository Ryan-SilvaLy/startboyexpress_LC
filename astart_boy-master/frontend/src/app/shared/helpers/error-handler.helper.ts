import { SnackbarService } from "../utils/snackbar.service";

export class ErrorHandlerHelper {

  static tratarErro(
    err: any,
    snackbar: SnackbarService,
    mensagemPadrao: string
  ) {
    const mensagem =
      err?.error?.message ||
      err?.error?.errors?.[Object.keys(err.error.errors || {})[0]]?.[0] ||
      mensagemPadrao;

    snackbar.error(mensagem);
  }
}
