export default function Avatar({ user, size = 36 }) {
  if (!user) return null;

  return (
    <div
      title={user.name}
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        background: user.color + "22",
        border: `1.5px solid ${user.color}55`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: size * 0.35,
        fontWeight: 600,
        color: user.color,
        fontFamily: "var(--heading)",
        flexShrink: 0,
        userSelect: "none",
      }}
    >
      {user.avatar}
    </div>
  );
}