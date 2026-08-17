import { useState, useRef } from 'react';
import { Bold, Italic, Code, Quote, Link as LinkIcon, Image, Tag, Save, Globe, Eye } from 'lucide-react';

const categories = [
  'Technology',
  'Programming',
  'Artificial Intelligence',
  'Web Development',
  'Career',
  'Cloud',
  'Cybersecurity'
];

const PostEditor = ({ initialData = {}, onSubmit, loading = false }) => {
  const [title, setTitle] = useState(initialData.title || '');
  const [content, setContent] = useState(initialData.content || '');
  const [excerpt, setExcerpt] = useState(initialData.excerpt || '');
  const [coverImage, setCoverImage] = useState(initialData.coverImage || '');
  const [category, setCategory] = useState(initialData.category || categories[0]);
  const [tagsInput, setTagsInput] = useState(initialData.tags?.join(', ') || '');
  
  const textareaRef = useRef(null);

  // Markdown Editor Helper
  const insertMarkdown = (syntax) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selection = textarea.value.substring(start, end);
    let replacement = '';

    switch (syntax) {
      case 'bold':
        replacement = `**${selection || 'bold text'}**`;
        break;
      case 'italic':
        replacement = `*${selection || 'italic text'}*`;
        break;
      case 'code':
        replacement = `\`${selection || 'code'}\``;
        break;
      case 'quote':
        replacement = `\n> ${selection || 'blockquote'}\n`;
        break;
      case 'link':
        replacement = `[${selection || 'link text'}](https://example.com)`;
        break;
      case 'codeblock':
        replacement = `\n\`\`\`javascript\n${selection || '// code here'}\n\`\`\`\n`;
        break;
      default:
        return;
    }

    const newContent = textarea.value.substring(0, start) + replacement + textarea.value.substring(end);
    setContent(newContent);
    
    // Reset focus
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + replacement.length, start + replacement.length);
    }, 0);
  };

  const handleSubmit = (status) => {
    // Process tags
    const tags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter((t) => t.length > 0);

    const postData = {
      title,
      content,
      excerpt,
      coverImage,
      category,
      tags,
      status,
    };

    onSubmit(postData);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start text-left">
      {/* Writing area */}
      <div className="lg:col-span-8 space-y-6 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/40 rounded-3xl p-6 sm:p-8 shadow-sm">
        {/* Title */}
        <div>
          <label className="block text-sm font-semibold text-slate-600 dark:text-slate-400 mb-1">
            Post Title <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="An interesting title for your article..."
            className="block w-full py-3 px-4 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500/20 text-lg font-bold"
            required
          />
        </div>

        {/* Markdown Toolbar */}
        <div className="flex flex-wrap items-center gap-1 p-2 bg-slate-100 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800/60 rounded-xl">
          <button
            type="button"
            onClick={() => insertMarkdown('bold')}
            className="p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-lg"
            title="Bold"
          >
            <Bold className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => insertMarkdown('italic')}
            className="p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-lg"
            title="Italic"
          >
            <Italic className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => insertMarkdown('code')}
            className="p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-lg"
            title="Inline Code"
          >
            <Code className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => insertMarkdown('quote')}
            className="p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-lg"
            title="Blockquote"
          >
            <Quote className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => insertMarkdown('link')}
            className="p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-lg"
            title="Insert Link"
          >
            <LinkIcon className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => insertMarkdown('codeblock')}
            className="p-1.5 border border-slate-300 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 rounded hover:bg-slate-250 dark:hover:bg-slate-800 ml-1"
            title="Code Block"
          >
            {`</>`}
          </button>
        </div>

        {/* Content Body */}
        <div>
          <label className="block text-sm font-semibold text-slate-600 dark:text-slate-400 mb-1">
            Article Content <span className="text-rose-500">*</span> (Supports Markdown)
          </label>
          <textarea
            ref={textareaRef}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write your blog post content here... use the markdown editor features if needed."
            rows="16"
            className="block w-full p-4 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500/20 text-sm font-mono leading-relaxed resize-y"
            required
          />
        </div>
      </div>

      {/* Settings / Meta sidebar */}
      <div className="lg:col-span-4 space-y-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/40 rounded-3xl p-6 shadow-sm space-y-5">
          <h3 className="font-extrabold text-sm text-slate-900 dark:text-white uppercase tracking-wider">Settings</h3>
          
          {/* Category */}
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-1">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="block w-full py-2.5 px-3 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-xs font-bold focus:outline-none"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Tags */}
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-1">Tags (Comma-separated)</label>
            <div className="relative">
              <input
                type="text"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="react, javascript, routing"
                className="block w-full pl-9 pr-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-xs placeholder-slate-400 focus:outline-none"
              />
              <Tag className="absolute left-3 top-2.5 text-slate-450 w-3.5 h-3.5" />
            </div>
          </div>

          {/* Cover image url */}
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-1">Cover Image URL</label>
            <div className="relative">
              <input
                type="url"
                value={coverImage}
                onChange={(e) => setCoverImage(e.target.value)}
                placeholder="https://images.unsplash.com/... (optional)"
                className="block w-full pl-9 pr-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-xs placeholder-slate-400 focus:outline-none"
              />
              <Image className="absolute left-3 top-2.5 text-slate-450 w-3.5 h-3.5" />
            </div>
            {coverImage && (
              <div className="mt-3 aspect-video w-full rounded-xl overflow-hidden border">
                <img src={coverImage} alt="Cover Preview" className="w-full h-full object-cover" />
              </div>
            )}
          </div>

          {/* Excerpt */}
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-1">Post Excerpt (Optional Summary)</label>
            <textarea
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              placeholder="Provide a short summary..."
              rows="3"
              className="block w-full p-3 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-xs placeholder-slate-400 focus:outline-none"
            />
          </div>

          {/* Action buttons */}
          <div className="flex flex-col gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <button
              onClick={() => handleSubmit('PUBLISHED')}
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 bg-purple-600 hover:bg-purple-700 text-xs font-bold text-white rounded-xl shadow-md transition-all"
            >
              <Globe className="w-4 h-4" />
              Publish Article
            </button>
            <button
              onClick={() => handleSubmit('DRAFT')}
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 bg-white dark:bg-slate-950 border border-slate-205 dark:border-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              <Save className="w-4 h-4" />
              Save as Draft
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PostEditor;
