/**
 * /diag — diagnóstico extremo.
 * - Fora do middleware (matcher exclui /diag)
 * - Sem auth, sem queries Prisma, sem Supabase
 * - Styles inline (zero dependência de Tailwind/tema)
 * - Root layout ainda wrappa (html/body/ThemeProvider/Toaster)
 *   pois App Router não permite escapar dele
 */
export const dynamic = "force-dynamic";

export default function Diag() {
  return (
    <main
      style={{
        background: "#ffffff",
        color: "#000000",
        padding: 32,
        fontFamily: "system-ui, sans-serif",
        minHeight: "100vh",
      }}
    >
      <h1 style={{ color: "#dc2626", fontSize: 32, fontWeight: 700, marginBottom: 16 }}>
        ✅ DIAG OK
      </h1>
      <p style={{ fontSize: 18 }}>HTML puro · sem auth · sem queries · sem providers de dado.</p>

      <div
        style={{
          background: "#fde047",
          color: "#000000",
          padding: 16,
          marginTop: 16,
          borderRadius: 8,
          border: "2px solid #ca8a04",
        }}
      >
        <strong>Fundo amarelo</strong> · texto preto · borda dourada
      </div>

      <div
        style={{
          background: "#000000",
          color: "#10b981",
          padding: 16,
          marginTop: 16,
          borderRadius: 8,
          fontFamily: "monospace",
        }}
      >
        Fundo preto · texto emerald · monospace
      </div>

      <div
        style={{
          background: "#10b981",
          color: "#ffffff",
          padding: 16,
          marginTop: 16,
          borderRadius: 8,
          textAlign: "center",
          fontWeight: 700,
        }}
      >
        Fundo verde · texto branco
      </div>

      <ul style={{ marginTop: 24, fontSize: 14, lineHeight: 1.6 }}>
        <li>Render time: {new Date().toISOString()}</li>
        <li>process.env.NODE_ENV: {process.env.NODE_ENV}</li>
        <li>Esta página NÃO usa ThemeProvider · Tailwind · shadcn · Toaster.</li>
        <li>Se você está vendo isso = RSC + root layout OK.</li>
        <li>Se aparece TUDO PRETO mesmo com styles inline = bug é mais profundo (browser/network/SW residual).</li>
      </ul>
    </main>
  );
}
