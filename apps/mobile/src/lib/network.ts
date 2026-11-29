import NetInfo, { useNetInfo } from "@react-native-community/netinfo";
import { useEffect } from "react";

export type ConnectionState = "online" | "offline" | "serverUnreachable";

/**
 * Points NetInfo's reachability check at the OpenMeet server's public health
 * route, so "unreachable" means *our* server is unreachable (a VPN or LAN
 * server can be down while the internet is fine).
 */
export function useServerReachability(serverUrl: string | null) {
  useEffect(() => {
    if (!serverUrl) return;
    NetInfo.configure({
      reachabilityLongTimeout: 30_000,
      reachabilityRequestTimeout: 8_000,
      reachabilityShortTimeout: 5_000,
      reachabilityShouldRun: () => true,
      reachabilityTest: async (response) => response.status === 200,
      reachabilityUrl: `${serverUrl}/api/health`,
    });
  }, [serverUrl]);
}

export function connectionStateFrom(info: { isConnected: boolean | null; isInternetReachable: boolean | null }): ConnectionState {
  if (info.isConnected === false) return "offline";
  if (info.isInternetReachable === false) return "serverUnreachable";
  return "online";
}

export function useConnectionState(): ConnectionState {
  const info = useNetInfo();
  return connectionStateFrom(info);
}
