import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Search, Calendar, Clock, Eye, ArrowRight } from 'lucide-react';
import { postService, categoryService } from '../services/api';
import './Home.css';

const Home = () => {
  const [posts, setPosts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [featuredPost, setFeaturedPost] = useState(null);

  useEffect(() => {
    fetchData();
  }, [searchTerm, selectedCategory]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const params = {};
      if (searchTerm) params.search = searchTerm;
      if (selectedCategory) params.category = selectedCategory;

      const [postsData, categoriesData] = await Promise.all([
        postService.getAll(params),
        categoryService.getAll(),
      ]);

      setPosts(postsData.data || []);
      setCategories(categoriesData || []);
      
      if (postsData.data && postsData.data.length > 0 && !searchTerm && !selectedCategory) {
        setFeaturedPost(postsData.data[0]);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <>
      <Helmet>
        <title>BlogHub - Where Ideas Come to Life</title>
        <meta name="description" content="Discover insightful articles on technology, design, business, and lifestyle. Join our community of creative writers and thinkers." />
      </Helmet>

      <div className="home">
        {/* Hero Section */}
        <section className="hero">
          <div className="container">
            <div className="hero-content">
              <h1 className="hero-title">
                Where Ideas
                <span className="hero-title-highlight"> Come to Life</span>
              </h1>
              <p className="hero-subtitle">
                Discover stories, thinking, and expertise from writers on any topic.
              </p>
              
              {/* Search Bar */}
              <div className="search-bar">
                <Search className="search-icon" size={20} />
                <input
                  type="text"
                  placeholder="Search articles..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="search-input"
                />
              </div>

              {/* Categories Filter */}
              <div className="categories-filter">
                <button
                  className={`category-chip ${!selectedCategory ? 'active' : ''}`}
                  onClick={() => setSelectedCategory('')}
                >
                  All
                </button>
                {categories.map((category) => (
                  <button
                    key={category.id}
                    className={`category-chip ${selectedCategory === category.slug ? 'active' : ''}`}
                    onClick={() => setSelectedCategory(category.slug)}
                    style={{
                      '--category-color': category.color,
                    }}
                  >
                    {category.name}
                    <span className="category-count">{category.posts_count}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Featured Post */}
        {featuredPost && !searchTerm && !selectedCategory && (
          <section className="featured-section">
            <div className="container">
              <h2 className="section-title">Featured Story</h2>
              <Link to={`/post/${featuredPost.slug}`} className="featured-post">
                <div className="featured-image-wrapper">
                  {featuredPost.featured_image ? (
                    <img src={featuredPost.featured_image} alt={featuredPost.title} className="featured-image" />
                  ) : (
                    <div className="featured-image-placeholder">
                      <span className="placeholder-icon">✦</span>
                    </div>
                  )}
                  <div className="featured-overlay">
                    <div className="featured-meta">
                      <span className="featured-category" style={{ backgroundColor: featuredPost.category?.color }}>
                        {featuredPost.category?.name}
                      </span>
                      <div className="featured-stats">
                        <span><Clock size={16} /> {featuredPost.reading_time_text}</span>
                        <span><Eye size={16} /> {featuredPost.views}</span>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="featured-content">
                  <h3 className="featured-title">{featuredPost.title}</h3>
                  <p className="featured-excerpt">{featuredPost.excerpt}</p>
                  <div className="featured-author">
                    <div className="author-avatar">{featuredPost.user?.name[0]}</div>
                    <div>
                      <div className="author-name">{featuredPost.user?.name}</div>
                      <div className="author-date">
                        <Calendar size={14} />
                        {formatDate(featuredPost.published_at)}
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            </div>
          </section>
        )}

        {/* Posts Grid */}
        <section className="posts-section">
          <div className="container">
            <div className="section-header">
              <h2 className="section-title">
                {searchTerm ? `Search Results for "${searchTerm}"` : 
                 selectedCategory ? `${categories.find(c => c.slug === selectedCategory)?.name} Articles` : 
                 'Latest Articles'}
              </h2>
            </div>

            {loading ? (
              <div className="loading-container">
                <div className="loading-spinner"></div>
                <p>Loading articles...</p>
              </div>
            ) : posts.length === 0 ? (
              <div className="empty-state">
                <p>No articles found. Try adjusting your search or filters.</p>
              </div>
            ) : (
              <div className="posts-grid">
                {posts.slice(featuredPost && !searchTerm && !selectedCategory ? 1 : 0).map((post, index) => (
                  <article key={post.id} className="post-card" style={{ animationDelay: `${index * 0.1}s` }}>
                    <Link to={`/post/${post.slug}`} className="post-link">
                      <div className="post-image-wrapper">
                        {post.featured_image ? (
                          <img src={post.featured_image} alt={post.title} className="post-image" />
                        ) : (
                          <div className="post-image-placeholder">
                            <span className="placeholder-icon">✦</span>
                          </div>
                        )}
                        {post.category && (
                          <span className="post-category" style={{ backgroundColor: post.category.color }}>
                            {post.category.name}
                          </span>
                        )}
                      </div>
                      <div className="post-content">
                        <h3 className="post-title">{post.title}</h3>
                        <p className="post-excerpt">{post.excerpt}</p>
                        <div className="post-meta">
                          <div className="post-author">
                            <div className="author-avatar-small">{post.user?.name[0]}</div>
                            <span>{post.user?.name}</span>
                          </div>
                          <div className="post-stats">
                            <span><Clock size={14} /> {post.reading_time_text}</span>
                          </div>
                        </div>
                        <div className="post-footer">
                          <span className="post-date">{formatDate(post.published_at)}</span>
                          <span className="read-more">
                            Read More <ArrowRight size={16} />
                          </span>
                        </div>
                      </div>
                    </Link>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </>
  );
};

export default Home;