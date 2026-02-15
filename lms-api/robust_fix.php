<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

try {
    echo "Checking table 'books'...\n";
    if (!Schema::hasTable('books')) {
        echo "Creating 'books' table...\n";
        Schema::create('books', function ($table) {
            $table->id();
            $table->string('book_name');
            $table->string('book_code')->unique();
            $table->string('author');
            $table->decimal('price', 8, 2);
            $table->string('category');
            $table->integer('quantity')->default(1);
            $table->timestamps();
        });
        echo "Table created!\n";
    } else {
        echo "Table exists. Checking columns...\n";
        $columns_to_add = [
            'book_name' => 'string',
            'book_code' => 'string',
            'price' => 'decimal',
            'category' => 'string'
        ];
        
        foreach ($columns_to_add as $col => $type) {
            if (!Schema::hasColumn('books', $col)) {
                echo "Adding column '$col'...\n";
                Schema::table('books', function ($table) use ($col, $type) {
                    if ($col == 'book_name') $table->string('book_name')->after('id');
                    if ($col == 'book_code') $table->string('book_code')->unique()->after('book_name');
                    if ($col == 'price') $table->decimal('price', 8, 2)->after('author');
                    if ($col == 'category') $table->string('category')->after('price');
                });
                echo "Column '$col' added!\n";
            }
        }
    }
    echo "Final check: " . implode(', ', Schema::getColumnListing('books')) . "\n";
} catch (\Exception $e) {
    echo "Error: " . $e->getMessage() . "\n";
}
