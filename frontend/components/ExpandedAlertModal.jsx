import React, { useState, useRef, useEffect } from "react";
import { View, Text, Modal, Image, TouchableOpacity, StyleSheet, FlatList } from "react-native";
import * as Speech from "expo-speech";
import { hp, wp } from "../helpers/common";
import Icon from "../assets/icons";
import { useLanguage } from "../contexts/LanguageContext";
import { t } from "../helpers/i18n";


const getLocalizedDescription = (item, lang) => {
  let d = item.description;

  if (typeof d === "string" && d.trim().startsWith("{")) {
    try {
      d = JSON.parse(d);
    } catch {
      return item.description || "";
    }
  }

  if (typeof d !== "object") return d || "";

  return (
    d?.[lang]?.description ||
    d?.en?.description ||
    item.description ||
    ""
  );
};

const getLocalizedTitle = (item, lang) => {
  let d = item.description;

  if (typeof d === "string" && d.trim().startsWith("{")) {
    try {
      d = JSON.parse(d);
    } catch {
      return item.title;
    }
  }

  if (typeof d !== "object") return item.title;

  return (
    d?.[lang]?.title ||
    d?.en?.title ||
    item.title
  );
};

const ExpandedAlertModal = ({ visible, alert, alerts = [], onClose }) => {
  const { language } = useLanguage();
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentPlayingId, setCurrentPlayingId] = useState(null);
  const [seconds, setSeconds] = useState(0);
  const timerRef = useRef(null);

  useEffect(() => {
    if (!visible) stopVoice();
  }, [visible]);

  const getLocalizedContent = (item) => ({
    title: getLocalizedTitle(item, language),
    description: getLocalizedDescription(item, language),
  });

  const startVoice = (item) => {
    if (!item) return;

    stopVoice();

    const { title, description } = getLocalizedContent(item);
    const message = `${title}. ${description}`;

    Speech.speak(message, {
      language,
      onDone: stopVoice,
      onStopped: stopVoice,
    });

    setIsPlaying(true);
    setCurrentPlayingId(item.id);

    timerRef.current = setInterval(() => {
      setSeconds((s) => s + 1);
    }, 1000);
  };

  const stopVoice = () => {
    Speech.stop();
    setIsPlaying(false);
    setCurrentPlayingId(null);
    setSeconds(0);
    if (timerRef.current) clearInterval(timerRef.current);
  };

  const formatTime = (sec) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? "0" + s : s}`;
  };

  const viewabilityConfig = useRef({ itemVisiblePercentThreshold: 50 }).current;

  const onViewableItemsChanged = useRef(({ viewableItems }) => {
    if (viewableItems.length > 0) {
      stopVoice();
    }
  }).current;

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.container}>
          <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
            <Icon name="arrowLeft" size={20} />
          </TouchableOpacity>

          {!alert ? (
            <Text style={{ padding: 20 }}>{t(language, "modal_loading")}</Text>
          ) : (
            <FlatList
              data={alerts.length > 0 ? alerts : [alert]}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              keyExtractor={(item) => item.id.toString()}
              initialScrollIndex={
                alerts.findIndex((a) => a.id === alert.id) !== -1
                  ? alerts.findIndex((a) => a.id === alert.id)
                  : 0
              }
              getItemLayout={(data, index) => ({
                length: wp(95),
                offset: wp(95) * index,
                index,
              })}
              onViewableItemsChanged={onViewableItemsChanged}
              viewabilityConfig={viewabilityConfig}
              renderItem={({ item }) => {
                const { title, description } = getLocalizedContent(item);

                return (
                  <View style={{ width: wp(95) }}>
                    <Image source={{ uri: item.image_url }} style={styles.image} />

                    <Text style={styles.title}>{title}</Text>



                    <Text style={styles.desc}>{description}</Text>

                    {/* Voice Player
                    <View style={styles.voicePlayer}>
                      <TouchableOpacity
                        style={styles.playButton}
                        onPress={() =>
                          isPlaying && currentPlayingId === item.id
                            ? stopVoice()
                            : startVoice(item)
                        }
                      >
                        <Icon
                          name={
                            isPlaying && currentPlayingId === item.id ? "pause" : "video"
                          }
                          size={28}
                          color="#fff"
                        />
                      </TouchableOpacity>

                      <View style={styles.waveformContainer}>
                        <View style={styles.waveBar} />
                        <View style={[styles.waveBar, { height: 12 }]} />
                        <View style={styles.waveBar} />

                        <Text style={styles.timer}>
                          {isPlaying && currentPlayingId === item.id
                            ? formatTime(seconds)
                            : "0:00"}
                        </Text>
                      </View>
                    </View> */}
                  </View>
                );
              }}
            />
          )}
        </View>
      </View>
    </Modal>
  );
};

export default ExpandedAlertModal;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
  },
  container: {
    width: wp(95),
    height: hp(75),
    backgroundColor: "#fff",
    borderRadius: 20,
    paddingBottom: 20,
    overflow: "hidden",
  },
  closeBtn: {
    position: "absolute",
    right: 15,
    top: 15,
    zIndex: 10,
    backgroundColor: "#eee",
    padding: 8,
    borderRadius: 30,
  },
  image: {
    width: "100%",
    height: hp(30),
  },
  title: {
    fontSize: hp(2.5),
    marginTop: 12,
    fontWeight: "700",
    paddingHorizontal: 18,
  },

  desc: {
    paddingHorizontal: 18,
    fontSize: hp(1.9),
    color: "#444",
    marginTop: 12,
    marginBottom: 10,
    lineHeight: 23,
  },
  voicePlayer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 18,
    marginTop: 10,
  },
  playButton: {
    width: 55,
    height: 55,
    backgroundColor: "#0b84ff",
    borderRadius: 50,
    justifyContent: "center",
    alignItems: "center",
  },
  waveformContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginLeft: 16,
    flex: 1,
  },
  waveBar: {
    width: 5,
    height: 20,
    backgroundColor: "#0b84ff",
    borderRadius: 4,
    marginHorizontal: 2,
  },
  timer: {
    marginLeft: 12,
    fontSize: hp(1.8),
    fontWeight: "700",
  },
});
