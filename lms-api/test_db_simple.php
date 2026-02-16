<?php
$servername = "127.0.0.1";
$username = "root";
$password = "";
$dbname = "lms_db";

$conn = new mysqli($servername, $username, $password, $dbname);

if ($conn->connect_error) {
    die("Connection failed: " . $conn->connect_error);
}

$sql = "SELECT id, email FROM admins WHERE email = 'admin@lms.local'";
$result = $conn->query($sql);

if ($result->num_rows > 0) {
    while($row = $result->fetch_assoc()) {
        echo "id: " . $row["id"]. " - Email: " . $row["email"]. "\n";
    }
} else {
    echo "0 results for admin@lms.local\n";
}
$conn->close();
?>
