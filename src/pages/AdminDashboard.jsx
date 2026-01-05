import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { postService, authService } from '../services/api';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const currentUser = authService.getCurrentUser();
    if (!currentUser) {
      navigate('/admin/login');
      return;
    }
    setUser(currentUser);
    fetchPosts();
  }, [navigate]);

  const fetchPosts = async () => {
    try {
      setLoading(true);
      const data = await postService.getAdminPosts();
      setPosts(data.data || []);
    } catch (error) {
      console.error('Error fetching posts:', error);
      if (error.response?.status === 401) {
        navigate('/admin/login');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this post?')) {
      return;
    }

    try {
      await postService.delete(id);
      setPosts(posts.filter((post) => post.id !== id));
      alert('Post deleted successfully!');
    } catch (error) {
      console.error('Error deleting post:', error);
      alert('Failed to delete post');
    }
  };

  const handleLogout = async () => {
    try {
      await authService.logout();
      navigate('/admin/login');
    } catch (error) {
      console.error('Error logging out:', error);
      navigate('/admin/login');
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div className="admin-dashboard">
      <div className="admin-header">
        <div className="admin-header-content">
          <h1>BlogHub Dashboard</h1>
          <div className="admin-user-info">
            <span>Welcome, {user?.name || 'Admin'}</span>
            <button onClick={handleLogout} className="logout-btn">
              Logout
            </button>
          </div>
        </div>
      </div>

      <div className="dashboard-content">
        <div className="dashboard-actions">
          <Link to="/admin/posts/new" className="btn btn-primary">
            ✍️ Create New Post
          </Link>
          <Link to="/" className="btn btn-secondary">
            🏠 View Blog
          </Link>
        </div>

        <div className="posts-table-container">
          <h2>Your Posts</h2>

          {loading ? (
            <div className="loading">Loading posts...</div>
          ) : posts.length === 0 ? (
            <div className="no-posts-message">
              <p>No posts yet. Create your first post!</p>
              <Link to="/admin/posts/new" className="btn btn-primary">
                Create Post
              </Link>
            </div>
          ) : (
            <table className="posts-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Status</th>
                  <th>Views</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {posts.map((post) => (
                  <tr key={post.id}>
                    <td className="post-title-cell">
                      <Link to={`/post/${post.slug}`} target="_blank">
                        {post.title}
                      </Link>
                    </td>
                    <td>{post.category?.name || '-'}</td>
                    <td>
                      <span className={`status-badge ${post.is_published ? 'published' : 'draft'}`}>
                        {post.is_published ? 'Published' : 'Draft'}
                      </span>
                    </td>
                    <td>{post.views}</td>
                    <td>{formatDate(post.created_at)}</td>
                    <td className="actions-cell">
                      <Link
                        to={`/admin/posts/edit/${post.id}`}
                        className="action-btn edit-btn"
                      >
                        Edit
                      </Link>
                      <button
                        onClick={() => handleDelete(post.id)}
                        className="action-btn delete-btn"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
