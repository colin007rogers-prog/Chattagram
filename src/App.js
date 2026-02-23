import { useState, useEffect, useRef } from "react";

const ADMIN_EMAIL = "admin@chattagram.app"; // Change this to your email

const MOCK_GOOGLE_USERS = [
  { id: "g_001", name: "You (Admin)", email: "admin@chattagram.app", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=admin", isAdmin: true },
];

const SAMPLE_POSTS = [
  {
    id: "post_sample_1",
    userId: "g_001",
    userName: "You (Admin)",
    userAvatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=admin",
    imageUrl: "https://picsum.photos/seed/nature1/600/600",
    caption: "Welcome to Chattagram! 🎉 Share moments with your crew.",
    likes: [],
    timestamp: Date.now() - 3600000,
  },
];

function timeAgo(ts) {
  const diff = (Date.now() - ts) / 1000;
  if (diff < 60) return `${Math.floor(diff)}s`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h`;
  return `${Math.floor(diff / 86400)}d`;
}

function Avatar({ src, name, size = 40 }) {
  return (
    <img
      src={src || `https://api.dicebear.com/7.x/avataaars/svg?seed=${name}`}
      alt={name}
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        objectFit: "cover",
        border: "2px solid #f0a500",
        background: "#1a1a2e",
      }}
    />
  );
}

