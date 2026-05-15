<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('clientes', function (Blueprint $table) {
            $table->string('nome_cliente')->nullable()->change();
            $table->string('endereco')->nullable()->change();
            $table->string('bairro')->nullable()->change();
            $table->string('estado')->nullable()->change();
            $table->string('cidade')->nullable()->change();
            $table->string('cep')->nullable()->change();
            $table->string('inscricao_estadual')->nullable()->change();
            $table->string('cnpj')->nullable()->change();
            $table->string('cpf')->nullable()->change();
            $table->string('email')->nullable()->change();
            $table->string('telefone_principal')->nullable()->change();
            $table->text('observacoes')->nullable()->change();
        });
    }

    public function down(): void
    {
        Schema::table('clientes', function (Blueprint $table) {
            $table->string('nome_cliente')->nullable(false)->change();
            $table->string('endereco')->nullable(false)->change();
            $table->string('bairro')->nullable(false)->change();
            $table->string('estado')->nullable(false)->change();
            $table->string('cidade')->nullable(false)->change();
            $table->string('cep')->nullable(false)->change();
            $table->string('inscricao_estadual')->nullable(false)->change();
            $table->string('cnpj')->nullable(false)->change();
            $table->string('cpf')->nullable(false)->change();
            $table->string('email')->nullable(false)->change();
            $table->string('telefone_principal')->nullable(false)->change();
            $table->text('observacoes')->nullable(false)->change();
        });
    }
};