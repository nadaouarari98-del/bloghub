import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { postService, categoryService } from '../services/api';
import './BlogList.css';

const BlogList = () => {
  const [posts, setPosts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');

  useEffect(() => {
    fetchPosts();
    fetchCategories();
  }, [currentPage, selectedCategory]);

  const fetchPosts = async () => {
    try {
      setLoading(true);
      const params = {
        page: currentPage,
        per_page: 12,
        ...(selectedCategory && { category: selectedCategory }),
      };
      const data = await postService.getAll(params);
      setPosts(data.data || []);
      setTotalPages(data.last_page || 1);
    } catch (error) {
      console.error('Error fetching posts:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const data = await categoryService.getAll();
      setCategories(data || []);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const data = await postService.getAll({ search: searchTerm });
      setPosts(data.data || []);
      setTotalPages(data.last_page || 1);
    } catch (error) {
      console.error('Error searching posts:', error);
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

  return (
    <div className="blog-list-container">
      <section className="hero-section">
        <div className="hero-content">
          <h1>Welcome to BlogHub</h1>
          <p>Discover amazing stories, insights, and ideas</p>
        </div>
      </section>

      <div className="blog-content">
        <div className="sidebar">
          <div className="search-box">
            <h3>Search</h3>
            <form onSubmit={handleSearch}>
              <input
                type="text"
                placeholder="Search posts..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <button type="submit">Search</button>
            </form>
          </div>

          <div className="categories-box">
            <h3>Categories</h3>
            <ul>
              <li>
                <button
                  className={!selectedCategory ? 'active' : ''}
                  onClick={() => {
                    setSelectedCategory('');
                    setCurrentPage(1);
                  }}
                >
                  All Posts
                </button>
              </li>
              {categories.map((category) => (
                <li key={category.id}>
                  <button
                    className={selectedCategory === category.slug ? 'active' : ''}
                    onClick={() => {
                      setSelectedCategory(category.slug);
                      setCurrentPage(1);
                    }}
                  >
                    {category.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="posts-section">
          {loading ? (
            <div className="loading">Loading posts...</div>
          ) : posts.length === 0 ? (
            <div className="no-posts">No posts found</div>
          ) : (
            <>
              <div className="posts-grid">
                {posts.map((post) => (
                  <article key={post.id} className="post-card">
                    <Link to={`/post/${post.slug}`} className="post-link">
                      <div className="post-image">
                        <img
                          src={getImageUrl(post.featured_image)}
                          alt={post.title}
                          onError={(e) => {
                            e.target.src = '/placeholder.jpg';
                          }}
                        />
                        {post.category && (
                          <span className="post-category">{post.category.name}</span>
                        )}
                      </div>
                      <div className="post-content">
                        <h2>{post.title}</h2>
                        <div className="post-meta">
                          <span className="post-author">
                            By {post.user?.name || 'Admin'}
                          </span>
                          <span className="post-date">
                            {formatDate(post.published_at)}
                          </span>
                        </div>
                        <p className="post-excerpt">
                          {post.excerpt || post.content.substring(0, 150) + '...'}
                        </p>
                        <div className="post-footer">
                          <span className="read-more">Read More →</span>
                          {post.reading_time > 0 && (
                            <span className="reading-time">{post.reading_time} min read</span>
                          )}
                        </div>
                      </div>
                    </Link>
                  </article>
                ))}
              </div>

              {totalPages > 1 && (
                <div className="pagination">
                  <button
                    onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                    disabled={currentPage === 1}
                  >
                    Previous
                  </button>
                  <span className="page-info">
                    Page {currentPage} of {totalPages}
                  </span>
                  <button
                    onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
                    disabled={currentPage === totalPages}
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default BlogList;
