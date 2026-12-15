import { useEffect, useState } from 'react';
import api from './api.js';
import './App.css';

function App() {
    const [posts, setPosts] = useState([]);
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [imageUrl, setImageUrl] = useState('');
    const [editingId, setEditingId] = useState(null);
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);

    
    const [method, setMethod] = useState('GET');
    const [endpoint, setEndpoint] = useState('/');
    const [requestBody, setRequestBody] = useState('{\n  "title": "My new post",\n  "content": "This is my blog post."\n}');
    const [responseData, setResponseData] = useState(null);
    const [responseStatus, setResponseStatus] = useState(null);
    const [responseTime, setResponseTime] = useState(null);
    const [requestLoading, setRequestLoading] = useState(false);

    
    async function fetchPosts() {
        try {
            const response = await api.get('/');
            setPosts(response.data);
        } catch (error) {
            setMessage('Could not load posts. Check that your backend is running.');
            console.error(error);
        }
    }

    useEffect(() => {
        fetchPosts();
    }, []);

    
    async function handleSendRequest() {
        setRequestLoading(true);
        setResponseData(null);
        setResponseStatus(null);
        setResponseTime(null);

        const startTime = Date.now();

        try {
            let data;

            if (method === 'POST' || method === 'PATCH' || method === 'PUT') {
                data = JSON.parse(requestBody);
            }

            const response = await api.request({
                method: method,
                url: endpoint,
                data: data
            });

            setResponseStatus(response.status);
            setResponseData(response.data);
            setResponseTime(Date.now() - startTime);

            if (method !== 'GET') {
                await fetchPosts();
            }
        } catch (error) {
            setResponseTime(Date.now() - startTime);

            if (error.response) {
                setResponseStatus(error.response.status);
                setResponseData(error.response.data);
            } else {
                setResponseData({
                    message: error.message || 'Request failed. Check your backend connection and JSON body.'
                });
            }
        } finally {
            setRequestLoading(false);
        }
    }

    
    async function handleSubmit(event) {
        event.preventDefault();

        const postData = { title, content };

        if (imageUrl.trim()) {
            postData.imageUrl = imageUrl;
        }

        setLoading(true);
        setMessage('');

        try {
            if (editingId) {
                await api.patch(`/${editingId}`, postData);
                setMessage('Post updated successfully!');
            } else {
                await api.post('/', postData);
                setMessage('Post created successfully!');
            }

            setTitle('');
            setContent('');
            setImageUrl('');
            setEditingId(null);
            await fetchPosts();
        } catch (error) {
            setMessage(error.response?.data?.message || 'Something went wrong.');
        } finally {
            setLoading(false);
        }
    }

    function handleEdit(post) {
        setTitle(post.title);
        setContent(post.content);
        setImageUrl(post.imageUrl || '');
        setEditingId(post._id);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    async function handleDelete(id) {
        const confirmDelete = window.confirm('Are you sure you want to delete this post?');

        if (!confirmDelete) return;

        try {
            await api.delete(`/${id}`);
            setMessage('Post deleted successfully!');
            await fetchPosts();
        } catch (error) {
            setMessage(error.response?.data?.message || 'Could not delete post.');
        }
    }

    function handleCancel() {
        setTitle('');
        setContent('');
        setImageUrl('');
        setEditingId(null);
    }

    return (
        <div className="app">
            <aside className="sidebar">
                <div className="brand">
                    <div className="brand-icon">B</div>
                    <span>Blog<span className="brand-light">API</span></span>
                </div>

                <p className="sidebar-label">WORKSPACE</p>
                <a className="nav-link active" href="#api-tester"> <span>⌘</span> API Tester</a>
                <a className="nav-link" href="#posts"> <span>▤</span> Blog Posts</a>
                <a className="nav-link" href="#create-post"> <span>＋</span> Create Post</a>

                <div className="sidebar-bottom">
                    <span className="connection-dot"></span>
                    <div>
                        <strong>Local API</strong>
                        <small>localhost:3000</small>
                    </div>
                </div>
            </aside>

            <main className="main-content">
                <header className="topbar">
                    <div>
                        <p className="eyebrow">DEVELOPER WORKSPACE</p>
                        <h1>API Dashboard</h1>
                    </div>
                    <div className="server-status"><span className="connection-dot"></span> API workspace</div>
                </header>

                <section className="welcome-section">
                    <div>
                        <p className="eyebrow purple-text">YOUR BLOG BACKEND</p>
                        <h2>Test. Manage. Create.</h2>
                        <p>Send requests to your Blog API and manage your posts in one place.</p>
                    </div>
                    <div className="welcome-symbol">{"{ }"}</div>
                </section>

                <section className="tester-section" id="api-tester">
                    <div className="section-heading">
                        <div>
                            <p className="eyebrow">REQUEST BUILDER</p>
                            <h2>API Tester</h2>
                        </div>
                        <span className="endpoint-note">Base URL: localhost:3000/api/posts</span>
                    </div>

                    <div className="request-bar">
                        <select value={method} onChange={(event) => setMethod(event.target.value)} aria-label="Request method">
                            <option>GET</option>
                            <option>POST</option>
                            <option>PATCH</option>
                            <option>DELETE</option>
                        </select>
                        <input
                            type="text"
                            value={endpoint}
                            onChange={(event) => setEndpoint(event.target.value)}
                            placeholder="/ or /POST_ID"
                            aria-label="API endpoint"
                        />
                        <button className="send-button" onClick={handleSendRequest} disabled={requestLoading}>
                            {requestLoading ? 'Sending...' : 'Send Request'}
                        </button>
                    </div>

                    <div className="request-body">
                        <div className="panel-heading">
                            <h3>Request Body</h3>
                            <span>JSON</span>
                        </div>
                        <textarea
                            value={requestBody}
                            onChange={(event) => setRequestBody(event.target.value)}
                            disabled={method === 'GET' || method === 'DELETE'}
                            aria-label="Request JSON body"
                            spellCheck="false"
                        />
                        {(method === 'GET' || method === 'DELETE') && (
                            <p className="helper-text">This request method does not need a request body.</p>
                        )}
                    </div>

                    <div className="response-panel">
                        <div className="panel-heading">
                            <h3>Response</h3>
                            <div className="response-details">
                                {responseStatus !== null && (
                                    <span className={responseStatus >= 200 && responseStatus < 300 ? 'status success' : 'status error'}>
                                        {responseStatus} {responseStatus >= 200 && responseStatus < 300 ? 'Success' : 'Error'}
                                    </span>
                                )}
                                {responseTime !== null && <span className="response-time">{responseTime} ms</span>}
                            </div>
                        </div>
                        <pre>
                            {responseData === null
                                ? 'Your response will appear here after you send a request.'
                                : JSON.stringify(responseData, null, 2)}
                        </pre>
                    </div>
                </section>

                <section className="create-section" id="create-post">
                    <div className="section-heading">
                        <div>
                            <p className="eyebrow">CONTENT MANAGEMENT</p>
                            <h2>{editingId ? 'Edit Post' : 'Create a Post'}</h2>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="post-form">
                        <input type="text" placeholder="Post title" value={title} onChange={(event) => setTitle(event.target.value)} required />
                        <textarea placeholder="Write your post..." value={content} onChange={(event) => setContent(event.target.value)} required />
                        <input type="url" placeholder="Image URL (optional)" value={imageUrl} onChange={(event) => setImageUrl(event.target.value)} />
                        <div className="form-actions">
                            <button type="submit" disabled={loading}>{loading ? 'Please wait...' : editingId ? 'Update Post' : 'Publish Post'}</button>
                            {editingId && <button type="button" className="cancel-button" onClick={handleCancel}>Cancel</button>}
                        </div>
                    </form>
                    {message && <p className="message">{message}</p>}
                </section>

                <section className="posts-section" id="posts">
                    <div className="section-heading">
                        <div>
                            <p className="eyebrow">YOUR CONTENT</p>
                            <h2>All Blog Posts <span className="count">{posts.length}</span></h2>
                        </div>
                        <button className="refresh-button" onClick={fetchPosts}>↻ Refresh</button>
                    </div>

                    {posts.length === 0 ? (
                        <div className="empty-state">No posts available yet. Create your first post above.</div>
                    ) : (
                        <div className="posts-grid">
                            {posts.map((post) => (
                                <article className="post-card" key={post._id}>
                                    {post.imageUrl ? (
                                        <img src={post.imageUrl} alt={post.title} />
                                    ) : (
                                        <div className="no-image">No image added</div>
                                    )}
                                    <div className="post-content">
                                        <p className="post-id">ID: {post._id}</p>
                                        <h3>{post.title}</h3>
                                        <p className="post-description">{post.content}</p>
                                        <div className="actions">
                                            <button onClick={() => handleEdit(post)}>Edit</button>
                                            <button className="delete-button" onClick={() => handleDelete(post._id)}>Delete</button>
                                        </div>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </section>

                <footer>BlogAPI <span>•</span> Built with React, Axios and Express</footer>
            </main>
        </div>
    );
}

export default App;
