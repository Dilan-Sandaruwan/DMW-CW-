<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\BookController;
use App\Http\Controllers\BookLendingController;
use App\Http\Controllers\UserController;
use Illuminate\Support\Facades\Route;

// Auth Routes
Route::post('/login', [AuthController::class, 'login']);

// User Management Routes
Route::get('/users', [UserController::class, 'index']);
Route::get('/users/search/{nic}', [UserController::class, 'searchByNic']);
Route::post('/users', [UserController::class, 'store']);
Route::put('/users/{id}', [UserController::class, 'update']);
Route::delete('/users/{id}', [UserController::class, 'destroy']);

// Book Management Routes
Route::get('/books/search', [BookController::class, 'search']);
Route::apiResource('books', BookController::class);

// Lending Routes
Route::post('/lending', [BookLendingController::class, 'store']);
Route::put('/lending/return/{id}', [BookLendingController::class, 'returnBook']);

// Membership Routes
Route::put('/users/{id}/membership', [UserController::class, 'updateMembership']);

// Dashboard Routes
Route::get('/dashboard/stats', [\App\Http\Controllers\DashboardController::class, 'getStats']);
