<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('servicos', function (Blueprint $table) {
            $table->id();

            // Serviço SEMPRE pertence a uma rota
            $table->foreignId('rota_id')
                  ->constrained('rotas')
                  ->onDelete('cascade');

            // Cliente solicitante (obrigatório)
            $table->foreignId('cliente_id')
                  ->constrained('clientes')
                  ->onDelete('cascade');

            // Motoboy responsável (obrigatório)
            $table->foreignId('funcionario_id')
                  ->constrained('funcionarios')
                  ->onDelete('cascade');

            // Nome do solicitante (para aparecer no recibo)
            $table->string('solicitante_nome');

            // Observação do serviço
            $table->text('observacao')->nullable();
            
           // Status do serviço
            $table->string('status', 20)->default('pendente');

            // ===== CAMPOS DE RECIBO / PAGAMENTO =====
            $table->string('numero_recibo', 10)->nullable();
            $table->timestamp('data_recibo')->nullable();
            $table->string('a_pagar', 20)->nullable();

            $table->foreignId('dados_bancarios_id')
                ->nullable()
                ->constrained('dados_bancarios')
                ->nullOnDelete();

            $table->timestamp('data_pagamento')->nullable();
            $table->decimal('descontos', 10, 2)->default(0);
            $table->decimal('outras_despesas', 10, 2)->default(0);

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('servicos');
    }
};
