<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\QueueTicket;
use App\Models\ServiceTransaction;
use App\Models\ServiceLog;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class QueueController extends Controller
{
    
    // Verify a security code is valid (used by the kiosk before showing priority option)
    public function verifySecurityCode(Request $request)
    {
        $request->validate([
            'security_code' => 'required|string',
        ]);

        $securityUser = User::where('role', 'security')
            ->where('security_code', $request->security_code)
            ->where('status', 'active')
            ->first();

        if (!$securityUser) {
            return response()->json(['valid' => false, 'message' => 'Invalid security code'], 401);
        }

        return response()->json([
            'valid' => true,
            'message' => 'Security code verified',
            'security_user' => $securityUser->full_name
        ]);
    }

    public function generateTicket(Request $request)
    {
        $rules = [
            'service_type' => 'required|in:CS,RT',
        ];

        // If priority_type is provided, validate it
        if ($request->has('priority_type')) {
            $rules['priority_type'] = 'in:N,P';
        }

        // If requesting priority, security_code is required
        if ($request->priority_type === 'P') {
            $rules['security_code'] = 'required|string';
        }

        // If registrar service, window is required (1-6)
        if ($request->service_type === 'RT') {
            $rules['window'] = 'required|integer|min:1|max:6';
        }

        $request->validate($rules);

        // Default priority_type to 'N' (Normal) if not provided
        $priorityType = $request->priority_type ?? 'N';

        // Validate security code for priority tickets
        if ($request->priority_type === 'P') {
            $securityUser = User::where('role', 'security')
                ->where('security_code', $request->security_code)
                ->where('status', 'active')
                ->first();

            if (!$securityUser) {
                return response()->json(['message' => 'Invalid security code. Only security personnel can authorize priority tickets.'], 403);
            }
        }

        
        $prefix = $request->service_type . '-' . $priorityType;
        $today = date('Ymd');
        
        
        $lastTicket = QueueTicket::where('ticket_number', 'LIKE', $prefix . '-' . $today . '%')
            ->orderBy('ticket_id', 'desc')
            ->first();

        if ($lastTicket) {
            $lastNumber = intval(substr($lastTicket->ticket_number, -4));
            $newNumber = str_pad($lastNumber + 1, 4, '0', STR_PAD_LEFT);
        } else {
            $newNumber = '0001';
        }

        $ticketNumber = $prefix . '-' . $today . '-' . $newNumber;

        $ticket = QueueTicket::create([
            'ticket_number' => $ticketNumber,
            'service_type' => $request->service_type,
            'priority_type' => $priorityType,
            'status' => 'waiting',
            'window' => $request->window,
            'created_at' => now()
        ]);

        return response()->json([
            'message' => 'Ticket generated successfully',
            'ticket' => $ticket
        ], 201);
    }

    
    public function getAllTickets()
    {
        $tickets = QueueTicket::with('serviceTransaction.staff')
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json($tickets);
    }

    
    public function getWaitingTickets(Request $request)
    {
        $serviceType = $request->query('service_type');

        $query = QueueTicket::where('status', 'waiting');

        if ($serviceType) {
            $query->where('service_type', $serviceType);
        }

        
        $tickets = $query->orderByRaw("FIELD(priority_type, 'P', 'N')")
            ->orderBy('created_at', 'asc')
            ->get();

        return response()->json($tickets);
    }

    
    public function callNextTicket(Request $request)
    {
        $request->validate([
            'service_type' => 'required|in:CS,RT',
            'staff_id' => 'required|exists:users,user_id'
        ]);

        
        $ticket = QueueTicket::where('status', 'waiting')
            ->where('service_type', $request->service_type)
            ->orderByRaw("FIELD(priority_type, 'P', 'N')")
            ->orderBy('created_at', 'asc')
            ->first();

        if (!$ticket) {
            return response()->json(['message' => 'No waiting tickets'], 404);
        }

        
        $ticket->update(['status' => 'serving']);

       
        $transaction = ServiceTransaction::create([
            'ticket_id' => $ticket->ticket_id,
            'staff_id' => $request->staff_id,
            'start_time' => now()
        ]);

        
        ServiceLog::create([
            'user_id' => $request->staff_id,
            'action' => 'Called ticket: ' . $ticket->ticket_number,
            'created_at' => now()
        ]);

        return response()->json([
            'message' => 'Ticket called successfully',
            'ticket' => $ticket,
            'transaction' => $transaction
        ]);
    }

    
    public function completeTicket(Request $request, $ticketId)
    {
        $request->validate([
            'performance_rating' => 'nullable|in:Excellent,Very Good,Good,Fair,Poor',
            'remarks' => 'nullable|string'
        ]);

        $ticket = QueueTicket::findOrFail($ticketId);
        $transaction = ServiceTransaction::where('ticket_id', $ticketId)
            ->whereNull('end_time')
            ->first();

        if (!$transaction) {
            return response()->json(['message' => 'No active transaction found'], 404);
        }

        $endTime = now();
        $duration = $endTime->diffInSeconds($transaction->start_time);

        $transaction->update([
            'end_time' => $endTime,
            'duration_seconds' => $duration,
            'performance_rating' => $request->performance_rating,
            'remarks' => $request->remarks
        ]);

        $ticket->update(['status' => 'done']);

        
        ServiceLog::create([
            'user_id' => $transaction->staff_id,
            'action' => 'Completed ticket: ' . $ticket->ticket_number . ' (Duration: ' . $duration . 's)',
            'created_at' => now()
        ]);

        return response()->json([
            'message' => 'Ticket completed successfully',
            'ticket' => $ticket,
            'transaction' => $transaction
        ]);
    }

    
    public function cancelTicket($ticketId)
    {
        $ticket = QueueTicket::findOrFail($ticketId);
        $ticket->update(['status' => 'cancelled']);

        return response()->json([
            'message' => 'Ticket cancelled successfully',
            'ticket' => $ticket
        ]);
    }
} 