import test, { after, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { mkdir, writeFile, rm } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { build } from 'esbuild';
import { JSDOM } from 'jsdom';
import React from 'react';

const dom = new JSDOM('<!doctype html><html><body></body></html>', { url: 'https://personalblogproject.dgbjbnz.com.cv' });
globalThis.window = dom.window;
globalThis.document = dom.window.document;
globalThis.HTMLElement = dom.window.HTMLElement;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const { render, screen, cleanup, fireEvent, waitFor } = await import('@testing-library/react');

const root = fileURLToPath(new URL('../', import.meta.url));
const tmpDir = resolve(root, '.astro/tests');
await mkdir(tmpDir, { recursive: true });
const createdFiles = [];

async function loadSupabaseClientWithEnv(envObj) {
  const compiled = await build({
    entryPoints: [resolve(root, 'src/lib/supabaseClient.ts')],
    bundle: true,
    write: false,
    format: 'esm',
    platform: 'node',
    packages: 'external',
    define: { 'import.meta.env': JSON.stringify(envObj) },
    plugins: [{
      name: 'stub-supabase-js',
      setup(b) {
        b.onResolve({ filter: /^@supabase\/supabase-js$/ }, () => ({ path: 'supabase-stub', namespace: 'stub' }));
        b.onLoad({ filter: /.*/, namespace: 'stub' }, () => ({
          contents: 'export const createClient = (url, key) => ({ __stub: true, url, key });'
        }));
      }
    }]
  });
  const filePath = resolve(tmpDir, `supabase-client-${process.pid}-${createdFiles.length}.mjs`);
  createdFiles.push(filePath);
  await writeFile(filePath, compiled.outputFiles[0].text);
  return import(pathToFileURL(filePath));
}

async function buildAuthBundle() {
  const compiled = await build({
    stdin: {
      contents: `
        export { initializeAuthListener } from './src/lib/authHandler.ts';
        export { authStore } from './src/stores/authStore.ts';
        export { default as UserLogin } from './src/components/UserLogin.jsx';
        export { default as UserRegistration } from './src/components/UserRegistration.jsx';
      `,
      resolveDir: root
    },
    bundle: true,
    write: false,
    format: 'esm',
    platform: 'node',
    packages: 'external',
    define: { 'import.meta.env': JSON.stringify({ DEV: false, MODE: 'test' }) },
    plugins: [{
      name: 'mock-supabase',
      setup(b) {
        b.onResolve({ filter: /^@\// }, ({ path }) =>
          path === '@/lib/supabaseClient'
            ? { path: 'client', namespace: 'mock' }
            : { path: resolve(root, 'src', path.slice(2) + '.ts') }
        );
        b.onLoad({ filter: /.*/, namespace: 'mock' }, () => ({
          contents: `
            export const isSupabaseConfigured = true;
            export const supabase = {
              auth: {
                getSession: (...a) => globalThis.authTestClient.getSession(...a),
                onAuthStateChange: (...a) => globalThis.authTestClient.onAuthStateChange(...a),
                signInWithPassword: (...a) => globalThis.authTestClient.signInWithPassword(...a),
                signUp: (...a) => globalThis.authTestClient.signUp(...a),
                resetPasswordForEmail: (...a) => globalThis.authTestClient.resetPasswordForEmail(...a)
              }
            };
          `
        }));
      }
    }]
  });
  const filePath = resolve(tmpDir, `auth-bundle-${process.pid}.mjs`);
  createdFiles.push(filePath);
  await writeFile(filePath, compiled.outputFiles[0].text);
  return import(pathToFileURL(filePath));
}

const { initializeAuthListener, authStore, UserLogin, UserRegistration } = await buildAuthBundle();

afterEach(() => {
  cleanup();
  authStore.set({ user: null, session: null, isLoading: false, error: null });
});

after(async () => {
  await Promise.all(createdFiles.map((f) => rm(f, { force: true })));
});

test('supabaseClient rejects placeholder anon key and fails closed on guest mock writes', async () => {
  const mod = await loadSupabaseClientWithEnv({
    PUBLIC_SUPABASE_URL: 'https://demo.supabase.co',
    PUBLIC_SUPABASE_ANON_KEY: 'your_supabase_anon_key',
    DEV: false,
    MODE: 'production'
  });
  assert.equal(mod.isSupabaseConfigured, false);

  const readRes = await mod.supabase.from('comments').select('*').abortSignal(new AbortController().signal);
  assert.deepEqual(readRes.data, []);
  assert.equal(readRes.error, null);

  const writeRes = await mod.supabase.from('comments').insert({ content: 'x' }).single();
  assert.equal(writeRes.data, null);
  assert.ok(writeRes.error instanceof Error);
});

test('supabaseClient accepts NEXT_PUBLIC_* Vercel Marketplace env fallback', async () => {
  const mod = await loadSupabaseClientWithEnv({
    NEXT_PUBLIC_SUPABASE_URL: 'https://vercel-demo.supabase.co',
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_valid_token_123',
    DEV: false,
    MODE: 'production'
  });
  assert.equal(mod.isSupabaseConfigured, true);
});

test('authHandler prioritizes onAuthStateChange over stale getSession and handles PASSWORD_RECOVERY', async () => {
  let resolveSession;
  let listenerCb;
  globalThis.authTestClient = {
    getSession: () => new Promise((r) => { resolveSession = r; }),
    onAuthStateChange: (cb) => {
      listenerCb = cb;
      return { data: { subscription: { unsubscribe: () => {} } } };
    }
  };

  const unsubscribe = initializeAuthListener();
  assert.equal(authStore.get().isLoading, true);

  // Newer PASSWORD_RECOVERY event arrives before slow getSession resolves
  const recoveryUser = { id: 'u-recovery', email: 'r@example.com' };
  listenerCb('PASSWORD_RECOVERY', { user: recoveryUser });
  assert.equal(authStore.get().user?.id, 'u-recovery');
  assert.equal(authStore.get().isLoading, false);

  // Stale getSession resolving with null must NOT clobber the newer session
  resolveSession({ data: { session: null }, error: null });
  await new Promise((r) => setTimeout(r, 10));
  assert.equal(authStore.get().user?.id, 'u-recovery');

  listenerCb('SIGNED_OUT', null);
  assert.equal(authStore.get().user, null);
  unsubscribe?.();
});

test('UserLogin and UserRegistration recover loading state on thrown network errors', async () => {
  globalThis.authTestClient = {
    signInWithPassword: async () => { throw new Error('network down'); },
    signUp: async () => { throw new Error('network down'); }
  };

  render(React.createElement(UserLogin));
  fireEvent.change(screen.getByLabelText('邮箱地址'), { target: { value: 'a@example.com' } });
  fireEvent.change(screen.getByLabelText('密码'), { target: { value: 'secret123' } });
  fireEvent.click(screen.getByRole('button', { name: '登录' }));

  await screen.findByRole('alert');
  await waitFor(() => {
    assert.equal(screen.getByRole('button', { name: '登录' }).disabled, false);
  });

  cleanup();
  render(React.createElement(UserRegistration));
  fireEvent.change(screen.getByLabelText('用户名'), { target: { value: 'alice' } });
  fireEvent.change(screen.getByLabelText('邮箱地址'), { target: { value: 'a@example.com' } });
  fireEvent.change(screen.getByLabelText('密码'), { target: { value: 'secret123' } });
  fireEvent.click(screen.getByRole('button', { name: '注册' }));

  await screen.findByRole('alert');
  await waitFor(() => {
    assert.equal(screen.getByRole('button', { name: '注册' }).disabled, false);
  });
});
