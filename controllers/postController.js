import Post from '../models/Post.js';

const fields = ['title', 'content', 'imageUrl'];

//checks whater the information sent is in an acceptable format 
function validBody(body) {
    if (!body || typeof body !== 'object') return false; //checks wheather the body exists

    const keys = Object.keys(body);//collects the name of the field sent 

    return keys.length > 0 && keys.every((key) =>
        fields.includes(key) && typeof body[key] === 'string'
    ); //checks everything 
}

// CREATE POST
async function createPost(req, res) {
    if (!validBody(req.body)) {
        return res.status(400).json({
            message: 'Invalid post fields'
        });
    }

    const post = await Post.create(req.body);

    res.status(201).json(post);
}

// GET ALL POSTS
async function listPosts(req, res) {
    const posts = await Post.find().sort({ createdAt: -1 });

    res.json(posts);
}

// GET ONE POST
async function getPost(req, res) {
    const post = await Post.findById(req.params.id);

    if (!post) {
        return res.status(404).json({
            message: 'Post not found'
        });
    }

    res.json(post);
}

// UPDATE POST
async function updatePost(req, res) {
    if (!validBody(req.body)) {
        return res.status(400).json({
            message: 'Invalid post fields'
        });
    }

    const post = await Post.findById(req.params.id);

    if (!post) {
        return res.status(404).json({
            message: 'Post not found'
        });
    }

    post.set(req.body);

    await post.save();

    res.json(post);
}

// DELETE POST
async function deletePost(req, res) {
    const post = await Post.findByIdAndDelete(req.params.id);

    if (!post) {
        return res.status(404).json({
            message: 'Post not found'
        });
    }

    res.json({
        message: 'Post deleted'
    });
}

export {
    createPost,
    listPosts,
    getPost,
    updatePost,
    deletePost
};