import { handleRegistration } from '../../lib/handlers.mjs';

function idFrom(request) {
  const parts = new URL(request.url).pathname.split('/').filter(Boolean);
  return parts[parts.length - 1];
}

export async function GET(request) { return handleRegistration(request, idFrom(request)); }
export async function PATCH(request) { return handleRegistration(request, idFrom(request)); }
