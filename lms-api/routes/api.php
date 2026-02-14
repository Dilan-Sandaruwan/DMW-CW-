<?php

use App\Http\Controllers\Api\AuthController;
use Illuminate\Support\Facades\Route;

// Add this line
Route::post('/login', [AuthController::class, 'login']);