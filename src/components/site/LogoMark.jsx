/** Gold "B" logo mark for generated icons (ImageResponse markup). */
export function LogoMark({ size: s }) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: s * 0.22,
        background: "linear-gradient(135deg, #f6dfa0 0%, #e7c36a 45%, #b45309 100%)",
        color: "#0c0714",
        fontSize: s * 0.62,
        fontWeight: 700,
        fontStyle: "italic",
        fontFamily: "serif",
      }}
    >
      B
    </div>
  );
}
