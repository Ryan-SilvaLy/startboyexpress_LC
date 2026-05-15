<?php

namespace App\Http\Controllers;

use App\Models\DadosBancarios;
use Illuminate\Http\Request;

class DadosBancariosController extends Controller
{
    /**
     * Listar todos os registros de dados bancários
     */
    public function index()
    {
        return response()->json(DadosBancarios::with('user')->get(), 200);
    }

    /**
     * Criar um novo registro de dados bancários
     */
    public function store(Request $request)
    {
        $data = $request->validate([
            'user_id'        => 'required|exists:users,id',
            'nome_conta'     => 'required|string|max:255',
            'pix'            => 'nullable|string|max:255',
            'agencia'        => 'nullable|string|max:50',
            'conta_corrente' => 'nullable|string|max:50',
            'correntista'    => 'required|string|max:255',
        ]);

        $dados = DadosBancarios::create($data);

        return response()->json($dados, 201);
    }

    /**
     * Mostrar um registro específico
     */
    public function show($id)
    {
        $dados = DadosBancarios::with('user')->findOrFail($id);

        return response()->json($dados, 200);
    }

    /**
     * Atualizar um registro de dados bancários
     */
    public function update(Request $request, $id)
    {
        $dados = DadosBancarios::findOrFail($id);

        $data = $request->validate([
            'user_id'        => 'sometimes|exists:users,id',
            'nome_conta'     => 'sometimes|string|max:255',
            'pix'            => 'nullable|string|max:255',
            'agencia'        => 'nullable|string|max:50',
            'conta_corrente' => 'nullable|string|max:50',
            'correntista'    => 'sometimes|string|max:255',
        ]);

        $dados->update($data);

        return response()->json($dados, 200);
    }

    /**
     * Excluir um registro de dados bancários
     */
    public function destroy($id)
    {
        $dados = DadosBancarios::findOrFail($id);

        $dados->delete();

        return response()->json(['message' => 'Registro removido com sucesso.'], 200);
    }
}
