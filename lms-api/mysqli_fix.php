<?php
$mysqli = new mysqli("127.0.0.1", "root", "", "lms_db");

if ($mysqli->connect_errno) {
    echo "Failed to connect to MySQL: " . $mysqli->connect_error;
    exit();
}

echo "Connected.\n";
$queries = [
    "ALTER TABLE books ADD COLUMN book_name VARCHAR(255) AFTER id",
    "ALTER TABLE books ADD COLUMN book_code VARCHAR(255) UNIQUE AFTER book_name",
    "ALTER TABLE books ADD COLUMN price DECIMAL(8,2) AFTER author",
    "ALTER TABLE books ADD COLUMN category VARCHAR(255) AFTER price"
];

foreach ($queries as $query) {
    if ($mysqli->query($query)) {
        echo "Query success: $query\n";
    } else {
        echo "Query failed: " . $mysqli->error . "\n";
    }
}

$mysqli->close();
echo "Done.";
