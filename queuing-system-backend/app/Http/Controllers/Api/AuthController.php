<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\ServiceLog;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;

class AuthController extends Controller
{
    // Register new user (admin only)
    public function register(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'username' => 'required|string|max:50|unique:users',
            'password' => 'required|string|min:6',
            'full_name' => 'required|string|max:100',
            'role' => 'required|in:admin,staff,security',
            'position' => 'nullable|in:cashier,registrar',
            'security_code' => 'nullable|required_if:role,security|string|max:20',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $data = [
            'username' => $request->username,
            'password' => $request->password,
            'full_name' => $request->full_name,
            'role' => $request->role,
            'position' => $request->position,
            'status' => 'active'
        ];

        // Security users get a security_code (PIN for kiosk priority authorization)
        if ($request->role === 'security' && $request->security_code) {
            $data['security_code'] = $request->security_code;
        }

        $user = User::create($data);

        // Log the action
        ServiceLog::create([
            'user_id' => $user->user_id,
            'action' => 'User registered: ' . $user->username,
            'created_at' => now()
        ]);

        return response()->json([
            'message' => 'User registered successfully',
            'user' => $user
        ], 201);
    }

    // Login
    public function login(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'username' => 'required|string',
            'password' => 'required|string',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $user = User::where('username', $request->username)->first();

        if (!$user || $request->password !== $user->password) {
            return response()->json(['message' => 'Invalid credentials'], 401);
        }

        if ($user->status !== 'active') {
            return response()->json(['message' => 'Account is inactive'], 403);
        }

        $token = $user->createToken('auth_token')->plainTextToken;

        // Log the action
        ServiceLog::create([
            'user_id' => $user->user_id,
            'action' => 'User logged in: ' . $user->username,
            'created_at' => now()
        ]);

        return response()->json([
            'message' => 'Login successful',
            'user' => $user,
            'token' => $token
        ], 200);
    }

    // Logout
    public function logout(Request $request)
    {
        $user = $request->user();
        
        // Log the action
        ServiceLog::create([
            'user_id' => $user->user_id,
            'action' => 'User logged out: ' . $user->username,
            'created_at' => now()
        ]);

        $request->user()->currentAccessToken()->delete();

        return response()->json(['message' => 'Logout successful'], 200);
    }

    // Get current user
    public function me(Request $request)
    {
        return response()->json($request->user());
    }
}