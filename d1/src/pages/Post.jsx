import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import PostHeader from '../components/PostHeader';
import { useAuth } from '../AuthContext';

function Post() {

    const { user } = useAuth();
    const navigate = useNavigate();

    const [postType, setPostType] = useState('Question');
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [abstract, setAbstract] = useState('');
    const [articleText, setArticleText] = useState('');
    const [tags, setTags] = useState('');
    const [saving, setSaving] = useState(false);

    const handlePost = async (event) => {

        event.preventDefault();

        // Check whether user is logged in
        if (!user) {
            alert('Please log in before creating a post.');
            navigate('/login');
            return;
        }

        // Get tags
        const tagList = tags
            .split(',')
            .map(tag => tag.trim())
            .filter(tag => tag !== '');

        // Validate title
        if (!title.trim()) {
            alert('Please enter a title.');
            return;
        }

        // Validate question
        if (postType === 'Question' && !description.trim()) {
            alert('Please describe your problem.');
            return;
        }

        // Validate article
        if (postType === 'Article' && !abstract.trim()) {
            alert('Please enter an abstract.');
            return;
        }

        if (postType === 'Article' && !articleText.trim()) {
            alert('Please enter the article text.');
            return;
        }

        // Validate tags
        if (tagList.length > 3) {
            alert('You can enter a maximum of three tags.');
            return;
        }

        if (tagList.length === 0) {
            alert('Please enter at least one tag.');
            return;
        }

        setSaving(true);

        try {

            // Get JWT from localStorage
            const token = localStorage.getItem('token');

            if (!token) {
                alert('Your session has expired. Please log in again.');
                navigate('/login');
                return;
            }

            // Prepare post information
            const postData = {
                postType,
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

            // Send post to Express backend
            const response = await fetch(
                'http://localhost:5000/posts',
                {
                    method: 'POST',

                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },

                    body: JSON.stringify(postData)
                }
            );

            const data = await response.json();

            // Check response
            if (!response.ok) {

                if (response.status === 401 || response.status === 403) {
                    alert('Your session has expired. Please log in again.');
                    navigate('/login');
                    return;
                }

                throw new Error(data.message || 'Unable to save your post.');
            }

            // Successful post
            alert(data.message);

            // Clear form
            setPostType('Question');
            setTitle('');
            setDescription('');
            setAbstract('');
            setArticleText('');
            setTags('');

        } catch (error) {

            console.error('Error saving post:', error);

            alert(error.message || 'Unable to save your post. Please try again.');

        } finally {

            setSaving(false);

        }

    };

    return (

        <div>

            <PostHeader />

            <main className="post-container">

                <h2>New Post</h2>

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

                <h3>What do you want to ask or share</h3>

                <p className="post-description">
                    This section changes depending on the type of post you select.
                </p>

                <form onSubmit={handlePost} noValidate>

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
                        />

                    </div>

                    {postType === 'Question' && (

                        <div className="form-group">

                            <label htmlFor="description">
                                Describe your problem
                            </label>

                            <textarea
                                id="description"
                                value={description}
                                onChange={(event) => setDescription(event.target.value)}
                                rows="8"
                            />

                        </div>

                    )}

                    {postType === 'Article' && (

                        <>

                            <div className="form-group">

                                <label htmlFor="abstract">Abstract</label>

                                <textarea
                                    id="abstract"
                                    value={abstract}
                                    onChange={(event) => setAbstract(event.target.value)}
                                    placeholder="Enter a short abstract"
                                    rows="3"
                                />

                            </div>

                            <div className="form-group">

                                <label htmlFor="articleText">
                                    Article Text
                                </label>

                                <textarea
                                    id="articleText"
                                    value={articleText}
                                    onChange={(event) => setArticleText(event.target.value)}
                                    placeholder="Enter your article"
                                    rows="8"
                                />

                            </div>

                        </>

                    )}

                    <div className="form-group">

                        <label htmlFor="tags">Tags</label>

                        <input
                            id="tags"
                            type="text"
                            value={tags}
                            onChange={(event) => setTags(event.target.value)}
                            placeholder="Add up to 3 comma-separated tags"
                        />

                    </div>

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