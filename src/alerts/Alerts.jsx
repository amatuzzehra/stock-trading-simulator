import { useAlerts } from "../context/AlertContext";

export default function Alerts() {
  const { alerts } = useAlerts();

  if (alerts.length === 0) return null;

  return (
    <div
      style={{
        position: "fixed",
        top: 16,
        right: 16,
        zIndex: 9999,
      }}
    >
      {alerts.map((alert) => (
        <div
          key={alert.id}
          style={{
            backgroundColor: "#111827",
            color: "#fff",
            padding: "10px 14px",
            marginBottom: "8px",
            borderRadius: "6px",
            boxShadow: "0 4px 10px rgba(0,0,0,0.3)",
            minWidth: "220px",
          }}
        >
          {alert.message}
        </div>
      ))}
    </div>
  );
}
