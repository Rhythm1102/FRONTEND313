import { useEffect, useState } from "react";
import PostHeader from "../components/PostHeader";
import { useAuth } from "../AuthContext";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

function BrowsePosts() {
    const { user } = useAuth();

    const [posts, setPosts] = useState([]);
    const [subscription, setSubscription] = useState("Free");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [typeFilter, setTypeFilter] = useState("All");
    const [planFilter, setPlanFilter] = useState("All");
    const [tagFilter, setTagFilter] = useState("");
    const [dateFilter, setDateFilter] = useState("");

    const [hiddenPosts, setHiddenPosts] = useState([]);
    const [expandedPosts, setExpandedPosts] = useState([]);

    // Fetch posts from backend
    useEffect(() => {
        const fetchPosts = async () => {
            try {
                setLoading(true);
                setError("");

                // Get JWT token from localStorage
                const token = localStorage.getItem("token");

                const headers = {};

                // Send token if user is logged in
                if (token) {
                    headers.Authorization = `Bearer ${token}`;
                }

                const response = await fetch(`${API_URL}/api/posts`, {
                    headers
                });

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || "Unable to load posts.");
                }

                setPosts(data.posts || []);
                setSubscription(data.subscription || "Free");

            } catch (err) {
                console.error("Error fetching posts:", err);
                setError(err.message);

            } finally {
                setLoading(false);
            }
        };

        fetchPosts();
    }, [user]);

    // Hide a post locally
    const hidePost = (id) => {
        setHiddenPosts((previous) => [...previous, id]);
    };

    // Expand or collapse a post
    const toggleExpand = (id) => {
        setExpandedPosts((previous) =>
            previous.includes(id)
                ? previous.filter((item) => item !== id)
                : [...previous, id]
        );
    };

    // Reset filters and hidden posts
    const resetFilters = () => {
        setTypeFilter("All");
        setPlanFilter("All");
        setTagFilter("");
        setDateFilter("");
        setHiddenPosts([]);
        setExpandedPosts([]);
    };

    // Apply filters to posts already permitted by backend
    const filteredPosts = posts.filter((post) => {
        if (hiddenPosts.includes(post.id)) return false;

        if (typeFilter !== "All" && post.postType !== typeFilter) {
            return false;
        }

        if (planFilter !== "All" && post.plan !== planFilter) {
            return false;
        }

        if (
            tagFilter.trim() &&
            !(post.tags || []).some((tag) =>
                tag.toLowerCase().includes(tagFilter.toLowerCase().trim())
            )
        ) {
            return false;
        }

        if (dateFilter && post.createdAt) {
            const postDate = new Date(post.createdAt)
                .toISOString()
                .slice(0, 10);

            if (postDate !== dateFilter) return false;
        }

        return true;
    });

    return (
        <div>
            <PostHeader />

            <main className="browse-container">
                <h2>Browse Posts</h2>

                <p>
                    Your current subscription: <strong>{subscription}</strong>
                </p>

                <div className="browse-filters">
                    <label>
                        Post Type
                        <select
                            value={typeFilter}
                            onChange={(e) => setTypeFilter(e.target.value)}
                        >
                            <option value="All">All</option>
                            <option value="Question">Question</option>
                            <option value="Article">Article</option>
                        </select>
                    </label>

                    <label>
                        Post Plan
                        <select
                            value={planFilter}
                            onChange={(e) => setPlanFilter(e.target.value)}
                        >
                            <option value="All">All</option>
                            <option value="Free">Free</option>
                            <option value="Paid">Paid</option>
                        </select>
                    </label>

                    <label>
                        Search Tag
                        <input
                            type="text"
                            value={tagFilter}
                            onChange={(e) => setTagFilter(e.target.value)}
                            placeholder="Enter a tag"
                        />
                    </label>

                    <label>
                        Created Date
                        <input
                            type="date"
                            value={dateFilter}
                            onChange={(e) => setDateFilter(e.target.value)}
                        />
                    </label>

                    <button type="button" onClick={resetFilters}>
                        Reset Filters
                    </button>
                </div>

                {loading && <p>Loading posts...</p>}

                {error && <p className="browse-error">{error}</p>}

                {!loading && !error && (
                    <>
                        <h3>Available Posts ({filteredPosts.length})</h3>

                        {filteredPosts.length === 0 ? (
                            <p>No posts found.</p>
                        ) : (
                            <div className="posts-list">
                                {filteredPosts.map((post) => {
                                    const expanded = expandedPosts.includes(post.id);

                                    return (
                                        <article className="browse-post-card" key={post.id}>
                                            <div className="post-card-heading">
                                                <h3>{post.title}</h3>
                                                <span>{post.plan || "Free"}</span>
                                            </div>

                                            <p>
                                                <strong>Type:</strong> {post.postType}
                                            </p>

                                            <p>
                                                <strong>Author:</strong> {post.authorName}
                                            </p>

                                            <p>
                                                <strong>Date:</strong>{" "}
                                                {post.createdAt
                                                    ? new Date(post.createdAt).toLocaleDateString()
                                                    : "Not available"}
                                            </p>

                                            <p>
                                                <strong>Tags:</strong>{" "}
                                                {(post.tags || []).join(", ")}
                                            </p>

                                            {post.postType === "Question" && (
                                                <p>
                                                    {expanded
                                                        ? post.description
                                                        : `${(post.description || "").slice(0, 120)}${(post.description || "").length > 120
                                                            ? "..."
                                                            : ""
                                                        }`}
                                                </p>
                                            )}

                                            {post.postType === "Article" && (
                                                <>
                                                    <p>
                                                        <strong>Abstract:</strong> {post.abstract}
                                                    </p>

                                                    {expanded && (
                                                        <p>{post.articleText}</p>
                                                    )}
                                                </>
                                            )}

                                            <button
                                                type="button"
                                                onClick={() => toggleExpand(post.id)}
                                            >
                                                {expanded ? "Show Less" : "Read More"}
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => hidePost(post.id)}
                                            >
                                                Hide Post
                                            </button>
                                        </article>
                                    );
                                })}
                            </div>
                        )}
                    </>
                )}
            </main>
        </div>
    );
}

export default BrowsePosts;