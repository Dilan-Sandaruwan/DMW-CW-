<?php

namespace Database\Seeders;

use App\Models\Admin;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // Check if admin already exists to prevent duplicate entry error if run multiple times
        if (!Admin::where('email', 'admin@lms.local')->exists()) {
            Admin::create([
                'name' => 'Admin User',
                'email' => 'admin@lms.local',
                'password' => Hash::make('password'),
            ]);
        }
    }
}
