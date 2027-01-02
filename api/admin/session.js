import { handleAdminSession } from '../../lib/handlers.mjs';

export async function GET(request) { return handleAdminSession(request); }
