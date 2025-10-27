"use client";
import { useState } from "react";
import Loader from "./Loader";
import PptxGenJS from "pptxgenjs";

export default function SlideViewer() {
  const [topic, setTopic] = useState("");
  const [slides, setSlides] = useState([]);
  const [loading, setLoading] = useState(false);
  const [current, setCurrent] = useState(0);

  const handleGenerate = async () => {
    setLoading(true);
    setSlides([]);

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: topic }),
      });

      const data = await res.json();
      setSlides(data.slides || []);
      setCurrent(0);
    } catch (err) {
      console.error("Error generating slides:", err);
      alert("Failed to generate slides");
    } finally {
      setLoading(false);
    }
  };

  // ✅ Download slides as .pptx
  const handleDownload = async () => {
    if (!slides.length) return;
    const pptx = new PptxGenJS();

    slides.forEach((s, index) => {
      const slide = pptx.addSlide();
      slide.background = { color: "1a1a1a" };

      slide.addText(s.title || `Slide ${index + 1}`, {
        x: 0.5,
        y: 0.5,
        w: 9,
        h: 1,
        fontSize: 28,
        bold: true,
        color: "00c6ff",
      });

      let content = "";
      if (Array.isArray(s.bullets)) content = s.bullets.join("\n• ");
      if (s.body) content += "\n\n" + s.body;

      slide.addText("• " + content, {
        x: 0.8,
        y: 1.5,
        w: 8.5,
        h: 4,
        fontSize: 18,
        color: "ffffff",
        lineSpacing: 28,
      });
    });

    pptx.writeFile({ fileName: `${topic || "Gemini_Slides"}.pptx` });
  };

  if (loading) return <Loader />;

  return (
    <main
      style={{
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(145deg, #090909, #1a1a1a)",
        color: "white",
        fontFamily: "Poppins, sans-serif",
        overflow: "hidden",
        padding: "20px",
      }}
    >
      {slides.length === 0 ? (
        <div style={{ textAlign: "center", maxWidth: "600px" }}>
          <h1
            style={{
              fontSize: "2.8rem",
              fontWeight: "700",
              marginBottom: "25px",
              background: "linear-gradient(to right, #00c6ff, #0072ff)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            🎞 Gemini AI Slide Generator
          </h1>

          <p style={{ marginBottom: "25px", color: "#aaa", fontSize: "1.1rem" }}>
            Instantly turn your topic into AI-generated presentation slides.
          </p>

          <div
            style={{
              display: "flex",
              justifyContent: "center",
              gap: "10px",
              flexWrap: "wrap",
            }}
          >
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Enter a topic (e.g. Future of AI)"
              style={{
                padding: "12px 16px",
                width: "320px",
                border: "1px solid #333",
                background: "#111",
                color: "#fff",
                borderRadius: "10px",
                outline: "none",
              }}
            />
            <button
              onClick={handleGenerate}
              disabled={loading || !topic}
              style={{
                padding: "12px 24px",
                background: "linear-gradient(to right, #00c6ff, #0072ff)",
                border: "none",
                color: "white",
                borderRadius: "10px",
                cursor: "pointer",
                fontWeight: 600,
                boxShadow: "0 4px 15px rgba(0, 114, 255, 0.4)",
                transition: "transform 0.2s",
              }}
              onMouseEnter={(e) => (e.target.style.transform = "scale(1.05)")}
              onMouseLeave={(e) => (e.target.style.transform = "scale(1)")}
            >
              Generate
            </button>
          </div>
        </div>
      ) : (
        <div style={{ textAlign: "center", width: "100%", maxWidth: "900px" }}>
          <div
            style={{
              background: "rgba(255, 255, 255, 0.07)",
              backdropFilter: "blur(14px)",
              padding: "50px 40px",
              borderRadius: "20px",
              boxShadow: "0 8px 32px rgba(0, 0, 0, 0.3)",
              minHeight: "420px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              transition: "all 0.4s ease-in-out",
            }}
          >
            <h2
              style={{
                fontSize: "2rem",
                fontWeight: "600",
                marginBottom: "25px",
                background: "linear-gradient(to right, #00c6ff, #0072ff)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              {slides[current].title}
            </h2>

            <ul
              style={{
                textAlign: "left",
                margin: "0 auto",
                maxWidth: "600px",
                color: "#ddd",
                fontSize: "1.1rem",
                listStyle: "disc",
                lineHeight: "1.6",
              }}
            >
              {slides[current].bullets.map((b, i) => (
                <li key={i} style={{ marginBottom: "10px" }}>
                  {b}
                </li>
              ))}
            </ul>
          </div>

          {/* Navigation + Download */}
          <div
            style={{
              marginTop: "25px",
              display: "flex",
              justifyContent: "center",
              gap: "15px",
              alignItems: "center",
              flexWrap: "wrap",
            }}
          >
            <button
              onClick={() => setCurrent((c) => Math.max(0, c - 1))}
              disabled={current === 0}
              style={{
                padding: "10px 20px",
                borderRadius: "8px",
                border: "none",
                background: current === 0 ? "#333" : "#0072ff",
                color: "white",
                cursor: current === 0 ? "not-allowed" : "pointer",
              }}
            >
              ⬅ Prev
            </button>

            <span style={{ fontSize: "1.1rem", color: "#ccc" }}>
              {current + 1} / {slides.length}
            </span>

            <button
              onClick={() =>
                setCurrent((c) => Math.min(slides.length - 1, c + 1))
              }
              disabled={current === slides.length - 1}
              style={{
                padding: "10px 20px",
                borderRadius: "8px",
                border: "none",
                background:
                  current === slides.length - 1 ? "#333" : "#0072ff",
                color: "white",
                cursor:
                  current === slides.length - 1 ? "not-allowed" : "pointer",
              }}
            >
              Next ➡
            </button>

            <button
              onClick={handleDownload}
              style={{
                padding: "10px 24px",
                borderRadius: "8px",
                border: "none",
                background: "linear-gradient(to right, #0072ff, #00c6ff)",
                color: "white",
                cursor: "pointer",
                fontWeight: 600,
                boxShadow: "0 4px 12px rgba(0, 114, 255, 0.4)",
              }}
            >
              ⬇ Download PPT
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
