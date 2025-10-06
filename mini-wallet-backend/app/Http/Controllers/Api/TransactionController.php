<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Transaction;
use App\Models\User;
use App\Events\TransactionCompleted;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\ValidationException;

class TransactionController extends Controller
{
    /**
     * Display a listing of the resource.
     * Returns transaction history and current balance for authenticated user.
     */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        
        // Get all transactions for the user (both sent and received)
        $transactions = Transaction::forUser($user->id)
            ->with(['sender', 'receiver'])
            ->orderBy('created_at', 'desc')
            ->paginate(20);

        return response()->json([
            'success' => true,
            'data' => [
                'balance' => $user->balance,
                'transactions' => $transactions->items(),
                'pagination' => [
                    'current_page' => $transactions->currentPage(),
                    'last_page' => $transactions->lastPage(),
                    'per_page' => $transactions->perPage(),
                    'total' => $transactions->total(),
                ]
            ]
        ]);
    }

    /**
     * Store a newly created resource in storage.
     * Executes a new money transfer with high-concurrency handling.
     */
    public function store(Request $request): JsonResponse
    {
        // Validate the request
        $validator = Validator::make($request->all(), [
            'receiver_id' => 'required|integer|exists:users,id',
            'amount' => 'required|numeric|min:0.01|max:999999.99',
        ], [
            'receiver_id.required' => 'Recipient ID is required',
            'receiver_id.integer' => 'Recipient ID must be a valid number',
            'receiver_id.exists' => 'Recipient not found',
            'amount.required' => 'Amount is required',
            'amount.numeric' => 'Amount must be a valid number',
            'amount.min' => 'Amount must be at least $0.01',
            'amount.max' => 'Amount cannot exceed $999,999.99',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $sender = $request->user();
        $receiverId = $request->input('receiver_id');
        $amount = (float) $request->input('amount');

        // Prevent self-transfer
        if ($sender->id === $receiverId) {
            return response()->json([
                'success' => false,
                'message' => 'Cannot transfer money to yourself'
            ], 400);
        }

        // Calculate commission and total debited
        $commissionFee = Transaction::calculateCommission($amount);
        $totalDebited = Transaction::calculateTotalDebited($amount);

        // Use database transaction with row-level locking for high concurrency
        try {
            $result = DB::transaction(function () use ($sender, $receiverId, $amount, $commissionFee, $totalDebited) {
                // Lock the sender's row for update to prevent race conditions
                $lockedSender = User::where('id', $sender->id)->lockForUpdate()->first();
                
                if (!$lockedSender) {
                    throw new \Exception('Sender not found');
                }

                // Check if sender has sufficient balance
                if (!$lockedSender->hasSufficientBalance($totalDebited)) {
                    throw new \Exception('Insufficient balance');
                }

                // Get receiver (no need to lock for reading)
                $receiver = User::find($receiverId);
                if (!$receiver) {
                    throw new \Exception('Receiver not found');
                }

                // Create the transaction record
                $transaction = Transaction::create([
                    'sender_id' => $lockedSender->id,
                    'receiver_id' => $receiver->id,
                    'amount' => $amount,
                    'commission_fee' => $commissionFee,
                    'total_debited' => $totalDebited,
                    'status' => 'completed',
                    'description' => "Transfer from {$lockedSender->name} to {$receiver->name}",
                ]);

                // Update balances atomically
                $lockedSender->debitBalance($totalDebited);
                $receiver->creditBalance($amount);

                return [
                    'transaction' => $transaction->load(['sender', 'receiver']),
                    'sender_balance' => $lockedSender->fresh()->balance,
                    'receiver_balance' => $receiver->fresh()->balance,
                ];
            });

            // Broadcast the transaction event for real-time updates
            broadcast(new TransactionCompleted($result['transaction']));

            return response()->json([
                'success' => true,
                'message' => 'Transfer completed successfully',
                'data' => $result
            ], 201);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 400);
        }
    }

    /**
     * Display the specified resource.
     */
    public function show(Request $request, string $id): JsonResponse
    {
        $user = $request->user();
        
        $transaction = Transaction::forUser($user->id)
            ->with(['sender', 'receiver'])
            ->find($id);

        if (!$transaction) {
            return response()->json([
                'success' => false,
                'message' => 'Transaction not found'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $transaction
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        return response()->json([
            'success' => false,
            'message' => 'Transaction updates are not allowed'
        ], 405);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        return response()->json([
            'success' => false,
            'message' => 'Transaction deletion is not allowed'
        ], 405);
    }
}
