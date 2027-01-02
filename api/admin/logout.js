import { handleAdminLogout } from '../../lib/handlers.mjs';

export async function POST(request) { return handleAdminLogout(request); }
