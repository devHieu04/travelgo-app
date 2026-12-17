import { WebView } from "react-native-webview";
export default function MapFrame({ url }: { url: string }) {
  return (
    <WebView
      source={{ uri: url }}
      style={{ height: 250, flex: 0 }}
      containerStyle={{ height: 250, flex: 0 }}
      incognito={false}
      geolocationEnabled={false}
      applicationNameForUserAgent="TravelGo/1.0"
      originWhitelist={["https://www.openstreetmap.org"]}
      onShouldStartLoadWithRequest={({ url }) =>
        url.startsWith("https://www.openstreetmap.org/export/embed.html?")
      }
    />
  );
}
