export default function MapFrame({ url }: { url: string }) {
  return (
    <iframe
      title="Bản đồ OpenStreetMap"
      src={url}
      style={{ width: "100%", height: 250, border: 0, borderRadius: 16 }}
      sandbox="allow-scripts allow-same-origin"
      referrerPolicy="strict-origin-when-cross-origin"
    />
  );
}
