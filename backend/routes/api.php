<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

// Controllers
use App\Http\Controllers\UserController;
use App\Http\Controllers\DadosBancariosController;
use App\Http\Controllers\ClienteController;
use App\Http\Controllers\FuncionarioController;
use App\Http\Controllers\RotaController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\ServicoController;


/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
| Aqui ficam todas as rotas da API.
| Elas são carregadas pelo RouteServiceProvider dentro do grupo "api".
|--------------------------------------------------------------------------
*/

// Rotas públicas. Rota de login publica.
Route::post('/login', [AuthController::class, 'login']);
Route::get('/recibos/{numero}/pdf', [ServicoController::class, 'gerarPdf']);
// Route::post('/users', [UserController::class, 'store']); 

// Protege as rotas.
Route::middleware('auth:sanctum')->group(function () {

    // Rotas de autenticação protegidas.
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);

    // ------------------------------
    // Rotas de Usuários
    // ------------------------------
    Route::prefix('users')->group(function () {
        Route::get('/', [UserController::class, 'index']);    
        Route::post('/', [UserController::class, 'store']); 
        Route::get('/{id}', [UserController::class, 'show']);    
        Route::put('/{id}', [UserController::class, 'update']);   
        Route::delete('/{id}', [UserController::class, 'destroy']); 
    });

    // ------------------------------
    // Rotas de Dados Bancários
    // ------------------------------
    Route::prefix('dados-bancarios')->group(function () {
        Route::get('/', [DadosBancariosController::class, 'index']);
        Route::post('/', [DadosBancariosController::class, 'store']);
        Route::get('/{id}', [DadosBancariosController::class, 'show']);
        Route::put('/{id}', [DadosBancariosController::class, 'update']);
        Route::delete('/{id}', [DadosBancariosController::class, 'destroy']);
    });

    // ------------------------------
    // Rotas de Clientes
    // ------------------------------
    Route::prefix('clientes')->group(function () {
        Route::get('/', [ClienteController::class, 'index']);
        Route::post('/', [ClienteController::class, 'store']);
        Route::get('/{id}', [ClienteController::class, 'show']);
        Route::put('/{id}', [ClienteController::class, 'update']);
        Route::delete('/{id}', [ClienteController::class, 'destroy']);
    });

    // ------------------------------
    // Rotas de Funcionários
    // ------------------------------
    Route::prefix('funcionarios')->group(function () {
        Route::get('/', [FuncionarioController::class, 'index']);
        Route::post('/', [FuncionarioController::class, 'store']);
        Route::get('/{id}', [FuncionarioController::class, 'show']);
        Route::put('/{id}', [FuncionarioController::class, 'update']);
        Route::delete('/{id}', [FuncionarioController::class, 'destroy']);
    });


// ------------------------------
// Rotas de Rotas (entregas)
// ------------------------------

Route::prefix('rotas')->group(function () {
    Route::get('/', [RotaController::class, 'index']);
    Route::post('/', [RotaController::class, 'store']);
    Route::get('/{id}', [RotaController::class, 'show']);
    Route::put('/{id}', [RotaController::class, 'update']);
    Route::delete('/{id}', [RotaController::class, 'destroy']);
});


// ------------------------------
// Endpoint de Serviços
// ------------------------------

Route::prefix('servicos')->group(function () {
    Route::get('/status-concluidos', [ServicoController::class, 'getConcluidos']);
    Route::post('/gerar-recibo', [ServicoController::class, 'gerarRecibo']);
    Route::get('/recibos', [ServicoController::class, 'getRecibos']);
    Route::get('/clientes/{clienteId}/recibos', [ServicoController::class, 'getRecibosPorCliente']);
    Route::put('/recibos/{numero}/pagar', [ServicoController::class, 'pagar']);
    Route::patch('/recibos/{id}/remover-servico', [ServicoController::class, 'removerServicoDoRecibo']);

    // ✅ NOVA ROTA (cancelar recibo)
    Route::delete('/recibos/{numero}', [ServicoController::class, 'cancelarRecibo']);

    Route::get('/', [ServicoController::class, 'index']);
    Route::post('/', [ServicoController::class, 'store']);
    Route::get('/{id}', [ServicoController::class, 'show']);
    Route::put('/{id}', [ServicoController::class, 'update']);
    Route::delete('/{id}', [ServicoController::class, 'destroy']);
});


});
