import test, { after, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { mkdir, writeFile, rm } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { build } from 'esbuild';
import { JSDOM } from 'jsdom';
import React, { act } from 'react';

const dom = new JSDOM('<!doctype html><html><body></body></html>', { url: 'https://personalblogproject.dgbjbnz.com.cv' });
globalThis.window = dom.window;
globalThis.document = dom.window.document;
globalThis.HTMLElement = dom.window.HTMLElement;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const { render, screen, cleanup, fireEvent, waitFor } = await import('@testing-library/react');

const root = fileURLToPath(new URL('../', import.meta.url));
const compiled = await build({
  stdin: {
    contents: `
      export { default as CommentForm } from './src/components/CommentForm.jsx';
      export { authStore } from './src/stores/authStore.ts';
    `,
    resolveDir: root
  },
  bundle: true,
  write: false,
  format: 'esm',
  platform: 'node',
  packages: 'external',
  plugins: [{
    name: 'mock-client',
    setup(b) {
      b.onResolve({ filter: /^@\// }, ({ path }) =>
        path === '@/lib/supabaseClient'
          ? { path: 'client', namespace: 'mock' }
          : { path: resolve(root, 'src', path.slice(2) + '.ts') }
      );
      b.onLoad({ filter: /.*/, namespace: 'mock' }, () => ({
        contents: `
          export const isSupabaseConfigured = true;
          export const supabase = { from: (...args) => globalThis.commentFormMock.from(...args) };
        `
      }));
    }
  }]
});

await mkdir(resolve(root, '.astro/tests'), { recursive: true });
const bundlePath = resolve(root, `.astro/tests/comment-form-${process.pid}.mjs`);
await writeFile(bundlePath, compiled.outputFiles[0].text);
const { CommentForm, authStore } = await import(pathToFileURL(bundlePath));

afterEach(async () => {
  cleanup();
  await act(async () => authStore.set({ user: null, session: null, isLoading: false, error: null }));
});

after(async () => {
  await rm(bundlePath, { force: true });
});

test('CommentForm shows login prompt when user is unauthenticated', async () => {
  await act(async () => authStore.set({ user: null, session: null, isLoading: false, error: null }));
  render(React.createElement(CommentForm, { postSlug: 'demo-post' }));
  assert.ok(screen.getByRole('link', { name: '前往登录' }));
});

test('CommentForm submits comment, clears textarea, and notifies parent', async () => {
  await act(async () => authStore.set({ user: { id: 'u1', email: 'u1@example.com' }, session: null, isLoading: false, error: null }));
  let submitted = 0;
  let insertedPayload = null;
  globalThis.commentFormMock = {
    from(table) {
      assert.equal(table, 'comments');
      return {
        insert(payload) {
          insertedPayload = payload;
          return {
            select() {
              return { single: async () => ({ data: { id: 'c1', ...payload }, error: null }) };
            }
          };
        }
      };
    }
  };

  render(React.createElement(CommentForm, { postSlug: 'demo-post', onCommentSubmitted: () => { submitted++; } }));
  const textarea = screen.getByLabelText('评论内容');
  fireEvent.change(textarea, { target: { value: '  你好，世界  ' } });
  fireEvent.click(screen.getByRole('button', { name: '发表评论' }));

  await screen.findByText('评论已成功发表！');
  assert.equal(submitted, 1);
  assert.deepEqual(insertedPayload, { post_slug: 'demo-post', user_id: 'u1', content: '你好，世界' });
  assert.equal(textarea.value, '');
});

test('CommentForm recovers loading state and displays alert on database error', async () => {
  await act(async () => authStore.set({ user: { id: 'u1', email: 'u1@example.com' }, session: null, isLoading: false, error: null }));
  globalThis.commentFormMock = {
    from() {
      return {
        insert() {
          return {
            select() {
              return { single: async () => ({ data: null, error: { message: 'RLS denied', code: '42501' } }) };
            }
          };
        }
      };
    }
  };

  render(React.createElement(CommentForm, { postSlug: 'demo-post' }));
  fireEvent.change(screen.getByLabelText('评论内容'), { target: { value: 'test comment' } });
  fireEvent.click(screen.getByRole('button', { name: '发表评论' }));

  const alert = await screen.findByRole('alert');
  assert.match(alert.textContent, /RLS denied/);
  await waitFor(() => {
    assert.equal(screen.getByRole('button', { name: '发表评论' }).disabled, false);
  });
});
