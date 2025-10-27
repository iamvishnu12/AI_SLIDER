"use client";
import { useState } from "react";

export default function HomeContent() {
  const [prompt, setPrompt] = useState("");
  const [slides, setSlides] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    setLoading(true);
    setSlides([]);

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }), // ✅ renamed from topic → prompt
      });

      const data = await res.json();
      console.log("API Response:", data);

      if (data.slides) {
        setSlides(data.slides);
      } else {
        alert("Model returned invalid data. Check console for details.");
      }
    } catch (err) {
      console.error("Error generating slides:", err);
      alert("Failed to generate slides");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main style={{ padding: "40px", fontFamily: "sans-serif" }}>
      <h1 style={{ fontSize: "28px", marginBottom: "20px" }}>
        Gemini AI Slide Generator
      </h1>

      <div style={{ marginBottom: "20px" }}>
        <input
          type="text"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Enter a topic..."
          style={{
            padding: "10px",
            width: "300px",
            border: "1px solid #ccc",
            borderRadius: "5px",
            marginRight: "10px",
          }}
        />
        <button
          onClick={handleGenerate}
          disabled={loading || !prompt}
          style={{
            padding: "10px 15px",
            background: "#0070f3",
            color: "white",
            border: "none",
            borderRadius: "5px",
          }}
        >
          {loading ? "Generating..." : "Generate"}
        </button>
      </div>

      {slides.length > 0 && (
        <div>
          {slides.map((slide, i) => (
            <div
              key={i}
              style={{
                background: "#f9f9f9",
                padding: "20px",
                borderRadius: "10px",
                marginBottom: "15px",
                boxShadow: "0 0 10px rgba(0,0,0,0.1)",
              }}
            >
              <h2>{slide.title}</h2>
              {slide.bullets?.length > 0 && (
                <ul>
                  {slide.bullets.map((b, j) => (
                    <li key={j}>{b}</li>
                  ))}
                </ul>
              )}
              {slide.body && <p>{slide.body}</p>}
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
