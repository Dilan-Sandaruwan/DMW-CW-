<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use Illuminate\Support\Facades\DB;

try {
    echo "Deleting migration record...\n";
    DB::table('migrations')->where('migration', 'like', '%create_books_table%')->delete();
    echo "Record deleted. Running migrate...\n";
    \Illuminate\Support\Facades\Artisan::call('migrate', ['--force' => true]);
    echo \Illuminate\Support\Facades\Artisan::output();
    echo "Done!";
} catch (\Exception $e) {
    echo "Error: " . $e->getMessage() . "\n";
}
