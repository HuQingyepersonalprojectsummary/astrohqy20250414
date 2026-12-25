import React, { useState, useRef, useEffect } from 'react';
import { supabase, isSupabaseConfigured } from '@/lib/supabaseClient';

const UserLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const [showResetForm, setShowResetForm] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetLoading, setResetLoading] = useState(false);
  const [resetMessage, setResetMessage] = useState('');
  const [resetError, setResetError] = useState('');
  const resetTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isSupabaseConfigured) {
      setError('后端认证服务未配置，登录功能暂不可用（访客只读模式）。');
      return;
    }

    setLoading(true);
    setError('');
    setMessage('');

    try {
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (signInError) {
        console.error('Supabase 登录错误:', signInError.message);
        setError(signInError.message);
      } else if (data.user) {
        setMessage('登录成功！');
        setEmail('');
        setPassword('');
      } else {
        setError('发生未知错误或登录失败，请检查您的凭据或稍后再试。');
      }
    } catch (err) {
      console.error('Supabase 登录异常:', err);
      setError('登录请求失败，请检查网络连接后重试。');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordReset = async (e) => {
    e.preventDefault();
    if (!isSupabaseConfigured) {
      setResetError('后端认证服务未配置，找回密码功能暂不可用（访客只读模式）。');
      return;
    }

    setResetLoading(true);
    setResetError('');
    setResetMessage('');

    try {
      const { error: resetErr } = await supabase.auth.resetPasswordForEmail(resetEmail, {
        redirectTo: `${window.location.origin}/auth/reset-password`
      });

      if (resetErr) {
        setResetError(resetErr.message);
      } else {
        setResetMessage('密码重置邮件已发送，请检查您的邮箱。');
        setResetEmail('');
        if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
        resetTimerRef.current = setTimeout(() => {
          setShowResetForm(false);
          setResetMessage('');
          resetTimerRef.current = null;
        }, 3000);
      }
    } catch (_) {
      setResetError('发送重置邮件失败，请稍后再试。');
    } finally {
      setResetLoading(false);
    }
  };

  const showPasswordReset = () => {
    setShowResetForm(true);
    setError('');
    setMessage('');
    setResetError('');
    setResetMessage('');
  };

  const backToLogin = () => {
    setShowResetForm(false);
    setResetError('');
    setResetMessage('');
    setResetEmail('');
  };

  return (
    <div className="auth-card">
      <h1 className="auth-card__title">{showResetForm ? '重置密码' : '用户登录'}</h1>
      <p className="auth-card__subtitle">
        {showResetForm
          ? '请输入您的邮箱地址，我们将发送密码重置链接。'
          : '使用您的邮箱和密码登录博客账户'}
      </p>

      {!isSupabaseConfigured && (
        <div className="ui-alert ui-alert--warning" role="status">
          后端认证服务未配置，登录与找回密码功能暂不可用（访客只读模式）。
        </div>
      )}

      {!showResetForm && error && (
        <div className="ui-alert ui-alert--error" role="alert">
          {error}
        </div>
      )}
      {!showResetForm && message && (
        <div className="ui-alert ui-alert--success" role="status">
          {message}
        </div>
      )}
      {showResetForm && resetError && (
        <div className="ui-alert ui-alert--error" role="alert">
          {resetError}
        </div>
      )}
      {showResetForm && resetMessage && (
        <div className="ui-alert ui-alert--success" role="status">
          {resetMessage}
        </div>
      )}

      {showResetForm ? (
        <form onSubmit={handlePasswordReset}>
          <div className="auth-field">
            <label htmlFor="reset-email" className="auth-field__label">
              邮箱地址
            </label>
            <input
              type="email"
              id="reset-email"
              className="auth-field__input"
              value={resetEmail}
              onChange={(e) => setResetEmail(e.target.value)}
              required
              autoComplete="email"
              disabled={resetLoading || !isSupabaseConfigured}
              placeholder="you@example.com"
            />
          </div>

          <button
            type="submit"
            className="ui-btn ui-btn--primary ui-btn--full"
            disabled={resetLoading || !isSupabaseConfigured}
          >
            {resetLoading ? '发送中...' : '发送重置邮件'}
          </button>

          <div className="auth-card__footer">
            <button type="button" onClick={backToLogin} className="ui-btn--link">
              返回登录
            </button>
          </div>
        </form>
      ) : (
        <form onSubmit={handleSubmit}>
          <div className="auth-field">
            <label htmlFor="login-email" className="auth-field__label">
              邮箱地址
            </label>
            <input
              type="email"
              id="login-email"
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
            <label htmlFor="login-password" className="auth-field__label">
              密码
            </label>
            <input
              type="password"
              id="login-password"
              className="auth-field__input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
              disabled={loading || !isSupabaseConfigured}
            />
          </div>

          <button
            type="submit"
            className="ui-btn ui-btn--primary ui-btn--full"
            disabled={loading || !isSupabaseConfigured}
          >
            {loading ? '登录中...' : '登录'}
          </button>

          <div className="auth-card__footer">
            <button type="button" onClick={showPasswordReset} className="ui-btn--link">
              忘记密码？
            </button>
            <span>
              还没有账号？<a href="/register">立即注册</a>
            </span>
          </div>
        </form>
      )}
    </div>
  );
};

export default UserLogin;
