<?php
$host = '127.0.0.1';
$db   = 'lms_db';
$user = 'root';
$pass = '';
$charset = 'utf8mb4';

$dsn = "mysql:host=$host;dbname=$db;charset=$charset";
$options = [
    PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    PDO::ATTR_EMULATE_PREPARES   => false,
];

try {
     $pdo = new PDO($dsn, $user, $pass, $options);
     
     echo "Checking 'books' table structure...\n";
     $stmt = $pdo->query("DESCRIBE books");
     $columns = $stmt->fetchAll();
     
     $has_book_code = false;
     foreach ($columns as $column) {
         echo "Field: " . $column['Field'] . "\n";
         if ($column['Field'] === 'book_code') {
             $has_book_code = true;
         }
     }
     
     if (!$has_book_code) {
         echo "Adding 'book_code' column...\n";
         // We'll try to recreate the table structure correctly if it's way off, 
         // but let's just try to add the missing columns one by one.
         $pdo->exec("ALTER TABLE books ADD COLUMN book_name VARCHAR(255) AFTER id");
         $pdo->exec("ALTER TABLE books ADD COLUMN book_code VARCHAR(255) UNIQUE AFTER book_name");
         $pdo->exec("ALTER TABLE books ADD COLUMN price DECIMAL(8,2) AFTER author");
         $pdo->exec("ALTER TABLE books ADD COLUMN category VARCHAR(255) AFTER price");
         echo "Columns added successfully!\n";
     } else {
         echo "Column 'book_code' already exists.\n";
     }

} catch (\PDOException $e) {
     echo "Error: " . $e->getMessage() . "\n";
}
