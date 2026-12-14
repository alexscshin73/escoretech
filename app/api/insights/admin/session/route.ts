import { authenticated, configured, login, logout, sessionCookie } from '@/lib/insights/auth';
import { failure, json, readJson } from '@/lib/insights/http';
export const runtime = 'nodejs';
export async function GET(request: Request) { try { return json({ authenticated: await authenticated(request), configured: await configured() }); } catch (error) { return failure(error); } }
export async function POST(request: Request) { try { const input = await readJson(request); const value = await login(request, input?.password); return json({ authenticated: true }, 200, { 'Set-Cookie': sessionCookie(value) }); } catch (error) { return failure(error); } }
export async function DELETE(request: Request) { try { await logout(request); return json({ authenticated: false }, 200, { 'Set-Cookie': sessionCookie('') }); } catch (error) { return failure(error); } }
