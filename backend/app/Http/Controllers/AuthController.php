<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use App\Models\User;

class AuthController extends Controller
{
    /**
     * Login e geração de token
     * 
     * body params: username, password. 
     * Retorna token de autenticação para colocar no header Authorization: Bearer {token}.
     * 
     *   {
	* "message": "Login realizado com sucesso",
	* "token": "1|ebqWFeLyGDXZssATu6OS7yfJ2VMUXIfVQJAikN0kff44544b",
	* "user": {
	*	"id": 1,
	*	"name": "João Ventura",
	*	"email": "ventura@example.com",
	*	"email_verified_at": null,
	*	"created_at": "2025-11-27T01:26:22.000000Z",
	*	"updated_at": "2025-11-27T01:26:22.000000Z",
	*	"username": "ventura",
	*	"nivel_permissao": "administrador"
	*}
    *}
     */
    
    public function login(Request $request)
    {
        // Validação
        $request->validate([
            'username' => 'required|string',
            'password' => 'required|string',
        ]);

        // Busca usuário apenas pelo username
        $user = User::where('username', $request->username)->first();

        // Verifica credenciais
        if (!$user || !Hash::check($request->password, $user->password)) {
            return response()->json(['message' => 'Credenciais inválidas'], 401);
        }

        // Remove tokens antigos (boa prática)
        $user->tokens()->delete();

        // Gera novo token
        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'message' => 'Login realizado com sucesso',
            'token' => $token,
            'user' => $user
        ], 200);
    }

    /**
     * Retorna dados do usuário autenticado
     */
    public function me(Request $request)
    {
        return response()->json($request->user());
    }

    /**
     * Logout
     */
    public function logout(Request $request)
    {
        // Apaga apenas o token atual
        $request->user()->currentAccessToken()->delete();

        return response()->json(['message' => 'Logout realizado com sucesso']);
    }
}
