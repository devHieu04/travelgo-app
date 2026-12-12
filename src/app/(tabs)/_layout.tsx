import { Tabs } from "expo-router";

import { StitchTabBar } from "@/features/stitch-preview/PreviewLayout";

/** Năm tab cấp cao; các màn trong một chuyến nằm ở Stack phía trên (src/app/trip). */
export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false }} tabBar={(props) => <StitchTabBar state={props.state} navigateToTab={props.navigateToTab} />}>
      <Tabs.Screen name="index" options={{ title: "Tổng quan" }} />
      <Tabs.Screen name="trips" options={{ title: "Chuyến đi" }} />
      <Tabs.Screen name="places" options={{ title: "Địa điểm" }} />
      <Tabs.Screen name="favorites" options={{ title: "Yêu thích" }} />
      <Tabs.Screen name="account" options={{ title: "Tài khoản" }} />
    </Tabs>
  );
}
