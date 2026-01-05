import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { postService, commentService } from '../services/api';
import CommentSection from '../components/CommentSection';
import './SinglePost.css';

const SinglePost = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchPost();
  }, [slug]);

  const fetchPost = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await postService.getBySlug(slug);
      setPost(data);

      // Update page title
      document.title = `${data.title} | BlogHub`;
    } catch (err) {
      console.error('Error fetching post:', err);
      setError('Post not found');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const getImageUrl = (imagePath) => {
    if (!imagePath) return '/placeholder.jpg';
    if (imagePath.startsWith('http')) return imagePath;
    return `http://localhost:8000${imagePath}`;
  };

  if (loading) {
    return (
      <div className="single-post-container">
        <div className="loading">Loading post...</div>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="single-post-container">
        <div className="error-message">
          <h2>{error || 'Post not found'}</h2>
          <Link to="/" className="back-link">← Back to Home</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="single-post-container">
      <article className="post-article">
        <div className="post-header">
          <Link to="/" className="back-link">← Back to Blog</Link>

          {post.category && (
            <span className="post-category-badge">{post.category.name}</span>
          )}

          <h1 className="post-title">{post.title}</h1>

          <div className="post-meta-info">
            <div className="author-info">
              <div className="author-avatar">
                {post.user?.name?.charAt(0).toUpperCase() || 'A'}
              </div>
              <div>
                <div className="author-name">{post.user?.name || 'Admin'}</div>
                <div className="post-date">{formatDate(post.published_at)}</div>
              </div>
            </div>
            <div className="post-stats">
              {post.reading_time > 0 && (
                <span className="stat-item">{post.reading_time} min read</span>
              )}
              <span className="stat-item">{post.views} views</span>
              <span className="stat-item">{post.comments?.length || 0} comments</span>
            </div>
          </div>
        </div>

        {post.featured_image && (
          <div className="post-featured-image">
            <img
              src={getImageUrl(post.featured_image)}
              alt={post.title}
              onError={(e) => {
                e.target.src = '/placeholder.jpg';
              }}
            />
          </div>
        )}

        {post.excerpt && (
          <div className="post-excerpt">
            <p>{post.excerpt}</p>
          </div>
        )}

        <div className="post-body">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {post.content}
          </ReactMarkdown>
        </div>

        {post.tags && post.tags.length > 0 && (
          <div className="post-tags">
            <h3>Tags:</h3>
            <div className="tags-list">
              {post.tags.map((tag, index) => (
                <span key={index} className="tag">
                  #{tag}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="post-footer">
          <div className="share-section">
            <h3>Share this post:</h3>
            <div className="share-buttons">
              <button
                onClick={() => {
                  navigator.clipboard.writeText(window.location.href);
                  alert('Link copied to clipboard!');
                }}
                className="share-btn"
              >
                📋 Copy Link
              </button>
              <a
                href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(
                  post.title
                )}&url=${encodeURIComponent(window.location.href)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="share-btn"
              >
                🐦 Twitter
              </a>
              <a
                href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
                  window.location.href
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="share-btn"
              >
                📘 Facebook
              </a>
            </div>
          </div>
        </div>
      </article>

      <CommentSection postId={post.id} initialComments={post.comments || []} />
    </div>
  );
};

export default SinglePost;
