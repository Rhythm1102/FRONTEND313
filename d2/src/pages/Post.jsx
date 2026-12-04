
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import PostHeader from '../components/PostHeader';
import { useAuth } from '../AuthContext';

function Post() {
    const { user } = useAuth();
    const navigate = useNavigate();

    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

    const [postType, setPostType] = useState('Question');
    const [plan, setPlan] = useState('Free');

    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [abstract, setAbstract] = useState('');
    const [articleText, setArticleText] = useState('');
    const [tags, setTags] = useState('');

    const [saving, setSaving] = useState(false);

    const handlePost = async (event) => {
        event.preventDefault();

        // Check login
        if (!user) {
            alert('Please log in before creating a post.');
            navigate('/login');
            return;
        }

        // Convert tags into an array
        const tagList = tags
            .split(',')
            .map(tag => tag.trim())
            .filter(tag => tag !== '');

        // Validate title
        if (!title.trim()) {
            alert('Please enter a title.');
            return;
        }

        if (title.trim().length > 150) {
            alert('Title cannot exceed 150 characters.');
            return;
        }

        // Validate Question
        if (postType === 'Question' && !description.trim()) {
            alert('Please describe your problem.');
            return;
        }

        // Validate Article
        if (postType === 'Article' && !abstract.trim()) {
            alert('Please enter an abstract.');
            return;
        }

        if (postType === 'Article' && !articleText.trim()) {
            alert('Please enter the article text.');
            return;
        }

        // Validate tags
        if (tagList.length === 0) {
            alert('Please enter at least one tag.');
            return;
        }

        if (tagList.length > 10) {
            alert('You can enter a maximum of three tags.');
            return;
        }

        if (tagList.some(tag => tag.length > 30)) {
            alert('Each tag must be 30 characters or less.');
            return;
        }

        setSaving(true);

        try {
            // Get JWT token from localStorage
            const token = localStorage.getItem('token');

            if (!token) {
                alert('Your session has expired. Please log in again.');
                navigate('/login');
                return;
            }

            // Prepare post details
            const postData = {
                postType,
                plan,
                title: title.trim(),
                description: postType === 'Question'
                    ? description.trim()
                    : '',
                abstract: postType === 'Article'
                    ? abstract.trim()
                    : '',
                articleText: postType === 'Article'
                    ? articleText.trim()
                    : '',
                tags: tagList
            };

            // Send post to backend
            const response = await fetch(`${API_URL}/api/posts`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(postData)
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || 'Unable to save post.');
            }

            // Display success message
            alert(result.message);

            // Reset form
            setPostType('Question');
            setPlan('Free');
            setTitle('');
            setDescription('');
            setAbstract('');
            setArticleText('');
            setTags('');

        } catch (error) {
            console.error('Error saving post:', error);
            alert(error.message || 'Something went wrong. Please try again.');
        } finally {
            setSaving(false);
        }
    };

    return (
        <div>
            <PostHeader />

            <main className="post-container">

                <h2>New Post</h2>

                {/* Select post type */}
                <div className="post-type">

                    <label>
                        <input
                            type="radio"
                            name="postType"
                            value="Question"
                            checked={postType === 'Question'}
                            onChange={() => setPostType('Question')}
                        />
                        Question
                    </label>

                    <label>
                        <input
                            type="radio"
                            name="postType"
                            value="Article"
                            checked={postType === 'Article'}
                            onChange={() => setPostType('Article')}
                        />
                        Article
                    </label>

                </div>

                {/* Select post plan */}
                <div className="form-group">
                    <label htmlFor="plan">Select Post Plan</label>

                    <select
                        id="plan"
                        value={plan}
                        onChange={(event) => setPlan(event.target.value)}
                        required
                    >
                        <option value="Free">Free</option>
                        <option value="Paid">Paid</option>
                    </select>
                </div>

                <h3>What do you want to ask or share?</h3>

                <p className="post-description">
                    This section changes depending on the type of post you select.
                </p>

                <form onSubmit={handlePost} noValidate>

                    {/* Title */}
                    <div className="form-group">
                        <label htmlFor="title">Title</label>

                        <input
                            id="title"
                            type="text"
                            value={title}
                            onChange={(event) => setTitle(event.target.value)}
                            placeholder={
                                postType === 'Question'
                                    ? 'Start your question with how, what, why, etc.'
                                    : 'Enter a descriptive title'
                            }
                            maxLength={150}
                            required
                        />
                    </div>

                    {/* Question fields */}
                    {postType === 'Question' && (
                        <div className="form-group">

                            <label htmlFor="description">
                                Describe your problem
                            </label>

                            <textarea
                                id="description"
                                value={description}
                                onChange={(event) =>
                                    setDescription(event.target.value)
                                }
                                rows="8"
                                required
                            />

                        </div>
                    )}

                    {/* Article fields */}
                    {postType === 'Article' && (
                        <>
                            <div className="form-group">

                                <label htmlFor="abstract">Abstract</label>

                                <textarea
                                    id="abstract"
                                    value={abstract}
                                    onChange={(event) =>
                                        setAbstract(event.target.value)
                                    }
                                    placeholder="Enter a short abstract"
                                    rows="3"
                                    required
                                />

                            </div>

                            <div className="form-group">

                                <label htmlFor="articleText">
                                    Article Text
                                </label>

                                <textarea
                                    id="articleText"
                                    value={articleText}
                                    onChange={(event) =>
                                        setArticleText(event.target.value)
                                    }
                                    placeholder="Enter your article"
                                    rows="8"
                                    required
                                />

                            </div>
                        </>
                    )}

                    {/* Tags */}
                    <div className="form-group">

                        <label htmlFor="tags">Tags</label>

                        <input
                            id="tags"
                            type="text"
                            value={tags}
                            onChange={(event) => setTags(event.target.value)}
                            placeholder="Add up to 3 comma-separated tags, e.g. Java, React"
                            required
                        />

                    </div>

                    {/* Submit */}
                    <button
                        type="submit"
                        className="post-button"
                        disabled={saving}
                    >
                        {saving ? 'Saving...' : 'Post'}
                    </button>

                </form>

            </main>
        </div>
    );
}

export default Post;
