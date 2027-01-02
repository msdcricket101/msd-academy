import { handleRegistrations } from '../lib/handlers.mjs';

export async function GET(request) { return handleRegistrations(request); }
export async function POST(request) { return handleRegistrations(request); }
