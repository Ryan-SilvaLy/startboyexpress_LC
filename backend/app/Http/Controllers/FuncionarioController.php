<?php

namespace App\Http\Controllers;

use App\Models\Funcionario;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class FuncionarioController extends Controller
{
    public function index()
    {
        return response()->json(Funcionario::all(), 200);
    }

    public function store(Request $request)
    {
       
    try {
        $data = $request->validate([
            'nome_completo'         => 'required|string|max:255',
            'data_admissao'         => 'required|date',
            'data_desligamento'     => 'nullable|date',
            'cargo'                 => 'required|string|max:255',
            // 'codigo_funcionario'    => 'required|string|max:50|unique:funcionarios,codigo_funcionario',
            'endereco_completo'     => 'required|string|max:500',
            'rg'                    => 'required|string|max:20',
            'cpf'                   => 'required|string|max:14|unique:funcionarios,cpf',
            'data_nascimento'       => 'required|date',
            'estado_civil'          => 'nullable|string|max:50',
            'sexo'                  => 'nullable|string|max:20',
            'nome_mae'              => 'nullable|string|max:255',
            'nome_pai'              => 'nullable|string|max:255',
            'tipo_carteira_motorista'=> 'nullable|string|max:5',
        ]);

        $funcionario = Funcionario::create($data);

        return response()->json($funcionario, 201);

    } catch (\Illuminate\Validation\ValidationException $e) {
        // Retorna os erros de validação
        return response()->json([
            'status' => 'erro',
            'mensagem' => 'Erro de validação',
            'erros' => $e->errors()
        ], 422);
    } catch (\Exception $e) {
        // Log do erro no Laravel
        Log::error('Erro ao criar funcionário: ' . $e->getMessage(), [
            'trace' => $e->getTraceAsString()
        ]);

        // Retorna um JSON amigável com o erro
        return response()->json([
            'status' => 'erro',
            'mensagem' => 'Ocorreu um erro ao criar o funcionário',
            'detalhes' => $e->getMessage()
        ], 500);
    }

}

    public function show($id)
    {
        $funcionario = Funcionario::findOrFail($id);

        return response()->json($funcionario, 200);
    }

    public function update(Request $request, $id)
    {
        $funcionario = Funcionario::findOrFail($id);

        $data = $request->validate([
            'user_id'               => 'nullable|exists:users,id',
            'nome_completo'         => 'sometimes|string|max:255',
            'data_admissao'         => 'sometimes|date',
            'data_desligamento'     => 'nullable|date',
            'cargo'                 => 'sometimes|string|max:255',
            // 'codigo_funcionario'    => 'sometimes|string|max:50|unique:funcionarios,codigo_funcionario,' . $id,
            'endereco_completo'     => 'sometimes|string|max:500',
            'rg'                    => 'sometimes|string|max:20',
            'cpf'                   => 'sometimes|string|max:14|unique:funcionarios,cpf,' . $id,
            'data_nascimento'       => 'sometimes|date',
            'estado_civil'          => 'nullable|string|max:50',
            'sexo'                  => 'nullable|string|max:20',
            'nome_mae'              => 'nullable|string|max:255',
            'nome_pai'              => 'nullable|string|max:255',
            'tipo_carteira_motorista' => 'nullable|string|max:5',
        ]);

        $funcionario->update($data);

        return response()->json($funcionario, 200);
    }

    public function destroy($id)
    {
        $funcionario = Funcionario::findOrFail($id);
        $funcionario->delete();

        return response()->json(['message' => 'Funcionário removido com sucesso'], 200);
    }
}