function HeartIcon({ filled, size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={filled ? "#ff4d6d" : "none"} stroke={filled ? "#ff4d6d" : "#ccc"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
    </svg>
  );
}

function PostCard({ post, currentUser, onLike, onDelete, isAdmin }) {
  const [liked, setLiked] = useState(post.likes.includes(currentUser?.id));
  const [likeCount, setLikeCount] = useState(post.likes.length);
  const [animate, setAnimate] = useState(false);

  const handleLike = () => {
    if (!currentUser) return;
    const nowLiked = !liked;
    setLiked(nowLiked);
    setLikeCount(c => nowLiked ? c + 1 : c - 1);
    if (nowLiked) { setAnimate(true); setTimeout(() => setAnimate(false), 400); }
    onLike(post.id, nowLiked);
  };

  const canDelete = isAdmin || post.userId === currentUser?.id;

  return (
    <div style={{
      background: "linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)",
      borderRadius: 16,
      overflow: "hidden",
      border: "1px solid rgba(240,165,0,0.15)",
      marginBottom: 24,
      boxShadow: "0 8px 32px rgba(0,0,0,0.4)",
    }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", padding: "12px 16px", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <Avatar src={post.userAvatar} name={post.userName} size={38} />
          <div>
            <div style={{ color: "#f0a500", fontWeight: 700, fontSize: 14, fontFamily: "'Playfair Display', serif" }}>{post.userName}</div>
            <div style={{ color: "#888", fontSize: 11 }}>{timeAgo(post.timestamp)} ago</div>
          </div>
        </div>
        {canDelete && (
          <button onClick={() => onDelete(post.id)} style={{
            background: "transparent", border: "none", color: "#ff4d6d", cursor: "pointer", fontSize: 18, padding: 4
          }}>✕</button>
        )}
      </div>

      {/* Image */}
      <div style={{ position: "relative", width: "100%", paddingBottom: "100%", overflow: "hidden" }}>
        <img
          src={post.imageUrl}
          alt="post"
          onDoubleClick={handleLike}
          style={{
            position: "absolute", top: 0, left: 0, width: "100%", height: "100%",
            objectFit: "cover", cursor: "pointer",
          }}
        />
        {animate && (
          <div style={{
            position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)",
            fontSize: 72, animation: "heartPop 0.4s ease", pointerEvents: "none"
          }}>❤️</div>
        )}
      </div>

      {/* Actions */}
      <div style={{ padding: "10px 16px 4px" }}>
        <button onClick={handleLike} style={{
          background: "transparent", border: "none", cursor: "pointer",
          display: "flex", alignItems: "center", gap: 6, color: liked ? "#ff4d6d" : "#ccc",
          fontSize: 14, fontWeight: 600, padding: 0,
          transform: animate ? "scale(1.2)" : "scale(1)", transition: "transform 0.15s",
        }}>
          <HeartIcon filled={liked} />
          {likeCount} {likeCount === 1 ? "like" : "likes"}
        </button>
      </div>

      {/* Caption */}
      {post.caption && (
        <div style={{ padding: "4px 16px 14px", color: "#e0e0e0", fontSize: 14, lineHeight: 1.5 }}>
          <span style={{ color: "#f0a500", fontWeight: 700, marginRight: 6 }}>{post.userName}</span>
          {post.caption}
        </div>
      )}
    </div>
  );
}

function UploadModal({ onClose, onPost, currentUser }) {
  const [caption, setCaption] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [preview, setPreview] = useState("");
  const [tab, setTab] = useState("url");
  const fileRef = useRef();

  const handleFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => { setPreview(ev.target.result); setImageUrl(ev.target.result); };
    reader.readAsDataURL(file);
  };

  const handlePost = () => {
    if (!imageUrl) return;
    onPost({ imageUrl, caption });
    onClose();
  };

  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(0,0,0,0.85)", zIndex: 1000,
      display: "flex", alignItems: "center", justifyContent: "center", padding: 16
    }}>
      <div style={{
        background: "linear-gradient(135deg, #1a1a2e, #16213e)",
        borderRadius: 20, width: "100%", maxWidth: 480, padding: 28,
        border: "1px solid rgba(240,165,0,0.25)", boxShadow: "0 20px 60px rgba(0,0,0,0.7)"
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <h2 style={{ color: "#f0a500", fontFamily: "'Playfair Display', serif", margin: 0, fontSize: 22 }}>New Post</h2>
          <button onClick={onClose} style={{ background: "none", border: "none", color: "#ccc", fontSize: 22, cursor: "pointer" }}>✕</button>
        </div>

        <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
          {["url", "upload"].map(t => (
            <button key={t} onClick={() => setTab(t)} style={{
              padding: "6px 16px", borderRadius: 20, border: "none", cursor: "pointer", fontWeight: 600, fontSize: 13,
              background: tab === t ? "#f0a500" : "rgba(255,255,255,0.08)", color: tab === t ? "#1a1a2e" : "#ccc",
            }}>{t === "url" ? "Image URL" : "Upload File"}</button>
          ))}
        </div>

        {tab === "url" ? (
          <input
            placeholder="Paste image URL..."
            value={imageUrl}
            onChange={e => { setImageUrl(e.target.value); setPreview(e.target.value); }}
            style={{
              width: "100%", padding: "10px 14px", borderRadius: 10, border: "1px solid rgba(240,165,0,0.3)",
              background: "rgba(255,255,255,0.05)", color: "#fff", fontSize: 14, marginBottom: 12, boxSizing: "border-box"
            }}
          />
        ) : (
          <div style={{ marginBottom: 12 }}>
            <input ref={fileRef} type="file" accept="image/*" onChange={handleFile} style={{ display: "none" }} />
            <button onClick={() => fileRef.current.click()} style={{
              width: "100%", padding: "10px 14px", borderRadius: 10, border: "1px dashed rgba(240,165,0,0.4)",
              background: "rgba(255,255,255,0.05)", color: "#f0a500", cursor: "pointer", fontSize: 14
            }}>📁 Choose Photo</button>
          </div>
        )}

        {preview && (
          <img src={preview} alt="preview" style={{
            width: "100%", height: 220, objectFit: "cover", borderRadius: 12, marginBottom: 12,
            border: "1px solid rgba(240,165,0,0.2)"
          }} onError={() => setPreview("")} />
        )}

        <textarea
          placeholder="Write a caption..."
          value={caption}
          onChange={e => setCaption(e.target.value)}
          rows={3}
          style={{
            width: "100%", padding: "10px 14px", borderRadius: 10, border: "1px solid rgba(240,165,0,0.3)",
            background: "rgba(255,255,255,0.05)", color: "#fff", fontSize: 14, resize: "none",
            fontFamily: "inherit", boxSizing: "border-box", marginBottom: 16
          }}
        />

        <button onClick={handlePost} disabled={!imageUrl} style={{
          width: "100%", padding: "12px", borderRadius: 12, border: "none",
          background: imageUrl ? "linear-gradient(90deg, #f0a500, #ff4d6d)" : "rgba(255,255,255,0.1)",
          color: imageUrl ? "#fff" : "#666", fontWeight: 700, fontSize: 16, cursor: imageUrl ? "pointer" : "not-allowed",
          fontFamily: "'Playfair Display', serif", letterSpacing: 0.5
        }}>Share Post ✨</button>
      </div>
    </div>
  );
}

