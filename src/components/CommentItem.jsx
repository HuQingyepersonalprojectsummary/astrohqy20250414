import React, { useState, useEffect } from 'react';
import { useStore } from '@nanostores/react';
import { authStore } from '@/stores/authStore';
import { supabase, isSupabaseConfigured } from '@/lib/supabaseClient';

function getSafeAvatarUrl(url) {
  if (typeof url !== 'string') return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' ? parsed.toString() : null;
  } catch {
    return null;
  }
}

const CommentItem = ({ comment, initialIsLiked = false, onCommentUpdated, onCommentDeleted, onLikeToggled }) => {
  const { user } = useStore(authStore);

  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(comment.content);
  const [isLiked, setIsLiked] = useState(Boolean(initialIsLiked));
  const [likesCount, setLikesCount] = useState(comment.likes_count || 0);
  const [loading, setLoading] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [actionFeedback, setActionFeedback] = useState('');

  useEffect(() => {
    if (!user) {
      setIsLiked(false);
    } else {
      setIsLiked(Boolean(initialIsLiked));
    }
  }, [initialIsLiked, user]);

  useEffect(() => {
    setLikesCount(comment.likes_count || 0);
  }, [comment.likes_count]);

  useEffect(() => {
    setEditContent(comment.content);
  }, [comment.content]);

  const isAuthor = user && user.id === comment.user_id;
  const authorName = comment.profiles?.username || '匿名用户';
  const avatarUrl = getSafeAvatarUrl(comment.profiles?.avatar_url);

  const handleLike = async () => {
    setActionFeedback('');
    if (!isSupabaseConfigured) {
      setActionFeedback('后端服务未配置，当前处于访客只读模式。');
      return;
    }
    if (!user) {
      setActionFeedback('请先登录后再点赞。');
      return;
    }

    const actionUserId = user.id;
    setLoading(true);
    try {
      if (isLiked) {
        const { error } = await supabase
          .from('comment_likes')
          .delete()
          .eq('comment_id', comment.id)
          .eq('user_id', actionUserId);

        if (authStore.get().user?.id !== actionUserId) return;

        if (!error) {
          setIsLiked(false);
          const newCount = Math.max(0, likesCount - 1);
          setLikesCount(newCount);
          onLikeToggled && onLikeToggled(comment.id, false, newCount, actionUserId);
        } else {
          console.error('取消点赞失败:', error.message);
          setActionFeedback('取消点赞失败，请稍后再试。');
        }
      } else {
        const { error } = await supabase
          .from('comment_likes')
          .insert({
            comment_id: comment.id,
            user_id: actionUserId
          });

        if (authStore.get().user?.id !== actionUserId) return;

        if (!error) {
          setIsLiked(true);
          const newCount = likesCount + 1;
          setLikesCount(newCount);
          onLikeToggled && onLikeToggled(comment.id, true, newCount, actionUserId);
        } else {
          console.error('点赞失败:', error.message);
          setActionFeedback('点赞失败，请稍后再试。');
        }
      }
    } catch (error) {
      console.error('点赞操作失败:', error);
      setActionFeedback('点赞操作失败，请稍后再试。');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!isAuthor || !user) return;
    setActionFeedback('');
    if (!isSupabaseConfigured) {
      setActionFeedback('后端服务未配置，当前处于访客只读模式。');
      return;
    }
    const actionUserId = user.id;
    setLoading(true);
    try {
      const { error } = await supabase
        .from('comments')
        .delete()
        .eq('id', comment.id);

      if (authStore.get().user?.id !== actionUserId) return;

      if (!error) {
        setConfirmingDelete(false);
        onCommentDeleted && onCommentDeleted(comment.id);
      } else {
        setActionFeedback('删除失败，请稍后再试。');
      }
    } catch (error) {
      console.error('删除评论失败:', error);
      setActionFeedback('删除失败，请稍后再试。');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveEdit = async () => {
    setActionFeedback('');
    if (!isAuthor || !user || editContent.trim() === comment.content) {
      setIsEditing(false);
      return;
    }
    if (!isSupabaseConfigured) {
      setActionFeedback('后端服务未配置，当前处于访客只读模式。');
      return;
    }

    if (!editContent.trim()) {
      setActionFeedback('评论内容不能为空。');
      return;
    }

    const actionUserId = user.id;
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('comments')
        .update({ content: editContent.trim() })
        .eq('id', comment.id)
        .eq('updated_at', comment.updated_at)
        .select('id, content, updated_at');

      if (authStore.get().user?.id !== actionUserId) return;

      if (error) {
        console.error('更新评论内容失败:', error.message);
        setActionFeedback('编辑失败，请稍后再试。');
        return;
      }

      if (!data || data.length === 0) {
        setActionFeedback('该评论已在其他窗口更新，已为您刷新最新内容。');
        setIsEditing(false);
        onCommentUpdated && onCommentUpdated(null);
        return;
      }

      setIsEditing(false);
      onCommentUpdated && onCommentUpdated(data[0]);
    } catch (error) {
      console.error('编辑评论失败:', error);
      setActionFeedback('编辑失败，请稍后再试。');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelEdit = () => {
    setEditContent(comment.content);
    setActionFeedback('');
    setIsEditing(false);
  };

  return (
    <article className="comment-item">
      <div className="comment-item__header">
        <div className="comment-item__author">
          {avatarUrl ? (
            <img src={avatarUrl} alt={`${authorName} 的头像`} className="comment-item__avatar" referrerPolicy="no-referrer" />
          ) : (
            <span className="comment-item__avatar comment-item__avatar--fallback" aria-hidden="true">
              {authorName.substring(0, 1).toUpperCase()}
            </span>
          )}
          <div className="comment-item__name">{authorName}</div>
        </div>

        {comment.floor_number && (
          <span className="comment-item__floor">#{comment.floor_number}楼</span>
        )}
      </div>

      {actionFeedback && (
        <div className="ui-alert ui-alert--error" role="alert">
          {actionFeedback}
        </div>
      )}

      {isEditing ? (
        <div>
          <textarea
            className="comment-form__textarea"
            value={editContent}
            onChange={(e) => setEditContent(e.target.value)}
            maxLength={5000}
            aria-label="编辑评论内容"
          />
          <div style={{ marginTop: '0.65rem', display: 'flex', gap: '0.5rem' }}>
            <button
              type="button"
              onClick={handleSaveEdit}
              disabled={loading}
              className="ui-btn ui-btn--primary"
            >
              保存
            </button>
            <button
              type="button"
              onClick={handleCancelEdit}
              disabled={loading}
              className="ui-btn ui-btn--secondary"
            >
              取消
            </button>
          </div>
        </div>
      ) : (
        <div className="comment-item__content">{comment.content}</div>
      )}

      <div className="comment-item__footer">
        <div className="comment-item__time">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="10" />
            <polyline points="12 6 12 12 16 14" />
          </svg>
          <time dateTime={comment.created_at}>
            {new Date(comment.created_at).toLocaleString('zh-CN', {
              year: 'numeric',
              month: 'short',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            })}
          </time>
          {comment.is_edited && <span>(已编辑)</span>}
        </div>

        <div className="comment-item__actions">
          <button
            type="button"
            onClick={handleLike}
            disabled={loading}
            className={`ui-btn ui-btn--ghost ${isLiked ? 'comment-item__like--active' : ''}`}
            aria-label={`${isLiked ? '❤️' : '🤍'} ${likesCount}`}
            aria-pressed={isLiked}
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill={isLiked ? 'currentColor' : 'none'}
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
            </svg>
            <span>{likesCount}</span>
          </button>

          {isAuthor && !confirmingDelete && (
            <>
              <button
                type="button"
                onClick={() => {
                  setActionFeedback('');
                  setIsEditing(true);
                }}
                disabled={loading || isEditing}
                className="ui-btn ui-btn--ghost"
              >
                编辑
              </button>
              <button
                type="button"
                onClick={() => {
                  setActionFeedback('');
                  setConfirmingDelete(true);
                }}
                disabled={loading}
                className="ui-btn ui-btn--danger"
              >
                删除
              </button>
            </>
          )}

          {isAuthor && confirmingDelete && (
            <span className="comment-item__confirm">
              <span>确认删除？</span>
              <button
                type="button"
                onClick={handleDelete}
                disabled={loading}
                className="ui-btn ui-btn--danger-solid"
              >
                确定
              </button>
              <button
                type="button"
                onClick={() => setConfirmingDelete(false)}
                disabled={loading}
                className="ui-btn ui-btn--ghost"
              >
                取消
              </button>
            </span>
          )}
        </div>
      </div>
    </article>
  );
};

export default CommentItem;
