import { Routes } from '@angular/router';
import { LoginComponent } from './pages/login/login.component';
import { HomeComponent } from './pages/home/home.component';
import { ClienteComponent } from './pages/cliente/cliente.component'; 
import { FuncionarioComponent } from './pages/funcionario/funcionario.component';
import { authGuard } from './guards/auth.guard';
import { alreadyLoggedGuard } from './guards/already-logged.guard';
import { DadosBancariosComponent } from './pages/dados-bancarios/dados-bancarios.component';
import { RotasComponent } from './pages/rotas/rotas.component';
import { RankComponent } from './pages/rank/rank.component';
import { ContasAPagarComponent } from './pages/contas-a-pagar/contas-a-pagar.component';
import { UserComponent } from './pages/user/user.component';
import { RecibosComponent } from './pages/recibos/recibos.component';
import { EmitidosComponent } from './pages/contas-a-pagar/modals/emitidos/emitidos.component';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },

  { path: 'login', component: LoginComponent, canActivate: [alreadyLoggedGuard] },

  { path: 'banco', component: DadosBancariosComponent, canActivate: [authGuard] },

  { path: 'home', component: HomeComponent, canActivate: [authGuard] },

  { path: 'clientes', component: ClienteComponent, canActivate: [authGuard] },

  { path: 'funcionario', component: FuncionarioComponent, canActivate: [authGuard] },

  { path: 'rotas', component: RotasComponent, canActivate: [authGuard] },

  { path: 'rank', component: RankComponent, canActivate: [authGuard]},

  {
    path: 'contas-a-pagar',
    children: [
      {
        path: '',
        component: ContasAPagarComponent,
      },
      {
        path: 'emitidos',
        component: EmitidosComponent,
        
      }
    ],
    canActivate: [authGuard]
  },

  { path: 'user', component: UserComponent, canActivate: [authGuard] },

  { path: 'recibos', component: RecibosComponent, canActivate: [authGuard] },
];
