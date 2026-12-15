import mongoose from 'mongoose';

function isWebUrl(value) {
    if (value === '') return true;

    try {
        const url = new URL(value);
        return ['http:', 'https:'].includes(url.protocol);
    } catch {
        return false;
    }
}

const postSchema = new mongoose.Schema({

    title: {
        type: String,
        required: true,
        trim: true
    },

    content: {
        type: String,
        required: true,
        trim: true
    },

    imageUrl: {
        type: String,
        trim: true,
        default: '',
        validate: {
            validator: isWebUrl,
            message: 'imageUrl must be an HTTP or HTTPS URL'
        }
    }

}, { timestamps: true });

export default mongoose.model('Post', postSchema);