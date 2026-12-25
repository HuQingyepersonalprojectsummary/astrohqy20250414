import React, { useState } from 'react';
import { supabase, isSupabaseConfigured } from '@/lib/supabaseClient';

const UserRegistration = () => {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!isSupabaseConfigured) {
      setError('后端服务未配置：当前处于访客只读模式，注册功能暂不可用。');
      return;
    }

    setLoading(true);
    setError('');
    setMessage('');

    try {
      const { data, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { username },
          emailRedirectTo: `${window.location.origin}/auth/callback`
        }
      });

      if (signUpError) {
        console.error('UserRegistration - 注册失败:', signUpError.message);
        setError(`注册失败: ${signUpError.message}`);
      } else if (data.user) {
        if (data.session) {
          setMessage('注册成功并已登录！');
        } else {
          setMessage('注册请求已发送！请检查您的邮箱，点击确认链接以完成注册。');
        }
        setUsername('');
        setEmail('');
        setPassword('');
      } else {
        setError('发生未知错误，请稍后再试。');
      }
    } catch (err) {
      console.error('UserRegistration - 注册异常:', err);
      setError('注册请求失败，请检查网络连接后重试。');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-card">
      <h1 className="auth-card__title">用户注册</h1>
      <p className="auth-card__subtitle">创建账户以发表评论和点赞</p>

      {!isSupabaseConfigured && (
        <div className="ui-alert ui-alert--warning" role="status">
          后端认证服务未配置，注册功能暂不可用（访客只读模式）。
        </div>
      )}

      {error && (
        <div className="ui-alert ui-alert--error" role="alert">
          {error}
        </div>
      )}
      {message && (
        <div className="ui-alert ui-alert--success" role="status">
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="auth-field">
          <label htmlFor="reg-username" className="auth-field__label">
            用户名
          </label>
          <input
            type="text"
            id="reg-username"
            className="auth-field__input"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            autoComplete="username"
            disabled={loading || !isSupabaseConfigured}
            placeholder="请输入显示昵称"
          />
        </div>

        <div className="auth-field">
          <label htmlFor="reg-email" className="auth-field__label">
            邮箱地址
          </label>
          <input
            type="email"
            id="reg-email"
            className="auth-field__input"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
            disabled={loading || !isSupabaseConfigured}
            placeholder="you@example.com"
          />
        </div>

        <div className="auth-field">
          <label htmlFor="reg-password" className="auth-field__label">
            密码
          </label>
          <input
            type="password"
            id="reg-password"
            className="auth-field__input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6}
            autoComplete="new-password"
            disabled={loading || !isSupabaseConfigured}
            placeholder="至少 6 位字符"
          />
        </div>

        <button
          type="submit"
          className="ui-btn ui-btn--primary ui-btn--full"
          disabled={loading || !isSupabaseConfigured}
        >
          {loading ? '注册中...' : '注册'}
        </button>

        <div className="auth-card__footer">
          <span>
            已有账号？<a href="/login">前往登录</a>
          </span>
        </div>
      </form>
    </div>
  );
};

export default UserRegistration;
