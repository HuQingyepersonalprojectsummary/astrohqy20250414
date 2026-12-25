import React, { useState, useCallback } from 'react';
import CommentList from './CommentList.jsx';
import CommentForm from './CommentForm.jsx';

const CommentsContainer = ({ postSlug }) => {
  const [refreshKey, setRefreshKey] = useState(0);

  const handleCommentSubmitted = useCallback(() => {
    setRefreshKey((prev) => prev + 1);
  }, []);

  return (
    <section className="comments-box" aria-labelledby="comments-section-title">
      <div className="comments-box__header">
        <h3 id="comments-section-title" className="comments-box__title">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
          <span>评论区</span>
        </h3>
      </div>

      <CommentList postSlug={postSlug} refreshKey={refreshKey} />
      <CommentForm postSlug={postSlug} onCommentSubmitted={handleCommentSubmitted} />
    </section>
  );
};

export default CommentsContainer;
