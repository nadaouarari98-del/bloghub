import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { postService, categoryService } from '../services/api';
import './PostEditor.css';

const PostEditor = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [formData, setFormData] = useState({
    title: '',
    content: '',
    excerpt: '',
    category_id: '',
    featured_image: null,
    is_published: false,
    tags: [],
  });
  const [categories, setCategories] = useState([]);
  const [tagInput, setTagInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [preview, setPreview] = useState(false);
  const [imagePreview, setImagePreview] = useState('');
  const [existingImage, setExistingImage] = useState('');

  useEffect(() => {
    fetchCategories();
    if (isEdit) {
      fetchPost();
    }
  }, [id]);

  const fetchCategories = async () => {
    try {
      const data = await categoryService.getAll();
      setCategories(data || []);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const fetchPost = async () => {
    try {
      setLoading(true);
      const data = await postService.getById(id);
      setFormData({
        title: data.title || '',
        content: data.content || '',
        excerpt: data.excerpt || '',
        category_id: data.category_id || '',
        featured_image: null,
        is_published: data.is_published || false,
        tags: data.tags || [],
      });
      setExistingImage(data.featured_image || '');
      setTagInput(Array.isArray(data.tags) ? data.tags.join(', ') : '');
    } catch (error) {
      console.error('Error fetching post:', error);
      setError('Post not found');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value,
    });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData({ ...formData, featured_image: file });
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleAddTag = () => {
    if (tagInput.trim() && !formData.tags.includes(tagInput.trim())) {
      setFormData({
        ...formData,
        tags: [...formData.tags, tagInput.trim()],
      });
      setTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove) => {
    setFormData({
      ...formData,
      tags: formData.tags.filter((tag) => tag !== tagToRemove),
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (isEdit) {
        await postService.update(id, formData);
        alert('Post updated successfully!');
      } else {
        await postService.create(formData);
        alert('Post created successfully!');
      }
      navigate('/admin/dashboard');
    } catch (err) {
      console.error('Error saving post:', err);
      setError(err.response?.data?.message || 'Failed to save post');
    } finally {
      setLoading(false);
    }
  };

  const getImageUrl = (imagePath) => {
    if (!imagePath) return '';
    if (imagePath.startsWith('http')) return imagePath;
    return `http://localhost:8000${imagePath}`;
  };

  if (loading && isEdit) {
    return <div className="loading">Loading post...</div>;
  }

  return (
    <div className="post-editor-container">
      <div className="editor-header">
        <h1>{isEdit ? 'Edit Post' : 'Create New Post'}</h1>
        <button onClick={() => navigate('/admin/dashboard')} className="back-btn">
          ← Back to Dashboard
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <form onSubmit={handleSubmit} className="editor-form">
        <div className="editor-layout">
          <div className="editor-main">
            <div className="form-group">
              <label htmlFor="title">Post Title *</label>
              <input
                type="text"
                id="title"
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
                placeholder="Enter an engaging title..."
              />
            </div>

            <div className="form-group">
              <label htmlFor="excerpt">Excerpt (Optional)</label>
              <textarea
                id="excerpt"
                name="excerpt"
                value={formData.excerpt}
                onChange={handleChange}
                rows="3"
                placeholder="Brief summary of your post..."
              />
            </div>

            <div className="form-group">
              <div className="content-header">
                <label htmlFor="content">Content (Markdown) *</label>
                <button
                  type="button"
                  onClick={() => setPreview(!preview)}
                  className="preview-toggle"
                >
                  {preview ? '✏️ Edit' : '👁️ Preview'}
                </button>
              </div>

              {!preview ? (
                <textarea
                  id="content"
                  name="content"
                  value={formData.content}
                  onChange={handleChange}
                  required
                  rows="20"
                  placeholder="Write your post content using Markdown...

**Examples:**
# Heading 1
## Heading 2
**Bold text**
*Italic text*
[Link text](url)
![Image](url)
- List item
1. Numbered list"
                />
              ) : (
                <div className="markdown-preview">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {formData.content}
                  </ReactMarkdown>
                </div>
              )}
            </div>
          </div>

          <div className="editor-sidebar">
            <div className="sidebar-section">
              <h3>Publish</h3>
              <div className="form-group">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    name="is_published"
                    checked={formData.is_published}
                    onChange={handleChange}
                  />
                  <span>Publish immediately</span>
                </label>
              </div>
              <button type="submit" className="publish-btn" disabled={loading}>
                {loading ? 'Saving...' : isEdit ? 'Update Post' : 'Create Post'}
              </button>
            </div>

            <div className="sidebar-section">
              <h3>Category</h3>
              <select
                name="category_id"
                value={formData.category_id}
                onChange={handleChange}
              >
                <option value="">Select Category</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="sidebar-section">
              <h3>Featured Image</h3>
              <div className="image-upload-area">
                <input
                  type="file"
                  id="featured_image"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="file-input"
                />
                <label htmlFor="featured_image" className="file-label">
                  Choose Image
                </label>
                {(imagePreview || existingImage) && (
                  <div className="image-preview-box">
                    <img
                      src={imagePreview || getImageUrl(existingImage)}
                      alt="Preview"
                    />
                  </div>
                )}
              </div>
            </div>

            <div className="sidebar-section">
              <h3>Tags</h3>
              <div className="tags-input-group">
                <input
                  type="text"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag())}
                  placeholder="Add tag..."
                />
                <button type="button" onClick={handleAddTag} className="add-tag-btn">
                  Add
                </button>
              </div>
              <div className="tags-list">
                {formData.tags.map((tag, index) => (
                  <span key={index} className="tag-item">
                    {tag}
                    <button
                      type="button"
                      onClick={() => handleRemoveTag(tag)}
                      className="remove-tag"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default PostEditor;
