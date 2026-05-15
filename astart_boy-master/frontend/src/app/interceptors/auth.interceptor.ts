import { HttpInterceptorFn } from '@angular/common/http';

export const authInterceptor: HttpInterceptorFn = (req, next) => {  
/**
 * Interceptor global de autenticação para requisições HTTP.
 *
 * Esta função intercepta todas as requisições feitas pelo HttpClient
 * e adiciona automaticamente o header Authorization com o token JWT
 * armazenado no localStorage, caso ele exista.
 *
 * Funcionalidade:
 * - Pega o token do localStorage (`auth_token`).
 * - Se existir token, clona a requisição original adicionando o header:
 *     Authorization: Bearer <token>
 * - Caso não exista token, a requisição é enviada normalmente sem alterações.
 *
 * Isso garante que todas as requisições que necessitam de autenticação
 * enviem automaticamente o token, enquanto requisições públicas
 * (como login ou cadastro) continuam funcionando sem problemas.
 *
 * @param req - A requisição HTTP original.
 * @param next - O próximo manipulador de requisição no pipeline.
 * @returns Um Observable da requisição processada.
 */

  const token = localStorage.getItem('auth_token');

  if (token) {
    req = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });
  }

  return next(req);
};
