<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\QueueController;
use App\Http\Controllers\Api\StaffController;
use App\Http\Controllers\Api\KpiController;


Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);


Route::post('/queue/generate', [QueueController::class, 'generateTicket']);
Route::get('/queue/waiting', [QueueController::class, 'getWaitingTickets']);
Route::post('/queue/verify-security', [QueueController::class, 'verifySecurityCode']);


Route::middleware('auth:sanctum')->group(function () {
    
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);

    
    Route::get('/queue', [QueueController::class, 'getAllTickets']);
    Route::post('/queue/call', [QueueController::class, 'callNextTicket']);
    Route::put('/queue/{id}/complete', [QueueController::class, 'completeTicket']);
    Route::put('/queue/{id}/cancel', [QueueController::class, 'cancelTicket']);

    // Staff management
    Route::get('/staff', [StaffController::class, 'index']);
    Route::get('/staff/{id}', [StaffController::class, 'show']);
    Route::put('/staff/{id}', [StaffController::class, 'update']);
    Route::delete('/staff/{id}', [StaffController::class, 'destroy']);
    Route::get('/staff/{id}/performance', [StaffController::class, 'getPerformance']);

    // KPI & Analytics
    Route::post('/kpi/generate', [KpiController::class, 'generateKpi']);
    Route::get('/kpi', [KpiController::class, 'index']);
    Route::get('/kpi/staff/{id}', [KpiController::class, 'getByStaff']);
    Route::get('/analytics/dashboard', [KpiController::class, 'getDashboardAnalytics']);
});