const mongoose = require('mongoose');

const postSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Post title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [150, 'Title cannot exceed 150 characters'],
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
      trim: true,
    },
    content: {
      type: String,
      required: [true, 'Post content is required'],
    },
    excerpt: {
      type: String,
      trim: true,
      maxlength: [300, 'Excerpt cannot exceed 300 characters'],
    },
    coverImage: {
      type: String,
      default: '',
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Author is required'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
    },
    tags: [
      {
        type: String,
        trim: true,
      },
    ],
    status: {
      type: String,
      enum: ['DRAFT', 'PUBLISHED'],
      default: 'DRAFT',
    },
    views: {
      type: Number,
      default: 0,
    },
    likes: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: function (doc, ret) {
        ret.id = ret._id.toString();
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
    toObject: {
      virtuals: true,
      transform: function (doc, ret) {
        ret.id = ret._id.toString();
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

// Indexes
postSchema.index({ title: 'text', content: 'text', category: 'text', tags: 'text' }); // Text index for easy search
postSchema.index({ category: 1 });
postSchema.index({ tags: 1 });
postSchema.index({ author: 1 });
postSchema.index({ createdAt: -1 });


// Generate slug before validation/save
postSchema.pre('validate', async function (next) {
  if (this.title && (!this.slug || this.isModified('title'))) {
    let baseSlug = this.title
      .toString()
      .toLowerCase()
      .replace(/\s+/g, '-') // Replace spaces with -
      .replace(/[^\w\-]+/g, '') // Remove all non-word chars
      .replace(/\-\-+/g, '-') // Replace multiple - with single -
      .replace(/^-+/, '') // Trim - from start of text
      .replace(/-+$/, ''); // Trim - from end of text

    if (!baseSlug) {
      baseSlug = 'post-' + Math.random().toString(36).substring(2, 8);
    }

    // Check uniqueness
    let uniqueSlug = baseSlug;
    let count = 0;
    
    // Check if another post with the same slug exists (excluding current post if editing)
    const Post = mongoose.model('Post');
    let exists = await Post.findOne({ slug: uniqueSlug, _id: { $ne: this._id } });
    
    while (exists) {
      count++;
      uniqueSlug = `${baseSlug}-${count}`;
      exists = await Post.findOne({ slug: uniqueSlug, _id: { $ne: this._id } });
    }
    
    this.slug = uniqueSlug;
  }
  next();
});

module.exports = mongoose.model('Post', postSchema);