function ProfilePage({ user, posts, currentUser, isAdmin, onLike, onDelete, onBack, onKick }) {
  const userPosts = posts.filter(p => p.userId === user.id);
  const canKick = isAdmin && user.id !== currentUser?.id;

  return (
    <div>
      <button onClick={onBack} style={{
        background: "none", border: "none", color: "#f0a500", cursor: "pointer",
        fontSize: 14, fontWeight: 600, marginBottom: 16, display: "flex", alignItems: "center", gap: 6
      }}>← Back</button>

      <div style={{
        background: "linear-gradient(135deg, #1a1a2e, #16213e)",
        borderRadius: 20, padding: 28, marginBottom: 24,
        border: "1px solid rgba(240,165,0,0.15)", textAlign: "center"
      }}>
        <Avatar src={user.avatar} name={user.name} size={88} />
        <h2 style={{ color: "#f0a500", fontFamily: "'Playfair Display', serif", marginTop: 12, marginBottom: 4 }}>{user.name}</h2>
        <p style={{ color: "#888", fontSize: 13, margin: 0 }}>{user.email}</p>
        <div style={{ display: "flex", justifyContent: "center", gap: 32, marginTop: 20 }}>
          <div style={{ textAlign: "center" }}>
            <div style={{ color: "#f0a500", fontWeight: 700, fontSize: 22 }}>{userPosts.length}</div>
            <div style={{ color: "#888", fontSize: 12 }}>Posts</div>
          </div>
          <div style={{ textAlign: "center" }}>
            <div style={{ color: "#f0a500", fontWeight: 700, fontSize: 22 }}>
              {userPosts.reduce((sum, p) => sum + p.likes.length, 0)}
            </div>
            <div style={{ color: "#888", fontSize: 12 }}>Likes</div>
          </div>
        </div>
        {canKick && (
          <button onClick={() => onKick(user.id)} style={{
            marginTop: 16, padding: "8px 24px", borderRadius: 20, border: "1px solid #ff4d6d",
            background: "transparent", color: "#ff4d6d", cursor: "pointer", fontWeight: 600, fontSize: 13
          }}>Remove User</button>
        )}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 4 }}>
        {userPosts.map(post => (
          <div key={post.id} style={{ paddingBottom: "100%", position: "relative", overflow: "hidden", borderRadius: 4 }}>
            <img src={post.imageUrl} alt="" style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", objectFit: "cover" }} />
          </div>
        ))}
        {userPosts.length === 0 && <p style={{ color: "#888", gridColumn: "1/-1", textAlign: "center", padding: 20 }}>No posts yet</p>}
      </div>
    </div>
  );
}

