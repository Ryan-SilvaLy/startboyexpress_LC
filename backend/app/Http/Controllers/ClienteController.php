<?php

namespace App\Http\Controllers;

use App\Models\Cliente;
use Illuminate\Http\Request;

class ClienteController extends Controller
{
    /**
     * Listar todos os clientes
     */
    public function index()
    {
        return response()->json(Cliente::all(), 200);
    }

    /**
     * Criar um novo cliente
     */
    public function store(Request $request)
    {
        $data = $request->validate([
            'nome_cliente'        => 'nullable|string|max:120',
            'endereco'            => 'nullable|string|max:120',
            'bairro'              => 'nullable|string|max:50',
            'estado'              => 'nullable|string|max:2',
            'cidade'              => 'nullable|string|max:50',
            'cep'                 => 'nullable|string|max:20',
            'inscricao_estadual'  => 'nullable|string|max:30',
            'cnpj'                => 'nullable|string|max:30',
            'cpf'                 => 'nullable|string|max:20',
            'email'               => 'nullable|email',
            'telefone_principal'  => 'nullable|string|max:50',
            'observacoes'         => 'nullable|string',
        ]);

        $cliente = Cliente::create($data);

        return response()->json($cliente, 201);
    }

    /**
     * Mostrar um cliente específico
     */
    public function show($id)
    {
        $cliente = Cliente::findOrFail($id);

        return response()->json($cliente, 200);
    }

    /**
     * Atualizar um cliente
     */
    public function update(Request $request, $id)
    {
        $cliente = Cliente::findOrFail($id);

        $data = $request->validate([
            'nome_cliente'        => 'nullable|string|max:120',
            'endereco'            => 'nullable|string|max:120',
            'bairro'              => 'nullable|string|max:50',
            'estado'              => 'nullable|string|max:2',
            'cidade'              => 'nullable|string|max:50',
            'cep'                 => 'nullable|string|max:20',
            'inscricao_estadual'  => 'nullable|string|max:30',
            'cnpj'                => 'nullable|string|max:30',
            'cpf'                 => 'nullable|string|max:20',
            'email'               => 'nullable|email',
            'telefone_principal'  => 'nullable|string|max:50',
            'observacoes'         => 'nullable|string',
        ]);

        $cliente->update($data);

        return response()->json($cliente, 200);
    }

    /**
     * Excluir um cliente
     */
    public function destroy($id)
    {
        $cliente = Cliente::findOrFail($id);

        $cliente->delete();

        return response()->json(['message' => 'Cliente removido com sucesso.'], 200);
    }
}