<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // Admin user
        User::create([
            'username' => 'admin',
            'password' => 'admin123',
            'full_name' => 'System Administrator',
            'role' => 'admin',
            'position' => null,
            'status' => 'active',
        ]);

        // Cashier staff (3 accounts)
        User::create([
            'username' => 'cashier1',
            'password' => 'staff123',
            'full_name' => 'Cashier Staff 1',
            'role' => 'staff',
            'position' => 'cashier',
            'status' => 'active',
        ]);

        User::create([
            'username' => 'cashier2',
            'password' => 'staff123',
            'full_name' => 'Cashier Staff 2',
            'role' => 'staff',
            'position' => 'cashier',
            'status' => 'active',
        ]);

        User::create([
            'username' => 'cashier3',
            'password' => 'staff123',
            'full_name' => 'Cashier Staff 3',
            'role' => 'staff',
            'position' => 'cashier',
            'status' => 'active',
        ]);

        // Registrar staff (6 accounts)
        User::create([
            'username' => 'registrar1',
            'password' => 'staff123',
            'full_name' => 'Registrar Staff 1',
            'role' => 'staff',
            'position' => 'registrar',
            'status' => 'active',
        ]);

        User::create([
            'username' => 'registrar2',
            'password' => 'staff123',
            'full_name' => 'Registrar Staff 2',
            'role' => 'staff',
            'position' => 'registrar',
            'status' => 'active',
        ]);

        User::create([
            'username' => 'registrar3',
            'password' => 'staff123',
            'full_name' => 'Registrar Staff 3',
            'role' => 'staff',
            'position' => 'registrar',
            'status' => 'active',
        ]);

        User::create([
            'username' => 'registrar4',
            'password' => 'staff123',
            'full_name' => 'Registrar Staff 4',
            'role' => 'staff',
            'position' => 'registrar',
            'status' => 'active',
        ]);

        User::create([
            'username' => 'registrar5',
            'password' => 'staff123',
            'full_name' => 'Registrar Staff 5',
            'role' => 'staff',
            'position' => 'registrar',
            'status' => 'active',
        ]);

        User::create([
            'username' => 'registrar6',
            'password' => 'staff123',
            'full_name' => 'Registrar Staff 6',
            'role' => 'staff',
            'position' => 'registrar',
            'status' => 'active',
        ]);

        // Security guard (uses security_code PIN at kiosk to authorize priority tickets)
        User::create([
            'username' => 'security1',
            'password' => 'security123',
            'full_name' => 'Security Guard 1',
            'role' => 'security',
            'position' => null,
            'status' => 'active',
            'security_code' => '1234',
        ]);

        User::create([
            'username' => 'security2',
            'password' => 'security123',
            'full_name' => 'Security Guard 2',
            'role' => 'security',
            'position' => null,
            'status' => 'active',
            'security_code' => '5678',
        ]);
    }
}
