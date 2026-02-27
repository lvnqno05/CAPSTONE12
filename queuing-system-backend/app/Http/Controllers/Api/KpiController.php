<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\KpiMonitoring;
use App\Models\ServiceTransaction;
use App\Models\QueueTicket;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class KpiController extends Controller
{
    
    public function generateKpi(Request $request)
    {
        $request->validate([
            'staff_id' => 'required|exists:users,user_id',
            'date_range_start' => 'required|date',
            'date_range_end' => 'required|date|after_or_equal:date_range_start'
        ]);

        $transactions = ServiceTransaction::where('staff_id', $request->staff_id)
            ->whereBetween('start_time', [$request->date_range_start, $request->date_range_end])
            ->get();

        $totalTransactions = $transactions->count();
        $avgServiceTime = $transactions->avg('duration_seconds');

        $excellentCount = $transactions->where('performance_rating', 'Excellent')->count();
        $verygoodCount = $transactions->where('performance_rating', 'Very Good')->count();
        $goodCount = $transactions->where('performance_rating', 'Good')->count();
        $fairCount = $transactions->where('performance_rating', 'Fair')->count();
        $poorCount = $transactions->where('performance_rating', 'Poor')->count();

        
        $kpiScore = 0;
        if ($totalTransactions > 0) {
            $kpiScore = (
                ($excellentCount * 5) +
                ($verygoodCount * 4) +
                ($goodCount * 3) +
                ($fairCount * 2) +
                ($poorCount * 1)
            ) / $totalTransactions;
        }

        $kpi = KpiMonitoring::create([
            'staff_id' => $request->staff_id,
            'date_range_start' => $request->date_range_start,
            'date_range_end' => $request->date_range_end,
            'total_transactions' => $totalTransactions,
            'avg_service_time' => round($avgServiceTime, 2),
            'excellent_count' => $excellentCount,
            'verygood_count' => $verygoodCount,
            'good_count' => $goodCount,
            'fair_count' => $fairCount,
            'poor_count' => $poorCount,
            'kpi_score' => round($kpiScore, 2)
        ]);

        return response()->json([
            'message' => 'KPI generated successfully',
            'kpi' => $kpi
        ], 201);
    }

    
    public function index()
    {
        $kpis = KpiMonitoring::with('staff')->get();
        return response()->json($kpis);
    }

    
    public function getByStaff($staffId)
    {
        $kpis = KpiMonitoring::where('staff_id', $staffId)
            ->orderBy('date_range_start', 'desc')
            ->get();

        return response()->json($kpis);
    }

    
    public function getDashboardAnalytics()
    {
        $totalTickets = QueueTicket::count();
        $waitingTickets = QueueTicket::where('status', 'waiting')->count();
        $servingTickets = QueueTicket::where('status', 'serving')->count();
        $completedTickets = QueueTicket::where('status', 'done')->count();

        $avgServiceTime = ServiceTransaction::whereNotNull('duration_seconds')
            ->avg('duration_seconds');

        $ticketsByServiceType = QueueTicket::select('service_type', DB::raw('count(*) as count'))
            ->groupBy('service_type')
            ->get();

        $ticketsByPriority = QueueTicket::select('priority_type', DB::raw('count(*) as count'))
            ->groupBy('priority_type')
            ->get();

        return response()->json([
            'total_tickets' => $totalTickets,
            'waiting_tickets' => $waitingTickets,
            'serving_tickets' => $servingTickets,
            'completed_tickets' => $completedTickets,
            'avg_service_time_seconds' => round($avgServiceTime, 2),
            'tickets_by_service_type' => $ticketsByServiceType,
            'tickets_by_priority' => $ticketsByPriority
        ]);
    }
}