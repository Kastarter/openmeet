import type { TrackReferenceOrPlaceholder } from "@livekit/react-native";
import { Track } from "livekit-client";
import { useState } from "react";
import { ScrollView, StyleSheet, useWindowDimensions, View, type LayoutChangeEvent } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from "react-native-reanimated";
import { gridColumns, type CallLayout } from "@/lib/call/call-state";
import { motion, Text, useMotion } from "@/ui";
import { ParticipantTile } from "./participant-tile";
import { CALL } from "./theme";

const GAP = 8;
const SELF_WIDTH = 104;
const SELF_HEIGHT = 150;

const tileKey = (trackRef: TrackReferenceOrPlaceholder) => `${trackRef.participant.identity}:${trackRef.source}`;

/**
 * The video area. Speaker view: one big tile (pinned, screen share, or the
 * active speaker) with everyone else in a filmstrip; with two people it is
 * FaceTime-style, the other person full and you in a corner you can drag.
 * Grid: everyone in equal tiles (1-3 columns), scrolling past nine.
 */
export function Stage({
  layout,
  onPin,
  spotlight,
  tiles,
}: {
  layout: CallLayout;
  onPin: (identity: string | null) => void;
  /** `participant.identity:source` of the big tile. */
  spotlight: string | null;
  tiles: TrackReferenceOrPlaceholder[];
}) {
  const [size, setSize] = useState({ height: 0, width: 0 });
  const onLayout = (event: LayoutChangeEvent) => setSize(event.nativeEvent.layout);

  if (tiles.length === 0) return <View onLayout={onLayout} style={styles.fill} />;

  const self = tiles.find((tile) => tile.participant.isLocal && tile.source === Track.Source.Camera);
  const alone = tiles.length === 1;

  if (layout === "grid" && !alone) {
    const columns = gridColumns(tiles.length);
    const width = (size.width - GAP * (columns + 1)) / columns;
    const rows = Math.ceil(tiles.length / columns);
    const fitHeight = (size.height - GAP * (rows + 1)) / rows;
    const height = Math.max(width * (columns === 1 ? 0.75 : 1.15), Math.min(fitHeight, width * 1.6));
    return (
      <View onLayout={onLayout} style={styles.fill}>
        {size.width ? (
          <ScrollView contentContainerStyle={[styles.grid, { minHeight: size.height }]} showsVerticalScrollIndicator={false}>
            {tiles.map((tile) => (
              <ParticipantTile
                key={tileKey(tile)}
                onPress={() => onPin(tile.participant.identity)}
                style={{ flex: 0, height: rows * (height + GAP) > size.height ? width * 1.15 : height, width }}
                trackRef={tile}
                variant="grid"
              />
            ))}
          </ScrollView>
        ) : null}
      </View>
    );
  }

  const main = tiles.find((tile) => tileKey(tile) === spotlight) ?? tiles.find((tile) => !tile.participant.isLocal) ?? tiles[0]!;
  const others = tiles.filter((tile) => tile !== main);
  const faceTime = others.length === 1 && others[0] === self;

  return (
    <View onLayout={onLayout} style={styles.fill}>
      <View style={styles.main}>
        <ParticipantTile
          onLongPress={() => onPin(null)}
          pip
          style={styles.mainTile}
          trackRef={main}
          variant="spotlight"
        />
        {alone ? (
          <View pointerEvents="none" style={styles.aloneBadge}>
            <Text color={CALL.text} variant="subheadStrong">
              You're the only one here
            </Text>
            <Text color={CALL.textSecondary} variant="footnote">
              Share the link to invite people
            </Text>
          </View>
        ) : null}
        {faceTime && self && size.width ? <FloatingSelf bounds={size} trackRef={self} /> : null}
      </View>
      {!faceTime && others.length ? (
        <ScrollView
          contentContainerStyle={styles.strip}
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.stripScroll}
        >
          {others.map((tile) => (
            <ParticipantTile
              key={tileKey(tile)}
              onPress={() => onPin(tile.participant.identity)}
              style={styles.thumb}
              trackRef={tile}
              variant="thumb"
            />
          ))}
        </ScrollView>
      ) : null}
    </View>
  );
}

/** Your own camera in a corner; drag it to any corner. */
function FloatingSelf({ bounds, trackRef }: { bounds: { height: number; width: number }; trackRef: TrackReferenceOrPlaceholder }) {
  const { reduced } = useMotion();
  const { width: screenWidth } = useWindowDimensions();
  const margin = 12;
  const maxX = Math.min(bounds.width, screenWidth) - SELF_WIDTH - margin * 2;
  const maxY = bounds.height - SELF_HEIGHT - margin * 2;
  const x = useSharedValue(maxX);
  const y = useSharedValue(maxY);
  const start = useSharedValue({ x: 0, y: 0 });

  const pan = Gesture.Pan()
    .onBegin(() => {
      start.value = { x: x.value, y: y.value };
    })
    .onChange((event) => {
      x.value = start.value.x + event.translationX;
      y.value = start.value.y + event.translationY;
    })
    .onEnd((event) => {
      // Snap to the nearest corner, carrying the finger's velocity.
      const targetX = x.value + event.velocityX * 0.15 > maxX / 2 ? maxX : 0;
      const targetY = y.value + event.velocityY * 0.15 > maxY / 2 ? maxY : 0;
      if (reduced) {
        x.value = withTiming(targetX, { duration: motion.duration.fast });
        y.value = withTiming(targetY, { duration: motion.duration.fast });
        return;
      }
      x.value = withSpring(targetX, { ...motion.spring.gentle, velocity: event.velocityX });
      y.value = withSpring(targetY, { ...motion.spring.gentle, velocity: event.velocityY });
    });

  const style = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }, { translateY: y.value }] }));

  return (
    <GestureDetector gesture={pan}>
      <Animated.View style={[styles.self, style]}>
        <ParticipantTile trackRef={trackRef} variant="thumb" />
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  aloneBadge: {
    alignItems: "center",
    alignSelf: "center",
    backgroundColor: CALL.scrim,
    borderCurve: "continuous",
    borderRadius: 14,
    gap: 2,
    paddingHorizontal: 16,
    paddingVertical: 10,
    position: "absolute",
    top: 16,
  },
  fill: { flex: 1 },
  grid: { alignContent: "center", flexDirection: "row", flexWrap: "wrap", gap: GAP, justifyContent: "center", padding: GAP },
  main: { flex: 1, paddingHorizontal: GAP },
  mainTile: { flex: 1 },
  self: { backgroundColor: CALL.tile, borderCurve: "continuous", borderRadius: 14, elevation: 6, height: SELF_HEIGHT, left: 12, position: "absolute", shadowColor: CALL.background, shadowOffset: { height: 6, width: 0 }, shadowOpacity: 0.4, shadowRadius: 12, top: 12, width: SELF_WIDTH },
  strip: { gap: GAP, paddingHorizontal: GAP },
  stripScroll: { flexGrow: 0, paddingTop: GAP },
  thumb: { flex: 0, height: 128, width: 96 },
});
