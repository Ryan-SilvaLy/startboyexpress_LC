<?php

namespace App\Http\Controllers;

use App\Models\Rota;
use Illuminate\Http\Request;

class RotaController extends Controller
{
    /**
     * Listar todas as rotas
     */
    public function index()
    {
        $rotas = Rota::with([
            'cliente',
            'servicos.funcionario' // ✅ plural para Angular
        ])->get();

        return response()->json([
            'status' => 'success',
            'data' => $rotas
        ]);
    }

    /**
     * Criar nova rota
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'cliente_id'       => 'nullable|exists:clientes,id',
            'endereco_inicio'  => 'required|string|max:255',
            'endereco_fim'     => 'required|string|max:255',
            'tipo_entrega'     => 'required|string|max:50',
            'valor'            => 'required|numeric|min:0',
            'data_rota'       => 'required|date',
            'observacao'       => 'nullable|string'
        ]);

        $rota = Rota::create($validated);

        // Carrega relacionamento para retorno
        $rota->load([
            'cliente',
            'servicos.funcionario'
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'Rota criada com sucesso!',
            'data' => $rota
        ], 201);
    }

    /**
     * Mostrar rota específica
     */
    public function show($id)
    {
        $rota = Rota::with([
            'cliente',
            'servicos.funcionario'
        ])->find($id);

        if (!$rota) {
            return response()->json([
                'status' => 'error',
                'message' => 'Rota não encontrada.'
            ], 404);
        }

        return response()->json([
            'status' => 'success',
            'data' => $rota
        ]);
    }

    /**
     * Atualizar rota
     */
    public function update(Request $request, $id)
    {
        $rota = Rota::find($id);

        if (!$rota) {
            return response()->json([
                'status' => 'error',
                'message' => 'Rota não encontrada.'
            ], 404);
        }

        $validated = $request->validate([
            'cliente_id'       => 'nullable|exists:clientes,id',
            'endereco_inicio'  => 'string|max:255',
            'endereco_fim'     => 'string|max:255',
            'tipo_entrega'     => 'string|max:50',
            'valor'            => 'numeric|min:0',
            'data_rota'        => 'date', 
            'observacao'       => 'nullable|string'
        ]);

        $rota->update($validated);

        // Carrega relacionamento para retorno
        $rota->load([
            'cliente',
            'servicos.funcionario'
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'Rota atualizada com sucesso!',
            'data' => $rota
        ]);
    }

    /**
     * Deletar rota
     */
    public function destroy($id)
    {
        $rota = Rota::find($id);

        if (!$rota) {
            return response()->json([
                'status' => 'error',
                'message' => 'Rota não encontrada.'
            ], 404);
        }

        $rota->delete();

        return response()->json([
            'status' => 'success',
            'message' => 'Rota removida com sucesso!'
        ]);
    }
}
