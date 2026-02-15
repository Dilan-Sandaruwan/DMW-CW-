<?php
$pdo = new PDO('mysql:host=127.0.0.1;dbname=lms_db', 'root', '');
$pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

echo "Connected.\n";
try {
    $pdo->exec("ALTER TABLE books ADD COLUMN book_name VARCHAR(255) AFTER id");
    echo "Added book_name.\n";
} catch (Exception $e) {}

try {
    $pdo->exec("ALTER TABLE books ADD COLUMN book_code VARCHAR(255) UNIQUE AFTER book_name");
    echo "Added book_code.\n";
} catch (Exception $e) {}

try {
    $pdo->exec("ALTER TABLE books ADD COLUMN price DECIMAL(8,2) AFTER author");
    echo "Added price.\n";
} catch (Exception $e) {}

try {
    $pdo->exec("ALTER TABLE books ADD COLUMN category VARCHAR(255) AFTER price");
    echo "Added category.\n";
} catch (Exception $e) {}

echo "Done.";
