import { POST as handleAiPost } from '../route';

export async function POST(req) {
  return handleAiPost(req);
}
