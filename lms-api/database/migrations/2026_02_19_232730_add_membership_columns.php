<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('members', function (Blueprint $table) {
            $table->string('membership_type')->default('Regular'); // Regular, Silver, Gold, Platinum
        });

        Schema::table('book_lendings', function (Blueprint $table) {
            $table->date('due_date')->nullable();
            $table->decimal('fine_amount', 8, 2)->default(0.00); 
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('members', function (Blueprint $table) {
            $table->dropColumn('membership_type');
        });

        Schema::table('book_lendings', function (Blueprint $table) {
            $table->dropColumn(['due_date', 'fine_amount']);
        });
    }
};
