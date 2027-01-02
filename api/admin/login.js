import { handleAdminLogin } from '../../lib/handlers.mjs';

export async function POST(request) { return handleAdminLogin(request); }
