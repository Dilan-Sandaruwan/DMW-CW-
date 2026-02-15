<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use Illuminate\Support\Facades\Schema;

try {
    echo "Dropping books table...\n";
    Schema::dropIfExists('books');
    echo "Running migration for books table...\n";
    \Illuminate\Support\Facades\Artisan::call('migrate', [
        '--path' => 'database/migrations/2026_02_14_082643_create_books_table.php',
        '--force' => true
    ]);
    echo \Illuminate\Support\Facades\Artisan::output();
    echo "Done!\n";
} catch (\Exception $e) {
    echo "Error: " . $e->getMessage() . "\n";
}
