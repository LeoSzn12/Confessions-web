import { ImageResponse } from "next/og";

export const alt = "Confessions. Say the thing you’ve never said.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
    return new ImageResponse(
        (
            <div
                style={{
                    width: "100%",
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    background: "#000",
                    color: "#fff",
                }}
            >
                <div style={{ fontSize: 130, letterSpacing: -2, color: "#E01010" }}>CONFESSIONS</div>
                <div style={{ fontSize: 46, marginTop: 20 }}>Say the thing you’ve never said.</div>
            </div>
        ),
        size,
    );
}
