import React, { useState, useEffect } from "react";

const TOKEN = "patvVaegSy1KtFDJT.3f0b128f5a24c12225173a94119751ea84fe587550a471d7b78ec18263836a6f";
const BASE_ID = "appPhPOdUH1ct6l8f";
const TEA_TYPES = ["білий", "зелений", "жовтий", "улун", "шу пуер", "шен пуер", "червоний"];
const BG_IMG = "url(https://www.tea4you.com.ua/image/catalog/%D0%92%D1%81%D0%B5%20%D0%BF%D0%B5%D1%80%D0%B5%D0%B4%D0%B5%D0%BB%D1%8B%D0%B2%D0%B0%D1%8E/%D0%A7%D0%B0%D0%B9%D0%BD%D1%8B%D0%B9%20%D0%BB%D0%B8%D1%81%D1%82.jpg)";

const api = async (method = "GET", body = null, id = "") => {
  const url = `https://api.airtable.com/v0/${BASE_ID}/Teas${id ? "/" + id : ""}`;
  const res = await fetch(url, {
    method,
    headers: { Authorization: `Bearer ${TOKEN}`, "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : null,
  });
  if (!res.ok) { const err = await res.json(); throw new Error(JSON.stringify(err)); }
  return method === "DELETE" ? null : res.json();
};

const inp = { width: "100%", boxSizing: "border-box", padding: "12px 16px", borderRadius: 10, border: "1px solid #2a2a2a", fontSize: 18, background: "#111", color: "#f0f0f0", marginBottom: 10, outline: "none" };
const btn = (accent, color) => ({ padding: "12px 22px", borderRadius: 10, border: accent ? "none" : "1px solid #2a2a2a", background: accent ? (color || "#1D9E75") : "#1a1a1a", color: "#fff", fontSize: 18, cursor: "pointer", fontWeight: accent ? 500 : 400 });

const mkTea = () => ({ name: "", type: "улун", aroma: "", link: "", image: "", price: "", myRating: 7, friendRating: 7, myNotes: "", friendNotes: "", date: new Date().toISOString().slice(0,10) });

const Star = ({ filled, onClick }) => (
  <span onClick={onClick} style={{ cursor: onClick ? "pointer" : "default", fontSize: 22, color: filled ? "#d4a017" : "#333", userSelect: "none" }}>★</span>
);

const RatingInput = ({ value, onChange }) => (
  <div style={{ display: "flex", gap: 2, alignItems: "center", flexWrap: "wrap" }}>
    {[1,2,3,4,5,6,7,8,9,10].map(i => <Star key={i} filled={i <= value} onClick={() => onChange(i)} />)}
    <span style={{ fontSize: 17, color: "#888", marginLeft: 6 }}>{value}/10</span>
  </div>
);

const RatingDisplay = ({ value }) => (
  <div style={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
    {[1,2,3,4,5,6,7,8,9,10].map(i => <Star key={i} filled={i <= (value || 0)} />)}
    <span style={{ fontSize: 15, color: "#888", marginLeft: 6 }}>{value || "—"}/10</span>
  </div>
);

const ProfileSelect = ({ onSelect }) => (
  <div style={{ background: "#0a0a0a", minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: "sans-serif" }}>
    <h2 style={{ fontSize: 36, fontWeight: 500, color: "#f0f0f0", margin: "0 0 48px" }}>Хто ти?</h2>
    <div style={{ display: "flex", gap: 20 }}>
      {[["Елла", "#1D9E75", "🍵"], ["Ксєня", "#7c5cbf", "🫖"]].map(([name, color, emoji]) => (
        <button key={name} onClick={() => onSelect(name)} style={{ width: 160, height: 160, borderRadius: 20, border: `2px solid ${color}44`, background: color + "22", color, fontSize: 24, fontWeight: 500, cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12, position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", inset: 0, borderRadius: 20, backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.15'/%3E%3C/svg%3E")`, backgroundSize: "150px 150px", opacity: 0.4 }} />
          <span style={{ fontSize: 48, position: "relative" }}>{emoji}</span>
          <span style={{ position: "relative", fontWeight: 500 }}>{name}</span>
        </button>
      ))}
    </div>
  </div>
);

export default function TeaTracker() {
  const [user, setUser] = useState(null);
  const [teas, setTeas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [showAdd, setShowAdd] = useState(false);
  const [expandedId, setExpandedId] = useState(null);
  const [editRating, setEditRating] = useState({});
  const [editCard, setEditCard] = useState({});
  const [sort, setSort] = useState("date");
  const [newTea, setNewTea] = useState(mkTea());

  const isElla = user === "Елла";
  const myRatingKey = isElla ? "MyRating" : "FriendRating";
  const myNotesKey = isElla ? "MyNotes" : "FriendNotes";
  const otherRatingKey = isElla ? "FriendRating" : "MyRating";
  const otherName = isElla ? "Ксєня" : "Елла";
  const userColor = isElla ? "#1D9E75" : "#7c5cbf";

  useEffect(() => {
    if (!user) return;
    (async () => {
      setLoading(true);
      try {
        const res = await api();
        setTeas((res.records || []).map(r => ({ id: r.id, ...r.fields })));
      } catch(e) { setError("Помилка завантаження: " + e.message); }
      setLoading(false);
    })();
  }, [user]);

  const addTea = async () => {
    if (!newTea.name.trim()) return;
    setSaving(true);
    try {
      const res = await api("POST", { records: [{ fields: {
        Name: newTea.name, Type: newTea.type, Aroma: newTea.aroma,
        Link: newTea.link, Image: newTea.image, Date: newTea.date,
        Price: newTea.price ? Number(newTea.price) : null,
        [myRatingKey]: newTea.myRating, [myNotesKey]: newTea.myNotes,
      }}]});
      const r = res.records[0];
      setTeas(prev => [...prev, { id: r.id, ...r.fields }]);
      setNewTea(mkTea());
      setShowAdd(false);
    } catch(e) { setError("Не вдалося зберегти: " + e.message); }
    setSaving(false);
  };

  const saveRating = async (tea) => {
    const edit = editRating[tea.id];
    if (!edit) return;
    setSaving(true);
    try {
      await api("PATCH", { records: [{ id: tea.id, fields: { [myRatingKey]: edit.rating, [myNotesKey]: edit.notes } }] });
      setTeas(prev => prev.map(t => t.id === tea.id ? { ...t, [myRatingKey]: edit.rating, [myNotesKey]: edit.notes } : t));
      setEditRating(prev => { const n = {...prev}; delete n[tea.id]; return n; });
    } catch(e) { setError("Не вдалося зберегти: " + e.message); }
    setSaving(false);
  };

  const saveCard = async (id) => {
    const card = editCard[id];
    if (!card) return;
    setSaving(true);
    try {
      await api("PATCH", { records: [{ id, fields: { Name: card.name, Type: card.type, Aroma: card.aroma, Link: card.link, Image: card.image, Date: card.date, Price: card.price ? Number(card.price) : null } }] });
      setTeas(prev => prev.map(t => t.id === id ? { ...t, Name: card.name, Type: card.type, Aroma: card.aroma, Link: card.link, Image: card.image, Date: card.date, Price: card.price ? Number(card.price) : null } : t));
      setEditCard(prev => { const n = {...prev}; delete n[id]; return n; });
    } catch(e) { setError("Не вдалося зберегти: " + e.message); }
    setSaving(false);
  };

  const deleteTea = async (id) => {
    setSaving(true);
    try {
      await api("DELETE", null, id);
      setTeas(prev => prev.filter(t => t.id !== id));
      if (expandedId === id) setExpandedId(null);
    } catch(e) { setError("Не вдалося видалити: " + e.message); }
    setSaving(false);
  };

  const sorted = [...teas].sort((a, b) => {
    if (sort === "date") return new Date(b.Date || 0) - new Date(a.Date || 0);
    if (sort === "my") return (b[myRatingKey] || 0) - (a[myRatingKey] || 0);
    if (sort === "other") return (b[otherRatingKey] || 0) - (a[otherRatingKey] || 0);
    if (sort === "price") return (a.Price || 0) - (b.Price || 0);
    return ((b.MyRating + b.FriendRating) / 2) - ((a.MyRating + a.FriendRating) / 2);
  });

  const avgAll = teas.length ? (teas.reduce((s, t) => s + ((t.MyRating || 0) + (t.FriendRating || 0)) / 2, 0) / teas.length).toFixed(1) : "—";

  if (!user) return <ProfileSelect onSelect={setUser} />;

  return (
    <div style={{ background: "#0a0a0a", minHeight: "100vh", padding: "1.5rem", fontFamily: "sans-serif", color: "#f0f0f0", boxSizing: "border-box" }}>

      {/* Заголовок з фоном */}
      <div style={{ position: "relative", overflow: "hidden", background: "#2a2a2a", border: "1px solid #444", borderRadius: 16, padding: "28px 28px", marginBottom: "1.5rem", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
        <div style={{ position: "absolute", inset: 0, backgroundImage: BG_IMG, backgroundSize: "cover", backgroundPosition: "center 70%", opacity: 0.07 }} />
        <div style={{ position: "relative" }}>
          <h2 style={{ fontSize: 28, fontWeight: 500, margin: "0 0 4px" }}>Ксєня і Елла досліджують ЧАЙ</h2>
          <p style={{ fontSize: 18, color: "#888", margin: 0 }}>
            Спробовано: {teas.length} · Середня оцінка: <span style={{ color: "#d4a017" }}>{avgAll}</span>
            {saving && <span style={{ marginLeft: 12, color: "#1D9E75" }}>Зберігаю...</span>}
          </p>
        </div>
        <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 22, color: userColor, fontWeight: 500 }}>{user}</span>
          <button onClick={() => setUser(null)} style={{ ...btn(false), fontSize: 18, padding: "10px 20px", color: "#888" }}>Змінити</button>
        </div>
      </div>

      {error && (
        <div style={{ background: "#2d0f0f", border: "1px solid #c0392b55", borderRadius: 10, padding: "10px 14px", fontSize: 14, color: "#e57373", marginBottom: "1rem", display: "flex", justifyContent: "space-between" }}>
          {error} <span onClick={() => setError(null)} style={{ cursor: "pointer" }}>✕</span>
        </div>
      )}

      <div style={{ display: "flex", justifyContent: "flex-end", alignItems: "center", gap: 10, marginBottom: "1.25rem" }}>
        <select value={sort} onChange={e => setSort(e.target.value)} style={{ ...inp, width: "auto", marginBottom: 0, background: "#2a2a2a", border: "1px solid #444", marginRight: "auto" }}>
          <option value="date">Нові спочатку</option>
          <option value="avg">За середньою оцінкою</option>
          <option value="my">За моєю оцінкою</option>
          <option value="other">За оцінкою {otherName}</option>
          <option value="price">За ціною (від дешевих)</option>
        </select>
        <button onClick={() => setShowAdd(!showAdd)} style={{ ...btn(true, userColor) }}>+ Додати чай</button>
      </div>

      {showAdd && (
        <div style={{ background: "#111", border: "1px solid #2a2a2a", borderRadius: 14, padding: "1.25rem", marginBottom: "1.25rem" }}>
          <p style={{ fontSize: 18, fontWeight: 500, margin: "0 0 12px" }}>Новий чай</p>
          <input placeholder="Назва чаю" value={newTea.name} onChange={e => setNewTea({...newTea, name: e.target.value})} style={inp} />
          <select value={newTea.type} onChange={e => setNewTea({...newTea, type: e.target.value})} style={inp}>
            {TEA_TYPES.map(t => <option key={t} style={{ background: "#111" }}>{t}</option>)}
          </select>
          <input placeholder="Аромат" value={newTea.aroma} onChange={e => setNewTea({...newTea, aroma: e.target.value})} style={inp} />
          <input placeholder="Посилання на чай (URL)" value={newTea.link} onChange={e => setNewTea({...newTea, link: e.target.value})} style={inp} />
          <input placeholder="Посилання на картинку (URL)" value={newTea.image} onChange={e => setNewTea({...newTea, image: e.target.value})} style={inp} />
          <input type="number" placeholder="Ціна за 100г (₴)" value={newTea.price} onChange={e => setNewTea({...newTea, price: e.target.value})} style={inp} />
          <input type="date" value={newTea.date} onChange={e => setNewTea({...newTea, date: e.target.value})} style={inp} />
          <p style={{ fontSize: 15, color: "#888", margin: "4px 0 6px" }}>Моя оцінка ({user})</p>
          <RatingInput value={newTea.myRating} onChange={v => setNewTea({...newTea, myRating: v})} />
          <textarea placeholder="Мої нотатки" value={newTea.myNotes} onChange={e => setNewTea({...newTea, myNotes: e.target.value})} style={{ ...inp, height: 64, resize: "none", marginTop: 8 }} />
          <div style={{ display: "flex", gap: 10, marginTop: 4 }}>
            <button onClick={addTea} disabled={saving} style={btn(true, userColor)}>Зберегти</button>
            <button onClick={() => setShowAdd(false)} style={{ ...btn(false), color: "#f0f0f0" }}>Скасувати</button>
          </div>
        </div>
      )}

      {loading ? (
        <p style={{ color: "#888", fontSize: 18 }}>Завантаження...</p>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {sorted.length === 0 && <p style={{ color: "#888", fontSize: 18 }}>Поки що жодного чаю. Додайте перший!</p>}
          {sorted.map(tea => {
            const avg = (((tea.MyRating || 0) + (tea.FriendRating || 0)) / 2).toFixed(1);
            const open = expandedId === tea.id;
            const editing = !!editRating[tea.id];
            const edit = editRating[tea.id] || { rating: tea[myRatingKey] || 7, notes: tea[myNotesKey] || "" };
            const cardEditing = !!editCard[tea.id];
            const card = editCard[tea.id];

            return (
              <div key={tea.id} style={{ background: "#1e1e1e", border: `1px solid ${open ? "#4a4a4a" : "#333"}`, borderRadius: 14, overflow: "hidden" }}>
                <div style={{ position: "relative" }}>
                  {!cardEditing && open && (
                    <button onClick={e => { e.stopPropagation(); setEditCard(prev => ({...prev, [tea.id]: { name: tea.Name || "", type: tea.Type || "улун", aroma: tea.Aroma || "", link: tea.Link || "", image: tea.Image || "", date: tea.Date || "", price: tea.Price || "" }})); }} style={{ position: "absolute", top: 12, right: 12, ...btn(false), fontSize: 14, padding: "6px 12px", color: userColor, borderColor: userColor + "44", zIndex: 1 }}>✏️ Редагувати</button>
                  )}
                  <div onClick={() => setExpandedId(open ? null : tea.id)} style={{ padding: "16px 20px", cursor: "pointer", display: "flex", alignItems: "center", gap: 12 }}>
                    {tea.Image && <img src={tea.Image} alt={tea.Name} style={{ width: 180, height: 180, borderRadius: 16, objectFit: "cover", flexShrink: 0 }} />}
                    <div style={{ flex: 1 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4, flexWrap: "wrap" }}>
                        <span style={{ fontWeight: 500, fontSize: 24 }}>{tea.Name}</span>
                        {tea.Type && <span style={{ fontSize: 16, padding: "4px 14px", borderRadius: 99, background: userColor + "22", color: userColor, border: `1px solid ${userColor}44`, fontWeight: 600 }}>{tea.Type}</span>}
                      </div>
                      {tea.Aroma && <p style={{ fontSize: 20, color: "#888", margin: "0 0 4px" }}>{tea.Aroma}</p>}
                      {tea.Price && <p style={{ fontSize: 16, color: "#1D9E75", margin: "0 0 4px" }}>₴{tea.Price} / 100г</p>}
                      {tea.Link && <a href={tea.Link} target="_blank" rel="noreferrer" onClick={e => e.stopPropagation()} style={{ fontSize: 18, color: userColor, display: "inline-block" }}>🔗 Посилання на чай</a>}
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <div style={{ fontSize: 26, fontWeight: 700, color: "#d4a017" }}>{avg}</div>
                      <div style={{ fontSize: 14, color: "#555" }}>середня</div>
                    </div>
                    <span style={{ fontSize: 15, color: "#555", display: "inline-block", transform: open ? "rotate(180deg)" : "none", transition: "transform 0.2s" }}>▼</span>
                  </div>
                </div>

                {open && (
                  <div style={{ borderTop: "1px solid #2a2a2a", padding: "16px 20px" }}>
                    {cardEditing && (
                      <div style={{ background: "#111", borderRadius: 12, padding: "14px", marginBottom: 14 }}>
                        <p style={{ fontSize: 16, fontWeight: 500, margin: "0 0 10px", color: userColor }}>Редагування картки</p>
                        <input value={card.name} onChange={e => setEditCard(prev => ({...prev, [tea.id]: {...prev[tea.id], name: e.target.value}}))} placeholder="Назва" style={inp} />
                        <select value={card.type} onChange={e => setEditCard(prev => ({...prev, [tea.id]: {...prev[tea.id], type: e.target.value}}))} style={inp}>
                          {TEA_TYPES.map(t => <option key={t} style={{ background: "#111" }}>{t}</option>)}
                        </select>
                        <input value={card.aroma} onChange={e => setEditCard(prev => ({...prev, [tea.id]: {...prev[tea.id], aroma: e.target.value}}))} placeholder="Аромат" style={inp} />
                        <input value={card.link} onChange={e => setEditCard(prev => ({...prev, [tea.id]: {...prev[tea.id], link: e.target.value}}))} placeholder="Посилання на чай" style={inp} />
                        <input value={card.image} onChange={e => setEditCard(prev => ({...prev, [tea.id]: {...prev[tea.id], image: e.target.value}}))} placeholder="Посилання на картинку" style={inp} />
                        <input type="number" value={card.price || ""} onChange={e => setEditCard(prev => ({...prev, [tea.id]: {...prev[tea.id], price: e.target.value}}))} placeholder="Ціна за 100г (₴)" style={inp} />
                        <input type="date" value={card.date} onChange={e => setEditCard(prev => ({...prev, [tea.id]: {...prev[tea.id], date: e.target.value}}))} style={inp} />
                        <div style={{ display: "flex", gap: 8 }}>
                          <button onClick={() => saveCard(tea.id)} style={{ ...btn(true, userColor), fontSize: 15, padding: "8px 16px" }}>Зберегти</button>
                          <button onClick={() => setEditCard(prev => { const n = {...prev}; delete n[tea.id]; return n; })} style={{ ...btn(false), fontSize: 15, padding: "8px 16px", color: "#888" }}>Скасувати</button>
                        </div>
                      </div>
                    )}

                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 14, marginBottom: 14 }}>
                      <div style={{ background: "#0f0f0f", borderRadius: 10, padding: "12px 14px", border: isElla ? "1px solid #1D9E7533" : "none" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                          <p style={{ fontSize: 17, color: isElla ? "#1D9E75" : "#888", margin: 0, fontWeight: isElla ? 500 : 400 }}>Оцінка (Елла)</p>
                          {isElla && !editing && <button onClick={e => { e.stopPropagation(); setEditRating(prev => ({...prev, [tea.id]: { rating: tea.MyRating || 7, notes: tea.MyNotes || "" }})); }} style={{ fontSize: 13, padding: "3px 10px", borderRadius: 8, border: "1px solid #1D9E7544", background: "#1D9E7522", color: "#1D9E75", cursor: "pointer" }}>Редагувати</button>}
                        </div>
                        {isElla && editing ? (
                          <>
                            <RatingInput value={edit.rating} onChange={v => setEditRating(prev => ({...prev, [tea.id]: {...edit, rating: v}}))} />
                            <textarea value={edit.notes} onChange={e => setEditRating(prev => ({...prev, [tea.id]: {...edit, notes: e.target.value}}))} style={{ ...inp, height: 56, resize: "none", marginTop: 8, fontSize: 15 }} placeholder="Нотатки..." />
                            <div style={{ display: "flex", gap: 8 }}>
                              <button onClick={() => saveRating(tea)} style={{ ...btn(true, "#1D9E75"), fontSize: 14, padding: "6px 14px" }}>Зберегти</button>
                              <button onClick={() => setEditRating(prev => { const n = {...prev}; delete n[tea.id]; return n; })} style={{ ...btn(false), fontSize: 14, padding: "6px 14px", color: "#888" }}>Скасувати</button>
                            </div>
                          </>
                        ) : (
                          <>
                            <RatingDisplay value={tea.MyRating} />
                            <p style={{ fontSize: 17, color: "#aaa", margin: "8px 0 0", lineHeight: 1.5 }}>{tea.MyNotes || "—"}</p>
                          </>
                        )}
                      </div>

                      <div style={{ background: "#0f0f0f", borderRadius: 10, padding: "12px 14px", border: !isElla ? "1px solid #7c5cbf33" : "none" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                          <p style={{ fontSize: 17, color: !isElla ? "#7c5cbf" : "#888", margin: 0, fontWeight: !isElla ? 500 : 400 }}>Оцінка (Ксєня)</p>
                          {!isElla && !editing && <button onClick={e => { e.stopPropagation(); setEditRating(prev => ({...prev, [tea.id]: { rating: tea.FriendRating || 7, notes: tea.FriendNotes || "" }})); }} style={{ fontSize: 13, padding: "3px 10px", borderRadius: 8, border: "1px solid #7c5cbf44", background: "#7c5cbf22", color: "#7c5cbf", cursor: "pointer" }}>Редагувати</button>}
                        </div>
                        {!isElla && editing ? (
                          <>
                            <RatingInput value={edit.rating} onChange={v => setEditRating(prev => ({...prev, [tea.id]: {...edit, rating: v}}))} />
                            <textarea value={edit.notes} onChange={e => setEditRating(prev => ({...prev, [tea.id]: {...edit, notes: e.target.value}}))} style={{ ...inp, height: 56, resize: "none", marginTop: 8, fontSize: 15 }} placeholder="Нотатки..." />
                            <div style={{ display: "flex", gap: 8 }}>
                              <button onClick={() => saveRating(tea)} style={{ ...btn(true, "#7c5cbf"), fontSize: 14, padding: "6px 14px" }}>Зберегти</button>
                              <button onClick={() => setEditRating(prev => { const n = {...prev}; delete n[tea.id]; return n; })} style={{ ...btn(false), fontSize: 14, padding: "6px 14px", color: "#888" }}>Скасувати</button>
                            </div>
                          </>
                        ) : (
                          <>
                            <RatingDisplay value={tea.FriendRating} />
                            <p style={{ fontSize: 17, color: "#aaa", margin: "8px 0 0", lineHeight: 1.5 }}>{tea.FriendNotes || "—"}</p>
                          </>
                        )}
                      </div>
                    </div>

                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ fontSize: 15, color: "#555" }}>{tea.Date || ""}</span>
                      <button onClick={() => deleteTea(tea.id)} disabled={saving} style={{ ...btn(false), fontSize: 15, color: "#e57373", borderColor: "#c0392b55" }}>Видалити</button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}