<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class AdminMiddleware
{
    public function handle(Request $request, Closure $next): Response
    {
        $allowedRoles = [
            'murphy_official_staff',
            'official_seasonal_staff',
        ];

        if (
            !$request->user() ||
            !in_array($request->user()->role, $allowedRoles, true)
        ) {
            abort(403, 'Kamu tidak memiliki akses ke halaman ini.');
        }

        return $next($request);
    }
}