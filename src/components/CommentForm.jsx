import React, { useState, useRef, useEffect } from 'react';
import { useStore } from '@nanostores/react';
import { authStore } from '@/stores/authStore';
import { supabase, isSupabaseConfigured } from '@/lib/supabaseClient';

const CommentForm = ({ postSlug, onCommentSubmitted }) => {
  const { user, isLoading: authIsLoading } = useStore(authStore);

  const [commentText, setCommentText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const messageTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (messageTimerRef.current) clearTimeout(messageTimerRef.current);
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!isSupabaseConfigured) {
      setError('评论服务未配置，当前处于访客只读模式，暂无法发表评论。');
      return;
    }

    if (!commentText.trim()) {
      setError('评论内容不能为空。');
      return;
    }
    if (!user) {
      setError('请先登录后再发表评论。');
      return;
    }

    setLoading(true);
    setError('');
    setMessage('');

    try {
      const { error: insertError } = await supabase
        .from('comments')
        .insert({
          post_slug: postSlug,
          user_id: user.id,
          content: commentText.trim()
        })
        .select('id, post_slug, user_id, content, likes_count, is_edited, floor_number, created_at')
        .single();

      if (insertError) {
        const errorMsg = `数据库插入失败: ${insertError.message}${insertError.code ? ` (代码: ${insertError.code})` : ''}${insertError.hint ? ` 提示: ${insertError.hint}` : ''}`;
        throw new Error(errorMsg);
      }

      setMessage('评论已成功发表！');
      setCommentText('');

      if (onCommentSubmitted) {
        onCommentSubmitted();
      }

      if (messageTimerRef.current) clearTimeout(messageTimerRef.current);
      messageTimerRef.current = setTimeout(() => {
        setMessage('');
        messageTimerRef.current = null;
      }, 3000);
    } catch (err) {
      console.error('CommentForm.jsx - handleSubmit 异常:', err);
      setError(`发表评论失败: ${err.message || '未知错误，请稍后再试。'}`);
    } finally {
      setLoading(false);
    }
  };

  if (authIsLoading) {
    return (
      <div className="comment-form">
        <p className="comments-empty" role="status">正在加载用户状态...</p>
      </div>
    );
  }

  return (
    <div className="comment-form">
      <h4 className="comment-form__title">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 20h9" />
          <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
        </svg>
        <span>发表评论</span>
      </h4>

      {!isSupabaseConfigured && (
        <div className="ui-alert ui-alert--warning" role="status">
          后端评论服务未配置，当前处于访客只读模式，暂无法发表评论。
        </div>
      )}

      {user ? (
        <form onSubmit={handleSubmit}>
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

          <textarea
            className="comment-form__textarea"
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            placeholder="分享您的想法和见解..."
            aria-label="评论内容"
            required
            disabled={loading || !isSupabaseConfigured}
            maxLength={5000}
          />

          <div className="comment-form__meta">
            <span>纯文本评论，支持换行</span>
            <span style={{ color: commentText.length > 4500 ? 'var(--danger)' : undefined }}>
              {commentText.length}/5000 字符
            </span>
          </div>

          <div className="comment-form__actions">
            <button
              type="submit"
              className="ui-btn ui-btn--primary"
              disabled={loading || !isSupabaseConfigured || commentText.trim().length === 0}
            >
              {loading && <span className="ui-spinner" aria-hidden="true" />}
              <span>{loading ? '发表中...' : '发表评论'}</span>
            </button>
          </div>
        </form>
      ) : (
        <div className="comment-form__login-prompt">
          <span>登录后即可参与评论与点赞互动。</span>
          <a href="/login" className="ui-btn ui-btn--primary">
            前往登录
          </a>
        </div>
      )}
    </div>
  );
};

export default CommentForm;
