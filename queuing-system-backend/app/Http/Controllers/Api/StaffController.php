<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\ServiceTransaction;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class StaffController extends Controller
{
    
    public function index()
    {
        $staff = User::where('role', 'staff')->get();
        return response()->json($staff);
    }

    
    public function show($id)
    {
        $staff = User::findOrFail($id);
        return response()->json($staff);
    }

    
    public function update(Request $request, $id)
    {
        $staff = User::findOrFail($id);

        $request->validate([
            'full_name' => 'sometimes|string|max:100',
            'position' => 'sometimes|in:cashier,registrar',
            'status' => 'sometimes|in:active,inactive',
            'password' => 'sometimes|string|min:6'
        ]);

        $data = $request->only(['full_name', 'position', 'status']);

        if ($request->has('password')) {
            $data['password'] = $request->password;
        }

        $staff->update($data);

        return response()->json([
            'message' => 'Staff updated successfully',
            'staff' => $staff
        ]);
    }

    
    public function destroy($id)
    {
        $staff = User::findOrFail($id);
        $staff->delete();

        return response()->json(['message' => 'Staff deleted successfully']);
    }

    
    public function getPerformance($staffId)
    {
        $transactions = ServiceTransaction::where('staff_id', $staffId)
            ->with('ticket')
            ->get();

        $totalTransactions = $transactions->count();
        $avgDuration = $transactions->avg('duration_seconds');

        $ratingCounts = [
            'Excellent' => $transactions->where('performance_rating', 'Excellent')->count(),
            'Very Good' => $transactions->where('performance_rating', 'Very Good')->count(),
            'Good' => $transactions->where('performance_rating', 'Good')->count(),
            'Fair' => $transactions->where('performance_rating', 'Fair')->count(),
            'Poor' => $transactions->where('performance_rating', 'Poor')->count(),
        ];

        return response()->json([
            'staff_id' => $staffId,
            'total_transactions' => $totalTransactions,
            'avg_duration_seconds' => round($avgDuration, 2),
            'rating_counts' => $ratingCounts,
            'transactions' => $transactions
        ]);
    }
}