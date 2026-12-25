import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useStore } from '@nanostores/react';
import { authStore } from '@/stores/authStore';
import { supabase, isSupabaseConfigured } from '@/lib/supabaseClient';
import CommentItem from './CommentItem.jsx';

const PAGE_SIZE = 20;

// 切号、换文章或刷新会创建全新的列表；旧组件的请求与写入回调不能修改它。
const CommentList = ({ postSlug, refreshKey = 0 }) => {
  const { user } = useStore(authStore);
  const userId = user?.id ?? null;
  return (
    <CommentListPage
      key={JSON.stringify([postSlug, refreshKey, userId])}
      postSlug={postSlug}
      userId={userId}
    />
  );
};

const CommentListPage = ({ postSlug, userId }) => {
  const [fetchedComments, setFetchedComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [likedCommentIds, setLikedCommentIds] = useState(new Set());
  const request = useRef({ generation: 0, controller: null, active: false, busy: false });
  const cursor = useRef(null);

  const fetchComments = useCallback(async (isLoadMore = false) => {
    const state = request.current;
    if (!state.active || (isLoadMore && state.busy)) return;
    state.controller?.abort();
    const generation = ++state.generation;
    const controller = new AbortController();
    state.controller = controller;
    state.busy = true;
    const isCurrent = () =>
      state.active &&
      generation === state.generation &&
      !controller.signal.aborted &&
      (authStore.get().user?.id ?? null) === userId;

    if (!postSlug || !isSupabaseConfigured) {
      setFetchedComments([]);
      setLikedCommentIds(new Set());
      setHasMore(false);
      setLoading(false);
      state.busy = false;
      return;
    }
    if (isLoadMore) setLoadingMore(true);
    else {
      setLoading(true);
      setRefreshing(true);
    }
    setError('');

    try {
      let query = supabase
        .from('comments')
        .select(`
          id, post_slug, user_id, content, likes_count, is_edited,
          floor_number, created_at, updated_at, profiles (username, avatar_url)
        `)
        .eq('post_slug', postSlug)
        .order('floor_number', { ascending: true })
        .limit(PAGE_SIZE)
        .abortSignal(controller.signal);
      if (isLoadMore && cursor.current !== null) {
        query = query.gt('floor_number', cursor.current);
      }
      const { data, error: fetchError } = await query;
      if (!isCurrent()) return;
      if (fetchError) throw fetchError;
      const newComments = data || [];

      // 每次最多查询一页；点赞状态返回后再显示该页，避免按未知状态发起写入。
      let newLikedSet = new Set();
      if (userId && newComments.length) {
        const { data: likesData, error: likesError } = await supabase
          .from('comment_likes')
          .select('comment_id')
          .in('comment_id', newComments.map((c) => c.id))
          .eq('user_id', userId)
          .abortSignal(controller.signal);
        if (!isCurrent()) return;
        if (likesError) throw likesError;
        newLikedSet = new Set((likesData || []).map((item) => item.comment_id));
      }
      if (!isCurrent()) return;
      setFetchedComments((prev) => (isLoadMore ? [...prev, ...newComments] : newComments));
      setLikedCommentIds((prev) => (isLoadMore ? new Set([...prev, ...newLikedSet]) : newLikedSet));
      setHasMore(newComments.length === PAGE_SIZE);
      cursor.current = newComments.at(-1)?.floor_number ?? (isLoadMore ? cursor.current : null);
    } catch (err) {
      if (isCurrent()) setError(`获取评论失败: ${err.message || '未知错误'}`);
    } finally {
      if (isCurrent()) {
        state.busy = false;
        setLoading(false);
        setLoadingMore(false);
        setRefreshing(false);
      }
    }
  }, [postSlug, userId]);

  useEffect(() => {
    request.current.active = true;
    fetchComments(false);
    return () => {
      request.current.active = false;
      request.current.generation++;
      request.current.controller?.abort();
    };
  }, [fetchComments]);

  const handleCommentUpdated = useCallback((updatedRow) => {
    if (updatedRow?.id) {
      setFetchedComments((prev) =>
        prev.map((c) =>
          c.id === updatedRow.id
            ? { ...c, content: updatedRow.content, updated_at: updatedRow.updated_at, is_edited: true }
            : c
        )
      );
      return;
    }
    fetchComments(false);
  }, [fetchComments]);

  const handleCommentDeleted = useCallback((deletedId) => {
    if (deletedId) {
      setFetchedComments((prev) => prev.filter((c) => c.id !== deletedId));
      setLikedCommentIds((prev) => {
        if (!prev.has(deletedId)) return prev;
        const next = new Set(prev);
        next.delete(deletedId);
        return next;
      });
      return;
    }
    fetchComments(false);
  }, [fetchComments]);

  const handleLikeToggled = useCallback((commentId, isLiked, newCount, actionUserId) => {
    if (
      !request.current.active ||
      actionUserId !== userId ||
      authStore.get().user?.id !== actionUserId
    ) {
      return;
    }
    setLikedCommentIds((prev) => {
      const next = new Set(prev);
      if (isLiked) next.add(commentId);
      else next.delete(commentId);
      return next;
    });
    setFetchedComments((prev) =>
      prev.map((c) => (c.id === commentId ? { ...c, likes_count: newCount } : c))
    );
  }, [userId]);

  if (!isSupabaseConfigured) {
    return (
      <div className="ui-alert ui-alert--warning" role="status">
        后端评论服务未配置，当前处于访客只读模式（暂无评论内容展示）。
      </div>
    );
  }

  if (loading) {
    return (
      <div className="comments-empty" role="status" aria-live="polite">
        <span className="ui-spinner" style={{ verticalAlign: 'middle', marginRight: '8px' }} aria-hidden="true" />
        正在加载评论...
      </div>
    );
  }

  if (error && fetchedComments.length === 0) {
    return (
      <div>
        <div className="ui-alert ui-alert--error" role="alert">
          {error}
        </div>
        <button type="button" className="ui-btn ui-btn--secondary" onClick={() => fetchComments(false)}>
          重试加载评论
        </button>
      </div>
    );
  }

  if (!fetchedComments || fetchedComments.length === 0) {
    return <p className="comments-empty">暂无评论，快来抢沙发吧。</p>;
  }

  return (
    <div>
      {refreshing && (
        <div className="comments-list__refresh" role="status" aria-live="polite" style={{ marginBottom: '0.75rem' }}>
          <span className="ui-spinner" aria-hidden="true" />
          <span>正在刷新...</span>
        </div>
      )}

      {fetchedComments.map((comment) => (
        <CommentItem
          key={comment.id}
          comment={comment}
          initialIsLiked={likedCommentIds.has(comment.id)}
          onCommentUpdated={handleCommentUpdated}
          onCommentDeleted={handleCommentDeleted}
          onLikeToggled={handleLikeToggled}
        />
      ))}

      {error && (
        <div className="ui-alert ui-alert--error" role="alert">
          {error}
        </div>
      )}

      {hasMore && (
        <button
          type="button"
          className="ui-btn ui-btn--secondary ui-btn--full"
          onClick={() => fetchComments(true)}
          disabled={loadingMore}
        >
          {loadingMore ? '正在加载更多评论...' : '加载更多评论'}
        </button>
      )}
    </div>
  );
};

export default CommentList;
