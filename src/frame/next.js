import { createElement } from 'react';

// Small stand-ins for the parts of Next.js that exercises use. They write down what the
// code asked for, and a test can look at it afterwards.
export const next = { revalidated: [], pushed: [], cacheLife: null, cacheTags: [], pathname: '/' };

export function resetNext() {
  Object.assign(next, { revalidated: [], pushed: [], cacheLife: null, cacheTags: [], pathname: '/' });
}

// Next.js stops the page with a special error, and so does this.
export class NextStop extends Error {
  constructor(kind, url = null) {
    super(kind === 'not-found' ? 'notFound() was called' : `redirect('${url}') was called`);
    Object.assign(this, { kind, url });
  }
}

const refresh = (name) => {
  next.revalidated.push(name);
};

const router = {
  push: (url) => {
    next.pushed.push(url);
  },
  replace: (url) => {
    next.pushed.push(url);
  },
  refresh: () => refresh(next.pathname),
  back() {},
};

class NextRequest extends Request {
  constructor(url, { cookies = {}, ...options } = {}) {
    super(url, options);
    const values = new Map(Object.entries(cookies));
    this.nextUrl = new URL(url);
    this.cookies = {
      get: (name) => (values.has(name) ? { name, value: values.get(name) } : undefined),
      has: (name) => values.has(name),
    };
  }
}

const NextResponse = {
  json: (data, options) => Response.json(data, options),
  next: () => new Response(null, { headers: { 'x-middleware-next': '1' } }),
  redirect: (url, status = 307) => new Response(null, { status, headers: { location: String(url) } }),
};

function Image({ src, priority: _priority, fill: _fill, ...props }) {
  return createElement('img', { src: src?.src ?? src, ...props });
}

export const nextModules = {
  'next/link': { default: ({ prefetch: _prefetch, ...props }) => createElement('a', props) },
  'next/image': { default: Image },
  'next/navigation': {
    notFound: () => {
      throw new NextStop('not-found');
    },
    redirect: (url) => {
      throw new NextStop('redirect', url);
    },
    useRouter: () => router,
    usePathname: () => next.pathname,
  },
  'next/cache': {
    revalidatePath: refresh,
    revalidateTag: refresh,
    updateTag: refresh,
    cacheLife: (life) => {
      next.cacheLife = life;
    },
    cacheTag: (...tags) => {
      next.cacheTags.push(...tags);
    },
  },
  'next/server': { NextRequest, NextResponse },
};
