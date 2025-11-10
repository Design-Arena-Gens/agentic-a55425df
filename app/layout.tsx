export const metadata = {
  title: "M?j Organizator Dnia",
  description: "Agent planuj?cy Tw?j dzie? ? zadania, priorytety, przerwy",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pl">
      <body>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
        <link rel="icon" href="/favicon.ico" />
        <style>{`
          :root { --bg: #0b0f19; --panel:#0f1629; --text:#e6edf3; --muted:#9fb0c3; --accent:#22c55e; --accent-2:#60a5fa; --danger:#ef4444; }
          html, body { height: 100%; }
          body { margin:0; background: var(--bg); color: var(--text); font-family: Inter, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif; }
          .container { max-width: 1100px; margin: 0 auto; padding: 24px; }
          .card { background: linear-gradient(180deg, rgba(255,255,255,0.04), rgba(255,255,255,0.02)); border: 1px solid rgba(255,255,255,0.08); border-radius: 16px; padding: 20px; }
          .title { font-weight: 700; font-size: 28px; letter-spacing: -0.01em; }
          .subtitle { color: var(--muted); }
          input, select, textarea { width: 100%; background: #0a1222; border: 1px solid rgba(255,255,255,0.1); color: var(--text); border-radius: 10px; padding: 10px 12px; outline: none; }
          input:focus, select:focus, textarea:focus { border-color: var(--accent-2); box-shadow: 0 0 0 4px rgba(96,165,250,0.15); }
          label { font-size: 12px; text-transform: uppercase; letter-spacing: 0.06em; color: var(--muted); display:block; margin-bottom: 6px; }
          .btn { background: linear-gradient(135deg, #22c55e, #16a34a); color: black; font-weight: 700; border: none; padding: 10px 14px; border-radius: 10px; cursor: pointer; }
          .btn.secondary { background: linear-gradient(135deg, #60a5fa, #2563eb); color: white; }
          .btn.ghost { background: transparent; border: 1px solid rgba(255,255,255,0.12); color: var(--text); }
          .grid { display: grid; gap: 16px; }
          @media(min-width: 960px){ .grid.cols-2 { grid-template-columns: 1fr 1fr; } }
          .plan-item { display:flex; align-items:center; justify-content:space-between; border-bottom: 1px dashed rgba(255,255,255,0.08); padding: 10px 0; }
          .pill { font-size: 12px; padding: 4px 8px; border-radius: 999px; border: 1px solid rgba(255,255,255,0.12); color: var(--muted); }
          .tag { font-size: 11px; padding: 4px 8px; border-radius: 999px; background: rgba(34,197,94,0.12); color: #bef264; border: 1px solid rgba(34,197,94,0.25); }
          .danger { color: #fecaca; }
          .muted { color: var(--muted); }
          .row { display:flex; gap: 10px; align-items:center; }
          .tasks { display:flex; flex-direction:column; gap: 10px; }
        `}</style>
        <div className="container">{children}</div>
      </body>
    </html>
  );
}
