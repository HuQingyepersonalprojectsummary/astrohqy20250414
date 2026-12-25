import { supabase } from '@/lib/supabaseClient';
import { setAuthSession, clearAuthSession, setAuthLoading, setAuthError } from '@/stores/authStore';

// 标记 AuthHandler 是否已经初始化，防止重复注册监听器
let initialized = false;

// 初始化 Supabase 认证状态监听器（由 src/components/Header.astro 调用）
export function initializeAuthListener() {
  if (initialized) {
    return;
  }

  initialized = true;
  setAuthLoading(true);
  let hasAuthEvent = false;

  // 1. 优先以 onAuthStateChange 为权威状态源（Supabase JS v2 会自动触发 INITIAL_SESSION）
  const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
    hasAuthEvent = true;
    const user = session?.user ?? null;

    switch (event) {
      case 'INITIAL_SESSION':
      case 'SIGNED_IN':
      case 'TOKEN_REFRESHED':
      case 'USER_UPDATED':
      case 'PASSWORD_RECOVERY':
        setAuthSession(user, session);
        break;
      case 'SIGNED_OUT':
        clearAuthSession();
        break;
      default:
        setAuthSession(user, session);
        break;
    }
  });

  // 2. 兜底首次会话读取：仅当 onAuthStateChange 尚未触发任何事件时生效，避免慢响应覆盖最新状态
  supabase.auth.getSession().then(({ data: { session }, error }) => {
    if (hasAuthEvent) return;
    if (error) {
      console.error('AuthHandler: 获取初始会话失败:', error.message);
      setAuthError(`获取会话失败: ${error.message}`);
    } else {
      setAuthSession(session?.user ?? null, session);
    }
  }).catch((err) => {
    if (hasAuthEvent) return;
    console.error('AuthHandler: 调用 getSession() 时发生异常:', err);
    setAuthError(`获取会话时发生网络或未知错误: ${err?.message || '检查网络连接或 Supabase 服务状态。'}`);
  });

  return () => {
    if (subscription) {
      subscription.unsubscribe();
      initialized = false;
      if (import.meta.env.DEV) {
        console.log('AuthHandler: Supabase Auth 状态监听器已取消订阅。');
      }
    }
  };
}
