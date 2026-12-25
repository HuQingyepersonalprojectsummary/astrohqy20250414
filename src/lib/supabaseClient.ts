// src/lib/supabaseClient.ts

// 从 @supabase/supabase-js 导入 createClient 函数及 SupabaseClient 类型
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

// 获取 Supabase URL 和公开密钥 (兼容手配 PUBLIC_* 与 Vercel Marketplace Supabase 自动注入的 NEXT_PUBLIC_*)
const env = import.meta.env as Record<string, string | undefined>;
const supabaseUrl = env.PUBLIC_SUPABASE_URL || env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey =
  env.PUBLIC_SUPABASE_ANON_KEY ||
  env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

function isValidHttpUrl(value: string | undefined): boolean {
  if (!value) return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export const isSupabaseConfigured = Boolean(
  isValidHttpUrl(supabaseUrl) &&
  supabaseAnonKey &&
  supabaseUrl !== 'your_supabase_project_url' &&
  !supabaseUrl!.includes('placeholder') &&
  supabaseAnonKey !== 'your_supabase_anon_key' &&
  !supabaseAnonKey.includes('placeholder')
);

// 开发模式安全调试信息
if (import.meta.env.DEV) {
  console.log('Supabase 客户端状态:', {
    configured: isSupabaseConfigured,
    env: import.meta.env.MODE
  });
}

// 缺失环境变量时的友好警告
if (!isSupabaseConfigured) {
  console.warn("提示: Supabase 环境变量 (PUBLIC_SUPABASE_URL / PUBLIC_SUPABASE_ANON_KEY) 未配置或为占位符。系统已自动进入访客只读模式，网络请求已被安全拦截。");
}

// 访客模式下的安全 Mock Client，杜绝向占位域名发送不可用网络请求且写操作 fail-closed
function createMockClient() {
  const createQueryBuilder = () => {
    let isWrite = false;
    const writeError = () => ({
      data: null,
      error: new Error('后端服务未配置，写操作不可用（访客只读模式）。')
    });
    const chainable: any = {
      select: () => chainable,
      insert: () => { isWrite = true; return chainable; },
      update: () => { isWrite = true; return chainable; },
      delete: () => { isWrite = true; return chainable; },
      eq: () => chainable,
      gt: () => chainable,
      in: () => chainable,
      order: () => chainable,
      limit: () => chainable,
      range: () => chainable,
      abortSignal: () => chainable,
      single: () => Promise.resolve(isWrite ? writeError() : { data: null, error: null }),
      then: (resolve: any, reject: any) =>
        Promise.resolve(isWrite ? writeError() : { data: [], error: null, count: 0 }).then(resolve, reject)
    };
    return chainable;
  };

  return {
    auth: {
      getSession: async () => ({ data: { session: null }, error: null }),
      getUser: async () => ({ data: { user: null }, error: null }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
      signInWithPassword: async () => ({
        data: { user: null, session: null },
        error: new Error('后端服务未配置，登录不可用（访客模式）。')
      }),
      signUp: async () => ({
        data: { user: null, session: null },
        error: new Error('后端服务未配置，注册不可用（访客模式）。')
      }),
      signOut: async () => ({ error: null }),
      resetPasswordForEmail: async () => ({
        data: null,
        error: new Error('后端服务未配置，密码重置不可用（访客模式）。')
      }),
      updateUser: async () => ({
        data: { user: null },
        error: new Error('后端服务未配置，密码更新不可用（访客模式）。')
      }),
      setSession: async () => ({
        data: { session: null, user: null },
        error: new Error('后端服务未配置。')
      }),
      exchangeCodeForSession: async () => ({
        data: { session: null, user: null },
        error: new Error('后端服务未配置。')
      })
    },
    from: (_table: string) => createQueryBuilder()
  } as any;
}

export const supabase: SupabaseClient =
  isSupabaseConfigured && supabaseUrl && supabaseAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey, {
        auth: {
          // 由 /auth/callback 与 /auth/reset-password 独占消费 URL 凭据，杜绝 PKCE 双重消费竞态
          detectSessionInUrl: false
        }
      })
    : (createMockClient() as unknown as SupabaseClient);
