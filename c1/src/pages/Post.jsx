import { useState } from 'react';
import PostHeader from '../components/PostHeader';

function Post() {
    const [postType, setPostType] = useState('Question');

    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [abstract, setAbstract] = useState('');
    const [articleText, setArticleText] = useState('');
    const [tags, setTags] = useState('');

    const handlePost = (event) => {
        event.preventDefault();

        const tagList = tags
            .split(',')
            .map((tag) => tag.trim())
            .filter((tag) => tag !== '');

        if (!title.trim()) {
            alert('Please enter a title.');
            return;
        }

        if (postType === 'Question' && !description.trim()) {
            alert('Please describe your problem.');
            return;
        }

        if (postType === 'Article' && !abstract.trim()) {
            alert('Please enter an abstract.');
            return;
        }

        if (postType === 'Article' && !articleText.trim()) {
            alert('Please enter the article text.');
            return;
        }

        if (tagList.length > 3) {
            alert('You can enter a maximum of three tags.');
            return;
        }

        if (tagList.length === 0) {
            alert('Please enter at least one tag.');
            return;
        }

        alert('Your post has been submitted successfully!');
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
                    This section is designed based on the type of the post.
                    It could be developed by conditional rendering.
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
                            required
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
                                onChange={(event) =>
                                    setDescription(event.target.value)
                                }
                                rows="8"
                                required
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
                                    onChange={(event) =>
                                        setAbstract(event.target.value)
                                    }
                                    placeholder="Enter a 1-paragraph abstract"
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
                                    placeholder="Enter a 1-paragraph abstract"
                                    rows="8"
                                    required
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
                            placeholder={
                                postType === 'Question'
                                    ? 'Please add up to 3 tags to describe what your question is about e.g., Java'
                                    : 'Please add up to 3 tags to describe what your article is about e.g., Java'
                            }
                            required
                        />
                    </div>

                    <button type="submit" className="post-button">
                        Post
                    </button>
                </form>
            </main>
        </div>
    );
}

export default Post;