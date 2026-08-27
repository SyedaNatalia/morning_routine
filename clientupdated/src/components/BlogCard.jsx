import { Link } from 'react-router-dom';

function formatDate(iso) {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export default function BlogCard({ post }) {
  return (
    <Link
      to={`/blog/${post.slug}`}
      className="reveal group flex flex-col rounded-3xl bg-white border border-ink/8 overflow-hidden shadow-card hover:shadow-lifted hover:-translate-y-1 transition-all duration-300"
    >
      <div className="h-55 relative overflow-hidden">
        <img
          src={post.image}
          alt=""
          loading="lazy"
          className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-black/0 to-black/0" />
        <span className="absolute left-5 bottom-5 font-mono text-[11px] uppercase tracking-[0.06em] text-white bg-white/20 px-2.5 py-1 rounded-full backdrop-blur-sm">
          {post.category}
        </span>
      </div>
      <div className="flex-1 flex flex-col p-6">
        <div className="flex items-center gap-2 font-mono text-[11px] text-ink-faint uppercase tracking-[0.05em] mb-3">
          <span>{formatDate(post.date)}</span>
          <span>·</span>
          <span>{post.readTime}</span>
        </div>
        <h3 className="font-display font-bold text-[17px] leading-snug mb-2.5 group-hover:text-ember transition-colors">
          {post.title}
        </h3>
        <p className="text-[14px] text-ink-soft leading-relaxed mb-5 line-clamp-3">{post.excerpt}</p>
        <span className="mt-auto inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-ember">
          Read
          <svg viewBox="0 0 24 24" className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </span>
      </div>
    </Link>
  );
}