function AdminPanel({ users, posts, currentUser, onKick, onClose }) {
  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(0,0,0,0.9)", zIndex: 1000,
      overflowY: "auto", padding: 24
    }}>
      <div style={{ maxWidth: 500, margin: "0 auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <h2 style={{ color: "#f0a500", fontFamily: "'Playfair Display', serif", margin: 0 }}>👑 Admin Panel</h2>
          <button onClick={onClose} style={{ background: "none", border: "none", color: "#ccc", fontSize: 22, cursor: "pointer" }}>✕</button>
        </div>
        <p style={{ color: "#888", fontSize: 13, marginBottom: 20 }}>All members on Chattagram. Remove anyone you don't recognize.</p>
        {users.map(u => (
          <div key={u.id} style={{
            display: "flex", alignItems: "center", justifyContent: "space-between",
            background: "rgba(255,255,255,0.05)", borderRadius: 12, padding: "12px 16px", marginBottom: 10,
            border: u.isAdmin ? "1px solid rgba(240,165,0,0.4)" : "1px solid rgba(255,255,255,0.05)"
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <Avatar src={u.avatar} name={u.name} size={40} />
              <div>
                <div style={{ color: u.isAdmin ? "#f0a500" : "#e0e0e0", fontWeight: 600, fontSize: 14 }}>
                  {u.name} {u.isAdmin && "👑"}
                </div>
                <div style={{ color: "#888", fontSize: 12 }}>{u.email}</div>
                <div style={{ color: "#888", fontSize: 11 }}>{posts.filter(p => p.userId === u.id).length} posts</div>
              </div>
            </div>
            {!u.isAdmin && u.id !== currentUser?.id && (
              <button onClick={() => onKick(u.id)} style={{
                padding: "6px 14px", borderRadius: 16, border: "1px solid #ff4d6d",
                background: "transparent", color: "#ff4d6d", cursor: "pointer", fontWeight: 600, fontSize: 12
              }}>Kick</button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// Simulated Google Sign-In (replace with real Firebase/Google OAuth for hosting)
function LoginScreen({ onLogin }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleGoogleLogin = () => {
    if (!name || !email) return;
    setLoading(true);
    setTimeout(() => {
      const id = "g_" + btoa(email).replace(/=/g, "").substring(0, 8);
      onLogin({
        id,
        name,
        email,
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${email}`,
        isAdmin: email === ADMIN_EMAIL,
      });
      setLoading(false);
    }, 800);
  };

  return (
    <div style={{
      minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center",
      justifyContent: "center", background: "linear-gradient(160deg, #0f0f1a 0%, #1a1a2e 50%, #0f0c29 100%)",
      padding: 24, fontFamily: "'Lato', sans-serif"
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;900&family=Lato:wght@300;400;700&display=swap');
        * { box-sizing: border-box; }
        body { margin: 0; background: #0f0f1a; }
      `}</style>

      <div style={{ textAlign: "center", marginBottom: 40 }}>
        <div style={{ fontSize: 56, marginBottom: 8 }}>📸</div>
        <h1 style={{
          fontFamily: "'Playfair Display', serif", fontSize: 48, fontWeight: 900, margin: 0,
          background: "linear-gradient(90deg, #f0a500, #ff4d6d)", WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
        }}>Chattagram</h1>
        <p style={{ color: "#888", fontSize: 15, marginTop: 8 }}>Your private photo community</p>
      </div>

      <div style={{
        background: "rgba(255,255,255,0.04)", borderRadius: 20, padding: 32, width: "100%", maxWidth: 380,
        border: "1px solid rgba(240,165,0,0.2)", backdropFilter: "blur(10px)"
      }}>
        <h3 style={{ color: "#f0a500", fontFamily: "'Playfair Display', serif", marginTop: 0, marginBottom: 20, textAlign: "center" }}>
          Sign In with Google
        </h3>
        <p style={{ color: "#888", fontSize: 12, textAlign: "center", marginBottom: 20, lineHeight: 1.5 }}>
          ℹ️ This is a demo sign-in. For real Google OAuth, host with Firebase.<br/>Enter your Google account details below.
        </p>
        <input
          placeholder="Your Name"
          value={name}
          onChange={e => setName(e.target.value)}
          style={{
            width: "100%", padding: "12px 16px", borderRadius: 10, border: "1px solid rgba(240,165,0,0.3)",
            background: "rgba(255,255,255,0.05)", color: "#fff", fontSize: 15, marginBottom: 12
          }}
        />
        <input
          placeholder="your@gmail.com"
          value={email}
          onChange={e => setEmail(e.target.value)}
          type="email"
          style={{
            width: "100%", padding: "12px 16px", borderRadius: 10, border: "1px solid rgba(240,165,0,0.3)",
            background: "rgba(255,255,255,0.05)", color: "#fff", fontSize: 15, marginBottom: 20
          }}
        />
        <button onClick={handleGoogleLogin} disabled={!name || !email || loading} style={{
          width: "100%", padding: 14, borderRadius: 12, border: "none",
          background: (name && email) ? "linear-gradient(90deg, #f0a500, #ff4d6d)" : "rgba(255,255,255,0.1)",
          color: (name && email) ? "#fff" : "#666", fontWeight: 700, fontSize: 16,
          cursor: (name && email) ? "pointer" : "not-allowed",
          fontFamily: "'Playfair Display', serif", letterSpacing: 0.5, transition: "all 0.2s"
        }}>
          {loading ? "Signing in..." : "🔐 Continue with Google"}
        </button>
        <p style={{ color: "#555", fontSize: 11, textAlign: "center", marginTop: 16, lineHeight: 1.6 }}>
          Admin email: <span style={{ color: "#f0a500" }}>{ADMIN_EMAIL}</span><br/>
          Sign in with this email to get admin/kick powers.
        </p>
      </div>
    </div>
  );
}

export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [users, setUsers] = useState(MOCK_GOOGLE_USERS);
  const [posts, setPosts] = useState(SAMPLE_POSTS);
  const [tab, setTab] = useState("feed");
  const [showUpload, setShowUpload] = useState(false);
  const [showAdmin, setShowAdmin] = useState(false);
  const [viewProfile, setViewProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const usersResult = await window.storage.get("chattagram_users");
        const postsResult = await window.storage.get("chattagram_posts");
        const sessionResult = await window.storage.get("chattagram_session");
        if (usersResult) setUsers(JSON.parse(usersResult.value));
        if (postsResult) setPosts(JSON.parse(postsResult.value));
        if (sessionResult) setCurrentUser(JSON.parse(sessionResult.value));
      } catch (e) {}
      setLoading(false);
    })();
  }, []);

  const saveUsers = async (u) => {
    setUsers(u);
    try { await window.storage.set("chattagram_users", JSON.stringify(u)); } catch(e) {}
  };

  const savePosts = async (p) => {
    setPosts(p);
    try { await window.storage.set("chattagram_posts", JSON.stringify(p)); } catch(e) {}
  };

  const handleLogin = async (user) => {
    const exists = users.find(u => u.id === user.id);
    const updatedUsers = exists
      ? users.map(u => u.id === user.id ? { ...u, ...user } : u)
      : [...users, user];
    await saveUsers(updatedUsers);
    setCurrentUser(user);
    try { await window.storage.set("chattagram_session", JSON.stringify(user)); } catch(e) {}
  };

  const handleLogout = async () => {
    setCurrentUser(null);
    try { await window.storage.delete("chattagram_session"); } catch(e) {}
  };

  const handlePost = async ({ imageUrl, caption }) => {
    const newPost = {
      id: "post_" + Date.now(),
      userId: currentUser.id,
      userName: currentUser.name,
      userAvatar: currentUser.avatar,
      imageUrl,
      caption,
      likes: [],
      timestamp: Date.now(),
    };
    await savePosts([newPost, ...posts]);
  };

  const handleLike = async (postId, isLiked) => {
    const updated = posts.map(p => {
      if (p.id !== postId) return p;
      const likes = isLiked
        ? [...p.likes, currentUser.id]
        : p.likes.filter(id => id !== currentUser.id);
      return { ...p, likes };
    });
    await savePosts(updated);
  };

  const handleDelete = async (postId) => {
    await savePosts(posts.filter(p => p.id !== postId));
  };

  const handleKick = async (userId) => {
    if (!currentUser?.isAdmin) return;
    await saveUsers(users.filter(u => u.id !== userId));
    await savePosts(posts.filter(p => p.userId !== userId));
    setViewProfile(null);
    setShowAdmin(false);
  };

  const isAdmin = currentUser?.isAdmin;

  if (loading) return (
    <div style={{
      minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
      background: "#0f0f1a", color: "#f0a500", fontFamily: "'Playfair Display', serif", fontSize: 24
    }}>📸 Loading Chattagram...</div>
  );

  if (!currentUser) return <LoginScreen onLogin={handleLogin} />;

  const profileUser = viewProfile ? users.find(u => u.id === viewProfile) : null;

  return (
    <div style={{
      minHeight: "100vh", background: "linear-gradient(160deg, #0f0f1a 0%, #1a1a2e 50%, #0f0c29 100%)",
      fontFamily: "'Lato', sans-serif", color: "#fff"
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;900&family=Lato:wght@300;400;700&display=swap');
        @keyframes heartPop { 0%{opacity:0;transform:translate(-50%,-50%) scale(0.3)} 50%{opacity:1;transform:translate(-50%,-50%) scale(1.2)} 100%{opacity:0;transform:translate(-50%,-50%) scale(1)} }
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #0f0f1a; }
        input, textarea { outline: none; }
        ::-webkit-scrollbar { width: 4px; } ::-webkit-scrollbar-thumb { background: #f0a500; border-radius: 2px; }
      `}</style>

      {/* Top Nav */}
      <nav style={{
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 100,
        background: "rgba(15,15,26,0.92)", backdropFilter: "blur(12px)",
        borderBottom: "1px solid rgba(240,165,0,0.15)",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "12px 20px", height: 60
      }}>
        <h1 style={{
          fontFamily: "'Playfair Display', serif", fontSize: 24, fontWeight: 900,
          background: "linear-gradient(90deg, #f0a500, #ff4d6d)", WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent", cursor: "pointer"
        }} onClick={() => { setTab("feed"); setViewProfile(null); }}>📸 Chattagram</h1>

        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          {isAdmin && (
            <button onClick={() => setShowAdmin(true)} style={{
              background: "rgba(240,165,0,0.15)", border: "1px solid rgba(240,165,0,0.4)",
              color: "#f0a500", borderRadius: 8, padding: "5px 12px", cursor: "pointer", fontSize: 12, fontWeight: 700
            }}>👑 Admin</button>
          )}
          <button onClick={() => setShowUpload(true)} style={{
            background: "linear-gradient(90deg, #f0a500, #ff4d6d)", border: "none",
            color: "#fff", borderRadius: 8, padding: "6px 14px", cursor: "pointer", fontWeight: 700, fontSize: 13
          }}>+ Post</button>
          <button onClick={() => { setViewProfile(currentUser.id); setTab("profile"); }} style={{
            background: "none", border: "none", cursor: "pointer", padding: 0
          }}>
            <Avatar src={currentUser.avatar} name={currentUser.name} size={34} />
          </button>
        </div>
      </nav>

      {/* Bottom Nav */}
      <nav style={{
        position: "fixed", bottom: 0, left: 0, right: 0, zIndex: 100,
        background: "rgba(15,15,26,0.95)", backdropFilter: "blur(12px)",
        borderTop: "1px solid rgba(240,165,0,0.15)",
        display: "flex", justifyContent: "space-around", padding: "10px 0 16px"
      }}>
        {[
          { id: "feed", icon: "🏠", label: "Home" },
          { id: "people", icon: "👥", label: "People" },
          { id: "profile", icon: "👤", label: "Profile" },
        ].map(item => (
          <button key={item.id} onClick={() => {
            setTab(item.id);
            if (item.id === "profile") setViewProfile(currentUser.id);
            else setViewProfile(null);
          }} style={{
            background: "none", border: "none", cursor: "pointer", display: "flex", flexDirection: "column",
            alignItems: "center", gap: 3, opacity: tab === item.id ? 1 : 0.4,
            transition: "opacity 0.2s"
          }}>
            <span style={{ fontSize: 22 }}>{item.icon}</span>
            <span style={{ fontSize: 10, color: tab === item.id ? "#f0a500" : "#ccc", fontWeight: 600 }}>{item.label}</span>
          </button>
        ))}
      </nav>

      {/* Main Content */}
      <main style={{ maxWidth: 520, margin: "0 auto", padding: "80px 16px 90px" }}>
        {tab === "feed" && (
          <>
            <div style={{ marginBottom: 24 }}>
              <div style={{ display: "flex", gap: 12, overflowX: "auto", paddingBottom: 8 }}>
                {users.map(u => (
                  <button key={u.id} onClick={() => { setViewProfile(u.id); setTab("profile"); }} style={{
                    background: "none", border: "none", cursor: "pointer", display: "flex",
                    flexDirection: "column", alignItems: "center", gap: 4, minWidth: 64, padding: 4
                  }}>
                    <div style={{ padding: 2, borderRadius: "50%", background: "linear-gradient(135deg, #f0a500, #ff4d6d)" }}>
                      <Avatar src={u.avatar} name={u.name} size={48} />
                    </div>
                    <span style={{ fontSize: 10, color: "#ccc", maxWidth: 60, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {u.name.split(" ")[0]}
                    </span>
                  </button>
                ))}
              </div>
            </div>
            {posts.length === 0 && (
              <div style={{ textAlign: "center", padding: "60px 0", color: "#555" }}>
                <div style={{ fontSize: 48, marginBottom: 12 }}>📷</div>
                <p>No posts yet. Be the first to share!</p>
              </div>
            )}
            {posts.map(post => (
              <PostCard
                key={post.id} post={post} currentUser={currentUser}
                onLike={handleLike} onDelete={handleDelete} isAdmin={isAdmin}
              />
            ))}
          </>
        )}

        {tab === "people" && (
          <>
            <h2 style={{ color: "#f0a500", fontFamily: "'Playfair Display', serif", marginBottom: 20, fontSize: 22 }}>Members</h2>
            {users.map(u => (
              <div key={u.id} onClick={() => { setViewProfile(u.id); setTab("profile"); }} style={{
                display: "flex", alignItems: "center", gap: 14, cursor: "pointer",
                background: "rgba(255,255,255,0.04)", borderRadius: 14, padding: "14px 16px",
                marginBottom: 10, border: "1px solid rgba(240,165,0,0.1)",
                transition: "background 0.2s"
              }}>
                <Avatar src={u.avatar} name={u.name} size={50} />
                <div>
                  <div style={{ color: u.isAdmin ? "#f0a500" : "#e0e0e0", fontWeight: 700, fontSize: 15 }}>
                    {u.name} {u.isAdmin && "👑"}
                  </div>
                  <div style={{ color: "#666", fontSize: 12, marginTop: 2 }}>{u.email}</div>
                  <div style={{ color: "#888", fontSize: 12 }}>{posts.filter(p => p.userId === u.id).length} posts</div>
                </div>
              </div>
            ))}
          </>
        )}

        {tab === "profile" && profileUser && (
          <ProfilePage
            user={profileUser} posts={posts} currentUser={currentUser}
            isAdmin={isAdmin}
            onLike={handleLike} onDelete={handleDelete}
            onBack={() => { setTab("feed"); setViewProfile(null); }}
            onKick={handleKick}
          />
        )}
      </main>

      {/* Logout button */}
      <button onClick={handleLogout} style={{
        position: "fixed", bottom: 74, right: 16, background: "rgba(255,77,109,0.15)",
        border: "1px solid rgba(255,77,109,0.3)", color: "#ff4d6d",
        borderRadius: 8, padding: "5px 12px", cursor: "pointer", fontSize: 11, fontWeight: 700
      }}>Log out</button>

      {showUpload && <UploadModal onClose={() => setShowUpload(false)} onPost={handlePost} currentUser={currentUser} />}
      {showAdmin && <AdminPanel users={users} posts={posts} currentUser={currentUser} onKick={handleKick} onClose={() => setShowAdmin(false)} />}
    </div>
  );
}
