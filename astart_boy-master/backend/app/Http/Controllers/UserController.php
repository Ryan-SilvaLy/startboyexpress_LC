<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;


class UserController extends Controller
{
    /**
     * Listar todos os usuários
     */
    public function index()
    {
        return response()->json(User::all(), 200);
    }

    /**
     * Criar um novo usuário
     */
    public function store(Request $request)
    {

    try {

        $data = $request->validate([
            'name'             => 'required|string|max:255',
            'email'            => 'required|email|unique:users,email',
            'username'         => 'required|string|max:255|unique:users,username',
            'password'         => 'required|string|min:6',
            'nivel_permissao'  => 'sometimes|in:administrador,financeiro,motoboy,usuario',
        ]);

        // Se não vier nivel_permissao, define como 'usuario'
        if (!isset($data['nivel_permissao'])) {
            $data['nivel_permissao'] = 'usuario';
        }

        // Cria o usuário com a senha criptografada
        $data['password'] = Hash::make($data['password']);

        $user = User::create($data);

        return response()->json($user, 201);

        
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

    /**
     * Mostrar um usuário específico
     */
    public function show($id)
    {
        $user = User::findOrFail($id);

        return response()->json($user, 200);
    }

    /**
     * Atualizar um usuário
     */
    public function update(Request $request, $id)
    {
        /**
         * username - O campo username deve ser único na coluna username da tabela users
         * 
         */
        
        $user = User::findOrFail($id);

        $data = $request->validate([
            'name'             => 'sometimes|string|max:255',
            'email'            => 'sometimes|email|unique:users,email,' . $id,
            'username'         => 'sometimes|string|max:255|unique:users,username,' . $id,
            'password'         => 'sometimes|string|min:6',
            'nivel_permissao'  => 'sometimes|in:administrador,financeiro,motoboy,usuario',
        ]);

        // Se vier nova senha, criptografa
        if (isset($data['password'])) {
            $data['password'] = Hash::make($data['password']);
        }

        $user->update($data);

        return response()->json($user, 200);
    }

    /**
     * Excluir um usuário
     */
    public function destroy($id)
    {
        $user = User::findOrFail($id);

        $user->delete();

        return response()->json(['message' => 'Usuário removido com sucesso.'], 200);
    }
}
