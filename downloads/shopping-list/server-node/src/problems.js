import { z } from 'zod';
import { log } from './log.js';

// Throw this anywhere, and the app gets an answer that it understands.
export class Problem extends Error {
  constructor(status, code, title, extra = {}) {
    super(title);
    this.status = status;
    this.body = { title, status, code, ...extra };
  }
}

function toProblem(error) {
  if (error instanceof Problem) return error;
  if (error instanceof z.ZodError) {
    const fields = [...new Set(error.issues.map((issue) => String(issue.path[0])))];
    return new Problem(400, 'invalid_input', 'Please check your input', { fields });
  }
  // express.json() could not read the body
  if (error.status === 400) return new Problem(400, 'invalid_input', 'This is not valid JSON');

  // Everything else is our mistake. The details belong in the log, and not in the answer.
  log('failed', { error: error.stack });
  return new Problem(500, 'internal', 'Something went wrong');
}

export function handleErrors(error, req, res, next) {
  if (res.headersSent) return next(error);
  const problem = toProblem(error);
  return res.status(problem.status).type('application/problem+json').send(JSON.stringify(problem.body));
}
